-- =========================================================
-- Notifikasi dan status bayar
-- =========================================================

-- ---------- notifications ----------
-- Hanya dibuat oleh trigger dan fungsi di bawah. Kalimatnya disusun di web.
create table public.notifications (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  type       text not null check (type in (
    'session_new', 'session_joined', 'session_finished',
    'payment_received', 'payment_rejected', 'payment_reminder'
  )),
  -- Orang yang menyebabkan notifikasi ini
  actor_id   uuid not null references public.profiles (id) on delete cascade,
  session_id uuid not null references public.sessions (id) on delete cascade,
  amount     numeric(12, 2),
  created_at timestamptz not null default now(),
  read_at    timestamptz,
  -- Kapan dikirim ke HP, supaya tidak terkirim dua kali
  pushed_at  timestamptz
);

create index notifications_user_id_idx on public.notifications (user_id, id desc);
create index notifications_session_id_idx on public.notifications (session_id);
create index notifications_actor_id_idx on public.notifications (actor_id);
create index notifications_not_pushed_idx on public.notifications (created_at) where pushed_at is null;

alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select, update (read_at) on public.notifications to authenticated;
grant select, update on public.notifications to service_role;

create policy "notifications: lihat milik sendiri"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_member()));

create policy "notifications: tandai milik sendiri sudah dibaca"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid()) and (select private.is_member()))
  with check (user_id = (select auth.uid()));

create trigger notifications_notify_change
  after insert on public.notifications
  for each statement execute function private.notify_change();

-- ---------- push_subscriptions ----------
-- Alamat pengiriman notifikasi setiap perangkat. Tidak bisa dibaca lewat API,
-- hanya bisa didaftarkan dan dihapus lewat fungsi di bawah.
create table public.push_subscriptions (
  endpoint   text primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);

create index push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to service_role;

-- Satu perangkat hanya milik satu akun: akun yang terakhir login di situ.
create function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_member() then
    raise exception 'Hanya untuk anggota';
  end if;
  -- Server akan mengirim ke alamat ini, jadi hanya layanan push resmi
  -- milik browser (Chrome, Safari, Firefox, Edge) yang diterima
  if length(p_endpoint) > 1000 or length(p_p256dh) > 200 or length(p_auth) > 100
    or p_endpoint !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)+(push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com))/'
  then
    raise exception 'Perangkat ini tidak didukung';
  end if;

  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth)
  values (p_endpoint, (select auth.uid()), p_p256dh, p_auth)
  on conflict (endpoint) do update
    set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end;
$$;

create function public.delete_push_subscription(p_endpoint text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.push_subscriptions
  where endpoint = p_endpoint and user_id = (select auth.uid());
$$;

-- ---------- notifikasi otomatis ----------
-- Jadwal baru: ke semua anggota selain pembuatnya
create function private.notify_session_new()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, type, actor_id, session_id)
  select m.user_id, 'session_new', new.created_by, new.id
  from public.members m
  where m.user_id <> new.created_by;
  return null;
end;
$$;

create trigger sessions_notify_new
  after insert on public.sessions
  for each row execute function private.notify_session_new();

-- Ada yang ikut: ke pembuat jadwal, sekali saja per orang
-- supaya bolak-balik ikut dan batal tidak mengirim terus
create function private.notify_session_joined()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, type, actor_id, session_id)
  select s.created_by, 'session_joined', new.user_id, s.id
  from public.sessions s
  where s.id = new.session_id
    and s.created_by <> new.user_id
    and not exists (
      select 1 from public.notifications n
      where n.session_id = s.id and n.actor_id = new.user_id and n.type = 'session_joined'
    );
  return null;
end;
$$;

create trigger attendances_notify_joined
  after insert on public.attendances
  for each row execute function private.notify_session_joined();

-- Tagihan satu orang. Pembulatannya sama dengan costPerPerson() di web.
create function private.amount_due(p_session_id uuid, p_user_id uuid)
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select ceil(s.total_cost / (
    select count(*) from public.attendances c where c.session_id = s.id
  )) + a.extra_cost
  from public.sessions s
  join public.attendances a on a.session_id = s.id and a.user_id = p_user_id
  where s.id = p_session_id;
$$;

-- Permainan selesai: pembuat jadwal dianggap lunas (dia tujuan transfernya),
-- yang lain mendapat tagihan
create function private.notify_session_finished()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.attendances set paid = true
  where session_id = new.id and user_id = new.created_by;

  insert into public.notifications (user_id, type, actor_id, session_id, amount)
  select a.user_id, 'session_finished', new.created_by, new.id,
    private.amount_due(new.id, a.user_id)
  from public.attendances a
  where a.session_id = new.id and a.user_id <> new.created_by;
  return null;
end;
$$;

create trigger sessions_notify_finished
  after update of status on public.sessions
  for each row
  when (old.status = 'open' and new.status = 'finished')
  execute function private.notify_session_finished();

-- ---------- status bayar ----------
-- Sekarang hanya lewat set_paid(), supaya notifikasinya selalu ikut terkirim
drop policy "attendances: pembuat sesi bisa ubah status bayar" on public.attendances;
revoke update on public.attendances from authenticated;

-- Peserta boleh menyatakan dirinya sudah bayar.
-- Pembuat jadwal boleh mengubah status semua orang, misalnya kalau uangnya belum masuk.
create function public.set_paid(p_session_id uuid, p_user_id uuid, p_paid boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  host   uuid;
begin
  select created_by into host from public.sessions
  where id = p_session_id and status = 'finished';

  if host is null or p_paid is null or not private.is_member()
    or not (caller = host or (caller = p_user_id and p_paid))
  then
    raise exception 'Kamu tidak punya izin untuk melakukan ini.';
  end if;
  if p_user_id = host then
    raise exception 'Pembuat jadwal tidak perlu membayar.';
  end if;

  update public.attendances set paid = p_paid
  where session_id = p_session_id and user_id = p_user_id and paid <> p_paid;
  if not found then return; end if;

  if caller <> host then
    insert into public.notifications (user_id, type, actor_id, session_id, amount)
    values (host, 'payment_received', caller, p_session_id,
      private.amount_due(p_session_id, p_user_id));
  elsif not p_paid then
    insert into public.notifications (user_id, type, actor_id, session_id, amount)
    values (p_user_id, 'payment_rejected', host, p_session_id,
      private.amount_due(p_session_id, p_user_id));
  end if;
end;
$$;

-- Pembuat jadwal mengingatkan semua yang belum bayar
create function public.remind_unpaid(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Dikunci supaya tombol yang ditekan dua kali tidak mengirim dua kali
  perform 1 from public.sessions
  where id = p_session_id and status = 'finished' and created_by = (select auth.uid())
  for update;
  if not found or not private.is_member() then
    raise exception 'Hanya pembuat jadwal yang bisa mengirim pengingat.';
  end if;
  if exists (
    select 1 from public.notifications
    where session_id = p_session_id and type = 'payment_reminder'
      and created_at > now() - interval '1 hour'
  ) then
    raise exception 'Pengingat baru saja dikirim. Coba lagi 1 jam setelahnya.';
  end if;

  insert into public.notifications (user_id, type, actor_id, session_id, amount)
  select a.user_id, 'payment_reminder', (select auth.uid()), p_session_id,
    private.amount_due(p_session_id, a.user_id)
  from public.attendances a
  where a.session_id = p_session_id and not a.paid and a.user_id <> (select auth.uid());
end;
$$;

-- ---------- izin fungsi ----------
revoke execute on function private.notify_session_new() from public;
revoke execute on function private.notify_session_joined() from public;
revoke execute on function private.notify_session_finished() from public;
revoke execute on function private.amount_due(uuid, uuid) from public;

revoke execute on function public.save_push_subscription(text, text, text) from public, anon;
revoke execute on function public.delete_push_subscription(text) from public, anon;
revoke execute on function public.set_paid(uuid, uuid, boolean) from public, anon;
revoke execute on function public.remind_unpaid(uuid) from public, anon;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;
grant execute on function public.delete_push_subscription(text) to authenticated;
grant execute on function public.set_paid(uuid, uuid, boolean) to authenticated;
grant execute on function public.remind_unpaid(uuid) to authenticated;
