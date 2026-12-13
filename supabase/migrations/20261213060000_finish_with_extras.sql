-- =========================================================
-- Akhiri permainan (biaya + tambahan per orang) dan acak tim
-- =========================================================

-- Angka acak untuk pembagian tim, supaya hasilnya sama di semua HP
alter table public.sessions
  add column shuffle_seed integer not null default 0;

-- Biaya tambahan per orang, di luar total biaya yang dibagi rata.
-- Tidak bisa diisi langsung lewat API, hanya lewat finish_session().
alter table public.attendances
  add column extra_cost numeric(12, 2) not null default 0
  check (extra_cost between 0 and 100000000);

-- Menutup sesi dan mengisi tambahan sekaligus: berhasil semua atau batal semua.
-- extras = {"<user_id>": 15000, ...}
create function public.finish_session(p_session_id uuid, p_total_cost numeric, p_extras jsonb default '{}')
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Dikunci supaya tidak ada yang join di tengah proses
  perform 1 from public.sessions
  where id = p_session_id and status = 'open' and created_by = (select auth.uid())
  for update;
  if not found or not private.is_member() then
    raise exception 'Hanya pembuat jadwal yang bisa mengakhiri permainan';
  end if;

  if p_total_cost is null or p_total_cost <= 0 or p_total_cost > 100000000 then
    raise exception 'Total biaya tidak valid';
  end if;
  if not exists (select 1 from public.attendances where session_id = p_session_id) then
    raise exception 'Belum ada yang ikut, biaya tidak bisa dibagi';
  end if;
  if exists (
    select 1 from jsonb_object_keys(p_extras) k
    where not exists (
      select 1 from public.attendances a
      where a.session_id = p_session_id and a.user_id::text = k
    )
  ) then
    raise exception 'Daftar peserta berubah. Muat ulang halaman lalu coba lagi';
  end if;

  update public.attendances a
  set extra_cost = (p_extras ->> a.user_id::text)::numeric
  where a.session_id = p_session_id and p_extras ? a.user_id::text;

  update public.sessions
  set status = 'finished', total_cost = p_total_cost, finished_at = now()
  where id = p_session_id;
end;
$$;

revoke execute on function public.finish_session(uuid, numeric, jsonb) from public, anon;
grant execute on function public.finish_session(uuid, numeric, jsonb) to authenticated;
