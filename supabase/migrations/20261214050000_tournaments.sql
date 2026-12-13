-- =========================================================
-- Turnamen: bracket dan skor untuk satu jadwal
-- =========================================================

-- teams  = [[{"id", "name"}, {"id", "name"}], ...] disalin dari pembagian tim
--          saat turnamen dimulai, jadi tidak berubah walau ada yang ikut atau batal
-- scores = {"<pertandingan>": [21, 15], ...}
-- Siapa melawan siapa dan juaranya dihitung di web dari dua data ini.
create table public.tournaments (
  session_id uuid primary key references public.sessions (id) on delete cascade,
  teams      jsonb not null
    check (case when jsonb_typeof(teams) = 'array' then jsonb_array_length(teams) between 2 and 50 else false end),
  scores     jsonb not null default '{}' check (jsonb_typeof(scores) = 'object'),
  created_at timestamptz not null default now()
);

alter table public.tournaments enable row level security;

revoke all on public.tournaments from anon, authenticated;
grant select, delete on public.tournaments to authenticated;
grant insert (session_id, teams) on public.tournaments to authenticated;
grant update (scores) on public.tournaments to authenticated;

create policy "tournaments: anggota bisa lihat semua"
  on public.tournaments for select to authenticated
  using ((select private.is_member()));

-- Setelah jadwalnya ditutup, hasil turnamen tidak bisa diubah lagi
create function private.hosts_open_session(p_session_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_member() and exists (
    select 1 from public.sessions
    where id = p_session_id and created_by = (select auth.uid()) and status = 'open'
  );
$$;

revoke execute on function private.hosts_open_session(uuid) from public;
grant execute on function private.hosts_open_session(uuid) to authenticated;

create policy "tournaments: pembuat jadwal bisa mulai"
  on public.tournaments for insert to authenticated
  with check (private.hosts_open_session(session_id));

create policy "tournaments: pembuat jadwal bisa isi skor"
  on public.tournaments for update to authenticated
  using (private.hosts_open_session(session_id))
  with check (private.hosts_open_session(session_id));

create policy "tournaments: pembuat jadwal bisa batalkan"
  on public.tournaments for delete to authenticated
  using (private.hosts_open_session(session_id));

create trigger tournaments_notify_change
  after insert or update or delete on public.tournaments
  for each statement execute function private.notify_change();
