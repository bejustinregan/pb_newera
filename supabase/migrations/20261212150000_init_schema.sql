-- =========================================================
-- Skema awal: profiles, sessions, attendances + RLS
-- =========================================================

-- ---------- profiles ----------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);

-- Buat profil otomatis setiap ada user baru yang login pertama kali
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- sessions ----------
create table public.sessions (
  id          uuid primary key default gen_random_uuid(),
  created_by  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  play_date   date not null,
  start_time  time not null,
  location    text not null,
  quota       int  not null check (quota > 0),
  status      text not null default 'open' check (status in ('open', 'finished')),
  total_cost  numeric(12, 2) check (total_cost >= 0),
  finished_at timestamptz,
  created_at  timestamptz not null default now(),
  -- Sesi hanya boleh ditutup kalau total biaya sudah diisi
  constraint finished_needs_cost check (status = 'open' or total_cost is not null)
);

-- Hanya boleh ada 1 sesi aktif (dipaksa di database)
create unique index one_open_session on public.sessions (status) where status = 'open';
create index sessions_created_by_idx on public.sessions (created_by);

-- ---------- attendances ----------
create table public.attendances (
  session_id uuid not null references public.sessions (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  paid       boolean not null default false,
  joined_at  timestamptz not null default now(),
  primary key (session_id, user_id)
);

create index attendances_user_id_idx on public.attendances (user_id);

-- Cek saat join: sesi masih open dan kuota belum penuh.
-- Baris sesi dikunci (FOR UPDATE) supaya dua orang yang join bersamaan
-- tidak bisa melewati kuota.
create function public.check_attendance_join()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  s_status text;
  s_quota  int;
  n        int;
begin
  select status, quota into s_status, s_quota
  from public.sessions
  where id = new.session_id
  for update;

  if not found then
    raise exception 'Sesi tidak ditemukan';
  end if;
  if s_status <> 'open' then
    raise exception 'Sesi sudah selesai';
  end if;

  select count(*) into n from public.attendances where session_id = new.session_id;
  if n >= s_quota then
    raise exception 'Kuota sesi sudah penuh';
  end if;

  return new;
end;
$$;

create trigger attendances_before_insert
  before insert on public.attendances
  for each row execute function public.check_attendance_join();

-- Fungsi trigger tidak boleh dipanggil langsung lewat API
revoke execute on function public.handle_new_user()       from public, anon, authenticated;
revoke execute on function public.check_attendance_join() from public, anon, authenticated;

-- =========================================================
-- Row Level Security: hanya user yang sudah login
-- =========================================================
alter table public.profiles    enable row level security;
alter table public.sessions    enable row level security;
alter table public.attendances enable row level security;

-- profiles
create policy "profiles: anggota bisa lihat semua"
  on public.profiles for select to authenticated
  using (true);

create policy "profiles: ubah profil sendiri"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- sessions
create policy "sessions: anggota bisa lihat semua"
  on public.sessions for select to authenticated
  using (true);

create policy "sessions: anggota bisa buat sesi"
  on public.sessions for insert to authenticated
  with check (created_by = (select auth.uid()) and status = 'open');

create policy "sessions: hanya pembuat yang bisa ubah (isi biaya, tutup sesi)"
  on public.sessions for update to authenticated
  using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()));

create policy "sessions: pembuat bisa batalkan sesi yang masih open"
  on public.sessions for delete to authenticated
  using (created_by = (select auth.uid()) and status = 'open');

-- attendances
create policy "attendances: anggota bisa lihat semua"
  on public.attendances for select to authenticated
  using (true);

create policy "attendances: join untuk diri sendiri"
  on public.attendances for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "attendances: batal ikut selama sesi masih open"
  on public.attendances for delete to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.sessions s
      where s.id = session_id and s.status = 'open'
    )
  );

-- Disiapkan untuk fitur status bayar nanti
create policy "attendances: pembuat sesi bisa ubah status bayar"
  on public.attendances for update to authenticated
  using (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.created_by = (select auth.uid())
    )
  );
