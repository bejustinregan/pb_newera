-- =========================================================
-- Kode undangan: login Google saja tidak cukup, user harus
-- menjadi anggota dulu dengan memasukkan kode undangan.
-- =========================================================

-- ---------- members ----------
-- Sengaja tabel terpisah, bukan kolom di profiles: user boleh mengubah
-- profilnya sendiri, jadi dia tidak boleh bisa mengangkat diri jadi anggota.
create table public.members (
  user_id   uuid primary key references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now()
);

alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
grant select on public.members to authenticated;

create policy "members: lihat keanggotaan sendiri"
  on public.members for select to authenticated
  using (user_id = (select auth.uid()));

-- Semua user yang sudah ada sebelum fitur ini langsung jadi anggota
insert into public.members (user_id) select id from public.profiles;

-- ---------- private: tidak bisa diakses lewat API ----------
create schema private;

create table private.settings (
  id          boolean primary key default true check (id), -- hanya boleh 1 baris
  invite_code text not null check (length(trim(invite_code)) >= 6)
);

-- Kode awal acak. Ganti lewat SQL Editor:
--   update private.settings set invite_code = 'KODEBARU';
insert into private.settings (invite_code)
values (upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)));

create table private.invite_attempts (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  attempted_at timestamptz not null default now()
);

create index invite_attempts_user_idx on private.invite_attempts (user_id, attempted_at);

-- Dipakai oleh policy di bawah
create function private.is_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.members where user_id = auth.uid());
$$;

revoke execute on function private.is_member() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_member() to authenticated;

-- ---------- Memasukkan kode ----------
-- Hasil: 'ok', 'wrong', atau 'locked' (5 kali salah dalam 15 menit).
-- Tidak memakai raise exception, karena itu ikut membatalkan catatan percobaan.
create function public.join_with_code(code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return 'wrong';
  end if;

  -- Satu per satu untuk tiap user, supaya batas percobaan tidak bisa
  -- dilewati dengan mengirim banyak permintaan sekaligus
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));

  if exists (select 1 from public.members where user_id = uid) then
    return 'ok';
  end if;

  if (
    select count(*) from private.invite_attempts
    where user_id = uid and attempted_at > now() - interval '15 minutes'
  ) >= 5 then
    return 'locked';
  end if;

  if not exists (
    select 1 from private.settings
    where upper(trim(invite_code)) = upper(trim(code))
  ) then
    insert into private.invite_attempts (user_id) values (uid);
    return 'wrong';
  end if;

  insert into public.members (user_id) values (uid);
  delete from private.invite_attempts where user_id = uid;
  return 'ok';
end;
$$;

revoke execute on function public.join_with_code(text) from public, anon;
grant execute on function public.join_with_code(text) to authenticated;

-- ---------- Batasi semua data hanya untuk anggota ----------
-- Policy "restrictive" berlaku sebagai syarat tambahan di atas policy yang ada.
create policy "profiles: hanya anggota, kecuali profil sendiri"
  on public.profiles as restrictive for select to authenticated
  using (id = (select auth.uid()) or (select private.is_member()));

create policy "sessions: hanya anggota"
  on public.sessions as restrictive for all to authenticated
  using ((select private.is_member()))
  with check ((select private.is_member()));

create policy "attendances: hanya anggota"
  on public.attendances as restrictive for all to authenticated
  using ((select private.is_member()))
  with check ((select private.is_member()));
