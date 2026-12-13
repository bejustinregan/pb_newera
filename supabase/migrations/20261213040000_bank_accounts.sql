-- =========================================================
-- Nomor rekening: tujuan pembayaran ke pembuat jadwal
-- =========================================================

-- Dipisah dari profiles karena profiles bisa dilihat semua anggota,
-- sedangkan rekening hanya perlu terlihat kalau orangnya membuat jadwal.
create table public.bank_accounts (
  user_id        uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  bank_name      text not null check (char_length(btrim(bank_name)) between 1 and 30),
  -- text, bukan angka, supaya 0 di depan tidak hilang
  account_number text not null check (account_number ~ '^[0-9]{5,20}$')
);

alter table public.bank_accounts enable row level security;

revoke all on public.bank_accounts from anon, authenticated;
grant select, delete on public.bank_accounts to authenticated;
grant insert (user_id, bank_name, account_number) on public.bank_accounts to authenticated;
grant update (bank_name, account_number) on public.bank_accounts to authenticated;

create policy "bank_accounts: lihat milik sendiri dan milik pembuat jadwal"
  on public.bank_accounts for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (select 1 from public.sessions s where s.created_by = bank_accounts.user_id)
  );

create policy "bank_accounts: isi milik sendiri"
  on public.bank_accounts for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "bank_accounts: ubah milik sendiri"
  on public.bank_accounts for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "bank_accounts: hapus milik sendiri"
  on public.bank_accounts for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "bank_accounts: hanya anggota"
  on public.bank_accounts as restrictive for all to authenticated
  using ((select private.is_member()))
  with check ((select private.is_member()));
