-- =========================================================
-- Leaderboard: jumlah sesi selesai yang diikuti tiap anggota
-- =========================================================

-- security_invoker: Row Level Security tabel aslinya tetap berlaku,
-- jadi hanya anggota yang bisa melihat isinya.
create view public.leaderboard
with (security_invoker = true) as
select p.id as user_id, p.name, count(*)::int as played
from public.attendances a
join public.sessions s on s.id = a.session_id and s.status = 'finished'
join public.profiles p on p.id = a.user_id
group by p.id, p.name;

revoke all on public.leaderboard from anon, authenticated;
grant select on public.leaderboard to authenticated;
