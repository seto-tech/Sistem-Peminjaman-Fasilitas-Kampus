---
sidebar_position: 2
title: Manual Book Aplikasi
---

# MANUAL BOOK — NUMKAI
## Sistem Informasi Peminjaman Fasilitas Kampus STMIK Bina Patria

---

## 1. Pendahuluan

**NUMKAI (Numpang Pakai)** adalah aplikasi berbasis web untuk mengelola peminjaman sarana dan prasarana kampus **STMIK Bina Patria** secara digital. Sistem ini mempermudah mahasiswa dalam mengecek ketersediaan jadwal, mengajukan peminjaman satu atau beberapa fasilitas sekaligus, serta memantau status persetujuan secara real-time. Di sisi lain, administrator dapat mengelola data master fasilitas, foto fasilitas, memverifikasi pengajuan masuk, dan melihat laporan rekapitulasi peminjaman.

### 1.1 Peran Pengguna
| Peran | Akses URL | Autentikasi | Hak Akses Utama |
|---|---|---|---|
| **Mahasiswa / Peminjam** | `http://localhost:3000/` | **Tanpa Login** (verifikasi NIM untuk Histori) | Melihat daftar & detail fasilitas, mengecek jadwal booking aktif, memilih fasilitas ke keranjang, mengajukan peminjaman, memantau status, dan membatalkan pengajuan berstatus *Menunggu*. |
| **Administrator** | `http://localhost:3000/login` → `/admin` | **Login Email & Password (JWT)** | Melihat ringkasan dashboard, menambah/mengubah/menghapus fasilitas beserta fotonya, mengaktifkan/menonaktifkan ketersediaan, menyetujui/menolak pengajuan reservasi dengan catatan, dan melihat laporan peminjaman. |

### 1.2 Arsitektur & Teknologi
- **Frontend:** React (`react-router-dom`), berjalan di `http://localhost:3000`
- **Backend:** Node.js + Express REST API (JWT Auth, Multer Upload, Express Validator, Helmet, CORS), berjalan di `http://localhost:5000`
- **Database:** PostgreSQL (`fasilitas_kampus`) dengan 7 tabel relasional

---

## 2. Alur Kerja Sistem

```mermaid
flowchart LR
    A["Mahasiswa buka /"] --> B["Pilih menu Fasilitas"]
    B --> C["Lihat Detail & Jadwal Booking"]
    C --> D["Klik BOOKING (Masuk Keranjang)"]
    D --> E{"Tambah fasilitas lain?"}
    E -- Ya --> B
    E -- Tidak --> F["Klik AJUKAN PEMINJAMAN"]
    F --> G["Isi Form Reservasi & Klik Kirim"]
    G --> H["Histori: Status MENUNGGU"]
    H --> I["Admin Login di /login"]
    I --> J["Menu Data Reservasi"]
    J --> K{"Keputusan Admin"}
    K -- Setujui --> L["Status: DISETUJUI + Catatan"]
    K -- Tolak --> M["Status: DITOLAK + Catatan"]
    L --> N["Tampil otomatis di Histori Mahasiswa"]
    M --> N
```

---

## 3. Panduan Instalasi & Menjalankan Aplikasi

### 3.1 Prasyarat
- **Node.js** (disarankan versi LTS) & **npm**
- **PostgreSQL** aktif di port `5432` dengan database `fasilitas_kampus`

### 3.2 Konfigurasi Environment Backend
Pastikan file `backend/.env` sudah terisi sesuai konfigurasi PostgreSQL lokal Anda:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=fasilitas_kampus
DB_USER=postgres
DB_PASSWORD=<password_postgres_anda>

JWT_SECRET=<minimal_32_karakter_acak>
JWT_EXPIRES_IN=8h
```

### 3.3 Menjalankan Server (2 Terminal)
Buka 2 terminal dari folder proyek `C:\Users\User\NUMKAI`:

**Terminal 1 — Jalankan Backend (Port 5000):**
```powershell
cd backend
npm run dev
```
*(Atau dari root proyek: `npm run backend`)*  
Pastikan muncul pesan:
```text
Koneksi PostgreSQL berhasil.
Backend berjalan di http://localhost:5000
```

**Terminal 2 — Jalankan Frontend (Port 3000):**
```powershell
npm start
```
Browser akan membuka aplikasi di `http://localhost:3000`.

---

## 4. Panduan Pengguna — Mahasiswa (Tanpa Login)

### 4.1 Halaman Utama (Dashboard)
1. Buka **`http://localhost:3000`** di browser.
2. Pada halaman utama tersedia:
   - **Banner Utama** dengan tombol **`BOOKING →`** untuk langsung menuju daftar fasilitas.
   - **Cara Meminjam** (4 langkah ringkas: *Pilih Fasilitas → Isi Formulir → Kirim Pengajuan → Tunggu Penyetujuan*).
   - **Fitur Utama** (*Mempermudah Peminjaman*, *Cek Ketersediaan*, *Pantau Status*).
   - **Pengumuman Penting** terkait jadwal layanan kampus.
   - **Navbar atas**: menu `Dashboard`, `Fasilitas`, dan tombol **`🔍 Histori`**.

### 4.2 Melihat Daftar Fasilitas
1. Klik menu **`Fasilitas`** di navbar atau tombol **`BOOKING →`**.
2. Gunakan kotak pencarian untuk mencari berdasarkan **nama fasilitas, kategori, atau lokasi**.
3. Gunakan dropdown **Semua Tipe** untuk menyaring berdasarkan `Ruangan`, `Peralatan`, atau `Barang`.
4. Setiap kartu menampilkan foto, badge status (**Tersedia** / **Tidak Tersedia**), lokasi, stok, dan tombol **`Lihat Detail`**.
5. Gunakan tombol navigasi halaman (`< 1 2 ... >`) di bagian bawah untuk berpindah halaman (9 fasilitas per halaman).

### 4.3 Melihat Detail Fasilitas & Jadwal Booking
1. Klik **`Lihat Detail`** pada fasilitas yang ingin dipinjam.
2. Pada halaman detail terdapat:
   - **Kartu Kiri:** foto fasilitas, ringkasan 4 kolom (*Nama, Gedung/Lokasi, Lantai/Stok, Kapasitas*), dan spesifikasi (*Fasilitas yang dimiliki*).
   - **Tabel Kanan:** daftar **Jadwal Booking Aktif** (*Tanggal Pinjam, Jam Mulai, Jam Akhir*) lengkap dengan pagination agar mahasiswa tidak memilih waktu yang bentrok.
   - **Kotak Tengah:** *Informasi Detail* deskripsi lengkap fasilitas.
3. Jika fasilitas tersedia, klik tombol **`BOOKING`** untuk memasukkannya ke keranjang peminjaman.

### 4.4 Keranjang Peminjaman (Histori Draft)
1. Setelah menekan **`BOOKING`**, fasilitas otomatis masuk ke halaman **Histori (Mode Keranjang)**.
2. Di tampilan ini Anda dapat:
   - Menambahkan fasilitas lain ke dalam satu pengajuan dengan mengklik **`+ Tambah Fasilitas Lain`** (atau kembali ke menu `Fasilitas` lalu pilih fasilitas berikutnya).
   - Mengatur **jumlah pinjam** (`-` / `+`) apabila stok fasilitas lebih dari 1.
   - Menghapus fasilitas dari keranjang dengan tombol **`HAPUS`** di bawah foto.
3. Jika daftar fasilitas sudah sesuai, klik tombol **`AJUKAN PEMINJAMAN`** di kanan bawah.

### 4.5 Mengisi Form Reservasi
1. Pada halaman **Form Reservasi**, kolom **Fasilitas** sudah terisi otomatis sesuai isi keranjang Anda.
2. Lengkapi seluruh data yang wajib diisi:
   - **Nama Penanggung Jawab**
   - **NIM**
   - **Tujuan atau keperluan**
   - **Tanggal Pinjam**
   - **Jam Mulai** dan **Jam Selesai** *(Jam Selesai harus lebih besar dari Jam Mulai)*
   - **Nomor HP / WhatsApp**
3. Klik tombol **`Kirim`**.
4. Sistem akan memvalidasi ketersediaan stok pada rentang waktu yang dipilih. Jika tersedia, pengajuan tersimpan ke database dan halaman otomatis berpindah ke **Histori Menunggu**.

### 4.6 Memantau Status di Histori & Membatalkan Pengajuan
1. Untuk mengecek status kapan saja, klik tombol **`🔍 Histori`** di navbar lalu masukkan **NIM** Anda pada halaman **Verifikasi NIM**.
2. Setiap pengajuan menampilkan kartu fasilitas, tanggal & jam peminjaman, serta badge status:
   - **`MENUNGGU`** (Indigo): pengajuan belum diproses admin.
   - **`DISETUJUI`** (Hijau): pengajuan disetujui admin.
   - **`DITOLAK`** (Merah): pengajuan ditolak admin (alasan tampil di *Catatan Admin*).
3. Klik **`Refresh Status`** di kanan atas untuk memuat pembaruan terbaru dari admin, atau **`Ganti NIM`** untuk melihat riwayat NIM lain.
4. Khusus pengajuan yang masih berstatus **`MENUNGGU`**, Anda dapat membatalkannya melalui tautan **`Batalkan Pengajuan`** di bawah badge status.

---

## 5. Panduan Pengguna — Administrator

### 5.1 Login Admin
1. Buka **`http://localhost:3000/login`** di browser.
2. Masukkan **Username (Email Admin)** dan **Password** yang terdaftar pada tabel `admins` di database.
3. Centang **Remember me** jika ingin sesi tetap tersimpan di browser (`localStorage`), atau biarkan tidak tercentang untuk sesi sementara (`sessionStorage`).
4. Klik **`Log In`**. Jika berhasil, Anda otomatis masuk ke **`http://localhost:3000/admin`**.

### 5.2 Dashboard / Display Fasilitas
- Menampilkan 3 kartu statistik utama:
  1. **Total Data Fasilitas** (Biru)
  2. **Status: Tersedia (Available)** (Hijau)
  3. **Pengajuan Pending** (Oranye)
- Menampilkan **Daftar Inventaris Barang & Ruangan** dalam grid 3 kolom dengan fitur pencarian (`Cari nama fasilitas..`) dan filter kategori (`Semua Kategori`).
- Tersedia tombol cepat **`+ Tambah Fasilitas Baru`** di kanan atas, serta tombol **`Edit`**, **`Nonaktifkan / Aktifkan`**, dan **`Hapus`** pada setiap kartu.

### 5.3 Data Reservasi (Persetujuan / Penolakan)
1. Pilih menu **`Data Reservasi (N)`** di sidebar kiri (`N` menunjukkan jumlah pengajuan yang sedang menunggu).
2. Gunakan dropdown **Semua Status** untuk menyaring `Menunggu`, `Disetujui`, atau `Ditolak`.
3. Tabel menampilkan kolom: `ID` (`RES-xxx`), `PERMOHONAN (NIM/NAMA)` beserta daftar fasilitas yang dipinjam, `KONTAK`, `KEPERLUAN`, `JADWAL`, `STATUS`, dan `RESPON`.
4. Pada pengajuan berstatus **Menunggu**, klik:
   - **`Setujui`**: masukkan catatan persetujuan (opsional), lalu klik OK.
   - **`Tolak`**: masukkan alasan penolakan (opsional), lalu klik OK.
5. Setiap perubahan status otomatis tercatat ke tabel `reservation_status_histories` dan `audit_logs`, serta langsung tampil di halaman **Histori** mahasiswa.

### 5.4 Kelola Fasilitas (CRUD Master & Foto)
1. Pilih menu **`Kelola Fasilitas`** di sidebar kiri.
2. Klik **`+ Tambah Data Fasilitas`** untuk menambahkan fasilitas baru:
   - Isi *Nama Fasilitas*, *Tipe* (`room`, `equipment`, `item`), *Kategori*, *Lokasi*, *Jumlah/Stok*, *Kapasitas* (opsional), *Kondisi* (`good`, `maintenance`, `damaged`), *Ketersediaan* (`available`, `unavailable`), *Deskripsi*, dan unggah **Foto Fasilitas** (`JPG`, `PNG`, atau `WEBP`, maksimal **2MB**).
   - Klik **`Simpan`**.
3. Klik **`Edit`** pada baris fasilitas untuk mengubah data atau mengganti fotonya, lalu klik **`Update`**.
4. Klik **`Nonaktifkan` / `Aktifkan`** untuk mengubah status ketersediaan secara cepat.
5. Klik **`Hapus`** untuk menghapus fasilitas dari database *(fasilitas yang sudah pernah dipakai dalam data peminjaman tidak dapat dihapus demi menjaga integritas riwayat)*.

### 5.5 Laporan Peminjaman
1. Pilih menu **`Laporan Peminjaman`** di sidebar kiri.
2. Halaman menampilkan kartu **Rekapitulasi Sistem** (*Total Pengajuan Reservasi, Disetujui, Ditolak, Menunggu*), 3 kartu statistik ringkasan, serta tabel rekap seluruh riwayat peminjaman beserta catatan admin.

### 5.6 Logout / Keluar
Klik menu **`Log Out`** di sidebar kiri atau tombol merah **`Keluar`** di pojok kanan atas navbar untuk mengakhiri sesi admin dengan aman.

---

## 6. Referensi Teknis Singkat

### 6.1 Daftar Endpoint REST API (`http://localhost:5000`)
| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/` | Publik | Cek status server API |
| `GET` | `/api/facilities` | Publik | Daftar fasilitas & foto (`?search=&type=&status=`) |
| `GET` | `/api/facilities/:id` | Publik | Detail fasilitas |
| `GET` | `/api/facilities/:id/reservations` | Publik | Jadwal booking aktif (`pending`/`approved`) |
| `POST` | `/api/reservations` | Publik | Kirim pengajuan peminjaman (mendukung multi-fasilitas) |
| `GET` | `/api/reservations/by-nim/:nim` | Publik | Riwayat peminjaman berdasarkan NIM |
| `DELETE` | `/api/reservations/:id?nim=...` | Publik | Batalkan pengajuan berstatus `pending` |
| `POST` | `/api/auth/login` | Publik | Login admin & dapatkan JWT token |
| `GET` | `/api/auth/me` | Admin JWT | Verifikasi sesi & profil admin |
| `POST` | `/api/facilities` | Admin JWT | Tambah fasilitas baru |
| `PATCH` | `/api/facilities/:id` | Admin JWT | Perbarui data / status fasilitas |
| `DELETE` | `/api/facilities/:id` | Admin JWT | Hapus fasilitas |
| `POST` | `/api/facilities/:id/images` | Admin JWT | Unggah foto fasilitas |
| `PATCH` | `/api/facilities/:id/images/:imageId` | Admin JWT | Ganti foto fasilitas |
| `DELETE` | `/api/facilities/:id/images/:imageId` | Admin JWT | Hapus foto fasilitas |
| `GET` | `/api/admin/reservations` | Admin JWT | Daftar seluruh pengajuan reservasi |
| `PATCH` | `/api/admin/reservations/:id/status` | Admin JWT | Setujui / tolak pengajuan reservasi |

### 6.2 Struktur Tabel Database (`fasilitas_kampus`)
1. `admins` — data akun administrator (`password_hash` dienkripsi menggunakan `bcrypt`).
2. `facilities` — data master sarana & prasarana.
3. `facility_images` — daftar URL foto fasilitas (`is_primary`).
4. `reservations` — data utama pengajuan peminjaman.
5. `reservation_items` — detail item fasilitas & jumlah pada setiap pengajuan.
6. `reservation_status_histories` — riwayat perubahan status setiap pengajuan.
7. `audit_logs` — log aktivitas persetujuan/penolakan oleh admin.

---

## 7. Pemecahan Masalah (Troubleshooting)

| Kendala / Pesan Error | Penyebab | Solusi |
|---|---|---|
| *Tidak dapat terhubung ke server backend (`http://localhost:5000`)* | Server backend belum dijalankan. | Buka terminal di `C:\Users\User\NUMKAI\backend` lalu jalankan `npm run dev`. |
| `Error: listen EADDRINUSE :::5000` | Port `5000` masih digunakan proses Node sebelumnya. | Hentikan terminal lama (`Ctrl + C`) atau jalankan `taskkill /F /IM node.exe`, lalu nyalakan ulang backend & frontend. |
| `password authentication failed for user "postgres"` | Password PostgreSQL tidak cocok dengan `DB_PASSWORD` di `backend/.env`. | Samakan `DB_PASSWORD` di `backend/.env` dengan password PostgreSQL lokal Anda. |
| *Stok tidak mencukupi pada rentang waktu tersebut* | Jadwal yang dipilih bentrok dengan pengajuan `pending`/`approved` lain. | Cek tabel **Jadwal Booking Aktif** di halaman Detail Fasilitas lalu pilih waktu lain. |
| *Fasilitas tidak dapat dihapus karena sudah digunakan dalam data peminjaman* | Fasilitas memiliki relasi di tabel `reservation_items`. | Gunakan tombol **Nonaktifkan** (`unavailable`) agar fasilitas tidak dapat dipinjam lagi tanpa menghapus riwayat lama. |
| Sesi admin otomatis kembali ke `/login` | Token JWT kedaluwarsa (default 8 jam) atau tidak valid. | Login kembali di `http://localhost:3000/login`. |
