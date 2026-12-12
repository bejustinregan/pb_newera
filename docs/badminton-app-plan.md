# Rencana Website Komunitas Badminton

Website sederhana untuk dipakai sendiri dan teman-teman: membuat jadwal main badminton dan melihat history sesi.

---

## 1. Requirement

| Pertanyaan | Keputusan |
|---|---|
| Siapa yang bisa membuat jadwal? | Semua anggota. Tapi kalau sudah ada satu jadwal aktif, tidak ada yang bisa membuat jadwal baru sampai jadwal itu selesai. |
| Perlu login? | Ya. Nanti akan dipakai untuk notifikasi ke anggota yang belum bayar. |
| History berisi apa? | Daftar sesi yang sudah lewat dan siapa saja yang datang. |
| Keuangan | Tidak perlu fitur keuangan lengkap. Pembuat jadwal mengisi **total biaya** (sewa lapangan + shuttlecock) di akhir, setelah sesi selesai. |
| Notifikasi belum bayar | Dikerjakan paling akhir, setelah MVP jadi. |

---

## 2. Scope MVP

- [ ] Login (Google atau magic link)
- [ ] Membuat sesi baru (tanggal, jam, lokasi, kuota), dan hanya boleh ada 1 sesi aktif
- [ ] Anggota bisa join / batal ikut sesi
- [ ] Pembuat sesi mengisi total biaya dan menandai sesi selesai
- [ ] Halaman history: sesi yang sudah lewat + daftar yang hadir + biaya per orang

**Versi berikutnya (setelah MVP):**
- Status bayar per anggota
- Notifikasi untuk anggota yang belum bayar
- (Opsional) skor pertandingan / statistik

---

## 3. Tech Stack

| Bagian | Pilihan |
|---|---|
| Frontend + Backend | Next.js (TypeScript, Tailwind, App Router) |
| Database + Auth | Supabase (Postgres) |
| Hosting | Vercel (paket Hobby, gratis) |
| Source code | GitHub |

### Catatan paket gratis
- **Vercel Hobby**: gratis, tapi hanya untuk pemakaian pribadi / non-komersial. Website komunitas termasuk di sini.
- **Supabase Free**: project akan di-pause kalau tidak ada aktivitas selama ±1 minggu. Data tetap aman dan bisa dinyalakan lagi lewat tombol **Resume project** di dashboard. Kalau komunitas main tiap minggu, biasanya aman.

---

## 4. Persiapan

### Download / install di laptop
- [ ] **Node.js** (versi LTS) dari nodejs.org, npm sudah termasuk
- [ ] **Git**
- [ ] **VS Code** (atau editor lain)
- Supabase CLI belum perlu, semuanya bisa lewat dashboard web dulu.

### Akun yang perlu dibuat (gratis)
- [ ] **GitHub**: menyimpan kode, Vercel auto-deploy setiap push
- [ ] **Supabase**: database + login (bisa login pakai GitHub)
- [ ] **Vercel**: login pakai GitHub supaya langsung terhubung ke repo
- [ ] **Google Cloud Console**: hanya kalau mau login pakai Google (untuk membuat OAuth client yang disambungkan ke Supabase)

---

## 5. Desain Database

### Tabel

**`profiles`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | Sama dengan id user di Supabase Auth |
| name | text | Nama anggota |

**`sessions`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | |
| created_by | uuid (FK → profiles) | Pembuat sesi |
| date | date | Tanggal main |
| time | time | Jam main |
| location | text | Lokasi / lapangan |
| quota | int | Kuota pemain |
| status | text | `open` / `finished` |
| total_cost | numeric (nullable) | Diisi pembuat setelah main |

**`attendances`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| session_id | uuid (FK → sessions) | |
| user_id | uuid (FK → profiles) | |
| paid | boolean | Disiapkan untuk fitur notifikasi nanti |

### Aturan "hanya 1 jadwal aktif"
Dipaksa langsung di database, jangan hanya di frontend, supaya tetap aman kalau dua orang membuat jadwal di waktu yang sama:

```sql
create unique index one_open_session
on sessions (status) where status = 'open';
```

Kalau sudah ada sesi `open`, insert sesi baru akan otomatis ditolak. Setelah pembuat mengisi total biaya dan menandai sesi selesai, status berubah menjadi `finished`, sesi masuk ke history, dan jadwal baru bisa dibuat.

### Biaya per orang
Tidak perlu disimpan. Cukup dihitung:

```
biaya per orang = total_cost / jumlah anggota yang hadir
```

---

## 6. Urutan Mulai

1. [ ] Install Node.js dan Git, lalu buat akun GitHub, Supabase, dan Vercel
2. [ ] Buat project Next.js:
   ```bash
   npx create-next-app@latest badminton-app
   ```
   Pilih: TypeScript, Tailwind, App Router
3. [ ] Buat project di Supabase, lalu jalankan SQL pembuatan tabel lewat **SQL Editor**
4. [ ] Aktifkan login Google / magic link di Supabase → **Authentication**
5. [ ] Push ke GitHub
6. [ ] Import repo di Vercel, lalu isi environment variable:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. [ ] Pakai untuk 2–3 sesi main sungguhan, kumpulkan masukan teman-teman, lalu iterasi

---

## 7. Langkah Selanjutnya
- SQL lengkap: tabel, index, dan Row Level Security (hanya pembuat sesi yang bisa mengisi total biaya dan menutup sesi)
- Struktur folder Next.js
