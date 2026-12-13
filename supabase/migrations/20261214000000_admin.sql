-- =========================================================
-- Admin: satu-satunya yang bisa membuat akun
-- =========================================================

-- User hanya punya izin SELECT di tabel members, jadi tidak ada yang bisa
-- mengangkat dirinya sendiri jadi admin. Mengangkat admin lewat SQL Editor:
--   update public.members set is_admin = true where user_id = '...';
alter table public.members
  add column is_admin boolean not null default false;
