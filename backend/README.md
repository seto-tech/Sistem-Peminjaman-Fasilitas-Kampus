# Backend Sistem Peminjaman Fasilitas Kampus

Starter REST API Node.js + Express + PostgreSQL untuk database `peminjaman_fasilitas`.

## 1. Persiapan

- Node.js LTS dan npm
- PostgreSQL aktif
- Database `peminjaman_fasilitas` sudah dibuat dan berisi 7 tabel sesuai skema proyek
- Visual Studio Code

## 2. Instalasi

Buka terminal di folder proyek, lalu jalankan:

```bash
npm install
```

Salin `.env.example` menjadi `.env`, kemudian isi password PostgreSQL dan `JWT_SECRET`.

Contoh membuat secret acak di terminal Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Jangan membagikan file `.env` atau memasukkannya ke Git.

## 3. Menjalankan server

Mode pengembangan:

```bash
npm run dev
```

Mode biasa:

```bash
npm start
```

Server memeriksa koneksi database saat mulai. Jika database belum tersedia atau nama/password salah, server akan menampilkan error koneksi.

## 4. Endpoint awal

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| GET | `/` | Publik | Cek server |
| GET | `/api/facilities` | Publik | Daftar fasilitas |
| GET | `/api/facilities/:id` | Publik | Detail fasilitas |
| POST | `/api/facilities` | Admin JWT | Tambah fasilitas |
| PATCH | `/api/facilities/:id` | Admin JWT | Ubah fasilitas |
| DELETE | `/api/facilities/:id` | Admin JWT | Hapus fasilitas |
| POST | `/api/reservations` | Publik | Buat pengajuan |
| GET | `/api/reservations/by-nim/:nim` | Publik | Riwayat berdasarkan NIM |
| POST | `/api/auth/login` | Publik | Login admin |
| GET | `/api/admin/reservations` | Admin JWT | Daftar pengajuan |
| PATCH | `/api/admin/reservations/:id/status` | Admin JWT | Setujui/tolak pengajuan |

Filter daftar fasilitas dapat menggunakan query:
`/api/facilities?search=proyektor&type=equipment&status=available`

## 5. Membuat akun admin pertama

Tidak ada endpoint pendaftaran admin publik. Buat hash password menggunakan bcrypt, lalu masukkan hash ke tabel admins melalui pgAdmin/Query Tool.

Buat hash:

```bash
node -e "require('bcrypt').hash('GANTI_PASSWORD_KUAT', 12).then(console.log)"
```

Salin hasil hash, kemudian jalankan SQL berikut di database `peminjaman_fasilitas`:

```sql
INSERT INTO admins (name, email, password_hash)
VALUES ('Administrator', 'admin@kampus.ac.id', 'TEMPEL_HASH_BCRYPT_DI_SINI');
```

Gunakan email dan password yang kamu tetapkan sendiri. Jangan menyimpan password asli ke database.

## 6. Contoh request membuat pengajuan

POST `/api/reservations`

```json
{
  "borrower_nim": "12345678",
  "borrower_name": "Nama Mahasiswa",
  "borrower_phone": "081234567890",
  "purpose": "Kegiatan organisasi kampus",
  "start_time": "2026-11-02T08:00:00",
  "end_time": "2026-11-02T12:00:00",
  "items": [
    { "facility_id": 1, "quantity": 2 },
    { "facility_id": 2, "quantity": 1 }
  ]
}
```

## 7. Contoh login admin

POST `/api/auth/login`

```json
{
  "email": "admin@kampus.ac.id",
  "password": "PASSWORD_ADMIN"
}
```

Gunakan token dari respons login di header request admin:

`Authorization: Bearer TOKEN_DARI_LOGIN`

## 8. Struktur folder

- `config`: konfigurasi koneksi PostgreSQL
- `controllers`: menerima request dan mengirim response
- `middlewares`: autentikasi, validasi hasil, dan error handler
- `models`: query database
- `routes`: definisi endpoint
- `services`: business logic
- `utils`: helper
- `validators`: aturan validasi input

## Catatan penting

1. Nama database default pada konfigurasi adalah `peminjaman_fasilitas`.
2. Kode mengasumsikan kolom sesuai struktur dump database proyek: `admins`, `facilities`, `facility_images`, `reservations`, `reservation_items`, `reservation_status_histories`, dan `audit_logs`.
3. Aturan bentrok stok saat ini memperhitungkan reservasi berstatus `pending` dan `approved`. Konfirmasikan aturan ini dengan kelompok.
4. Endpoint riwayat berdasarkan NIM belum memiliki verifikasi identitas. Untuk penggunaan nyata, NIM saja bukan mekanisme autentikasi yang aman.
5. Upload gambar, pembatalan peminjaman oleh mahasiswa, pagination, rate limiting, dan tes otomatis belum disertakan.
6. Sebelum dipakai bersama frontend, uji endpoint dan sesuaikan format respons sesuai kesepakatan tim.
