-- =========================================================
-- Realtime: beri tahu semua anggota yang sedang membuka web
-- setiap kali jadwal, peserta, atau rekening berubah
-- =========================================================

-- Isi pesannya sengaja kosong. Web memuat ulang datanya sendiri lewat server,
-- jadi Row Level Security tetap berlaku dan tidak ada data yang ikut terkirim.
create function private.notify_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'club', true);
  return null;
end;
$$;

revoke all on function private.notify_change() from public;

create trigger sessions_notify_change
  after insert or update or delete on public.sessions
  for each statement execute function private.notify_change();

create trigger attendances_notify_change
  after insert or update or delete on public.attendances
  for each statement execute function private.notify_change();

create trigger bank_accounts_notify_change
  after insert or update or delete on public.bank_accounts
  for each statement execute function private.notify_change();

-- Hanya anggota yang bisa mendengarkan. Tidak ada policy insert,
-- jadi tidak ada yang bisa mengirim pesan palsu.
create policy "realtime: anggota bisa mendengarkan perubahan"
  on realtime.messages for select to authenticated
  using (
    realtime.messages.extension = 'broadcast'
    and (select realtime.topic()) = 'club'
    and (select private.is_member())
  );
