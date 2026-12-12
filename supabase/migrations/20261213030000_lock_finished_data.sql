-- =========================================================
-- Kunci data peserta dan biaya
-- =========================================================

-- Peserta: saat daftar hanya boleh mengisi sesi dan user-nya (bukan "paid"),
-- dan setelah itu hanya status bayar yang boleh diubah (bukan orangnya).
-- Siapa yang boleh melakukannya tetap diatur oleh policy yang sudah ada.
revoke insert, update on public.attendances from anon, authenticated;
grant insert (session_id, user_id) on public.attendances to authenticated;
grant update (paid) on public.attendances to authenticated;

-- Sesi: setelah ditutup, biaya dan data lainnya tidak bisa diubah lagi.
drop policy "sessions: hanya pembuat yang bisa ubah (isi biaya, tutup sesi)" on public.sessions;
create policy "sessions: pembuat bisa ubah selama sesi masih open"
  on public.sessions for update to authenticated
  using (created_by = (select auth.uid()) and status = 'open')
  with check (created_by = (select auth.uid()));
