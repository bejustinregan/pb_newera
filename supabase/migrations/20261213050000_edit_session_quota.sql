-- =========================================================
-- Edit jadwal: kuota tidak boleh kurang dari jumlah yang sudah ikut
-- =========================================================

-- Baris sesi sudah terkunci saat trigger ini jalan, dan proses join juga
-- mengunci baris yang sama, jadi tidak bisa saling mendahului.
create function public.check_session_quota()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  n int;
begin
  select count(*) into n from public.attendances where session_id = new.id;
  if new.quota < n then
    raise exception 'Kuota tidak boleh kurang dari jumlah yang sudah ikut (% orang)', n;
  end if;
  return new;
end;
$$;

revoke execute on function public.check_session_quota() from public, anon, authenticated;

create trigger sessions_before_update_quota
  before update of quota on public.sessions
  for each row execute function public.check_session_quota();
