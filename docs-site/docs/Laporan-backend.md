---
sidebar_position: 4
title: Laporan Progres Backend
---

# Laporan Progres Backend
## Sistem Informasi Peminjaman Fasilitas Kampus

**Teknologi:** JavaScript (Node.js), Express.js, PostgreSQL
**Alat bantu:** Visual Studio Code, Postman
**Tanggal laporan:** 9 Desember 2026
**Dasar penyusunan:** analisis langsung terhadap kode sumber proyek `backend-peminjaman-fasilitas`

**Nama Anggota:** Febrio Tria Yudha
**NIM:** 2411025 / TI5B

---

## 1. Ringkasan Eksekutif

Backend Sistem Informasi Peminjaman Fasilitas Kampus telah dibangun dalam bentuk **REST API** menggunakan Node.js dan Express.js dengan basis data PostgreSQL. Sistem ini memungkinkan mahasiswa melihat fasilitas dan mengajukan peminjaman tanpa login, sedangkan administrator mengelola data fasilitas dan menyetujui atau menolak pengajuan melalui login berbasis token JWT.

**Capaian utama:**

- Seluruh alur inti sudah berjalan di kode: lihat fasilitas, ajukan peminjaman, cek riwayat berdasarkan NIM, login admin, kelola fasilitas, dan proses persetujuan.
- Total **11 endpoint** telah dibuat dan terhubung ke database.
- Pengecekan **bentrok jadwal dan stok** pada rentang waktu yang sama sudah diterapkan dengan transaksi database.
- Setiap keputusan admin tercatat otomatis pada **riwayat status** dan **audit log**.
- Struktur kode dipisah per lapisan (route, controller, service, model) sehingga rapi dan mudah dikembangkan.

**Estimasi progres keseluruhan: sekitar 80%.** Angka ini adalah estimasi berdasarkan kelengkapan kode terhadap fitur yang ditargetkan; rinciannya ada pada Bagian 12. Sisa pekerjaan terutama berada pada penyempurnaan validasi, keamanan tambahan, integrasi gambar fasilitas, dan pengujian.

---

## 2. Latar Belakang dan Tujuan

Peminjaman fasilitas kampus (ruang kelas, laboratorium, proyektor, sound system, kursi, meja, dan sebagainya) umumnya masih dikelola manual sehingga rawan bentrok jadwal, sulit dilacak, dan tidak terdokumentasi dengan baik.

**Tujuan backend ini:**

1. Menyediakan layanan data yang dapat dipakai oleh aplikasi frontend.
2. Mencegah peminjaman ganda melalui pengecekan stok dan jadwal otomatis.
3. Memberi administrator alat untuk mengelola fasilitas dan memproses pengajuan.
4. Menyimpan jejak riwayat dan aktivitas admin agar dapat dipertanggungjawabkan.

---

## 3. Teknologi dan Alat yang Digunakan

| Komponen | Teknologi | Fungsi |
|---|---|---|
| Bahasa | JavaScript (Node.js) | Bahasa pemrograman server |
| Framework | Express.js 4.x | Membangun REST API dan routing |
| Basis data | PostgreSQL (driver `pg`) | Penyimpanan data, dengan connection pool maksimal 10 koneksi |
| Autentikasi | `jsonwebtoken` (JWT) | Token login admin, masa berlaku default 8 jam |
| Keamanan password | `bcrypt` | Hash password admin (cost factor 12) |
| Validasi input | `express-validator` | Memeriksa data yang dikirim klien |
| Keamanan HTTP | `helmet` | Header keamanan standar |
| Lintas domain | `cors` | Mengizinkan frontend mengakses API |
| Konfigurasi | `dotenv` | Membaca pengaturan dari file `.env` |
| Pengembangan | `nodemon` | Server restart otomatis saat kode berubah |
| Editor | Visual Studio Code | Menulis dan menjalankan kode |
| Uji API | Postman | Menguji setiap endpoint |

---

## 4. Arsitektur dan Struktur Proyek

Kode memakai pola **berlapis (layered)**. Setiap lapisan punya satu tugas sehingga perubahan di satu bagian tidak merusak bagian lain.

```
Request klien
   -> Route         (menentukan alamat endpoint)
   -> Validator     (memeriksa format input)
   -> Controller    (menerima request, mengirim response)
   -> Service       (aturan bisnis)
   -> Model / Query (akses database PostgreSQL)
```

| Folder | Isi dan peran |
|---|---|
| `src/config` | Koneksi PostgreSQL (`db.js`) |
| `src/routes` | Definisi endpoint: auth, facility, reservation, admin-reservation |
| `src/controllers` | Penghubung antara route dan service |
| `src/services` | Logika bisnis: login, pengelolaan fasilitas, alur peminjaman |
| `src/models` | Query database untuk admin dan fasilitas |
| `src/middlewares` | Autentikasi JWT, hasil validasi, penanganan error dan 404 |
| `src/validators` | Aturan validasi input per fitur |
| `src/utils` | Pembantu: `async-handler` dan `http-error` |
| `src/scripts` | `create-admin.js` untuk membuat admin pertama |
| `uploads/facilities` | 16 foto fasilitas yang disajikan secara statis |

Saat server dinyalakan (`server.js`), sistem langsung menguji koneksi database. Jika gagal, server berhenti dan menampilkan pesan error sehingga masalah konfigurasi cepat diketahui.

---

## 5. Rancangan Basis Data

Basis data memiliki **7 tabel**. Kolom di bawah disimpulkan dari query pada kode sumber (skema SQL lengkap tidak termasuk dalam berkas yang saya terima).

| Tabel | Kolom yang digunakan kode | Fungsi |
|---|---|---|
| `admins` | admin_id, name, email, password_hash, created_at | Akun administrator |
| `facilities` | facility_id, facility_name, facility_type, category, location, quantity, capacity, condition_status, availability_status, description, updated_at | Data ruang, barang, dan peralatan |
| `reservations` | reservation_id, borrower_nim, borrower_name, borrower_phone, purpose, start_time, end_time, status, admin_notes, created_at, updated_at | Pengajuan peminjaman |
| `reservation_items` | reservation_item_id, reservation_id, facility_id, quantity | Rincian fasilitas dalam satu pengajuan |
| `reservation_status_histories` | reservation_id, admin_id, old_status, new_status, notes, changed_at | Riwayat perubahan status |
| `audit_logs` | admin_id, action, table_name, record_id, details | Catatan aktivitas admin |
| `facility_images` | (belum dipakai oleh kode) | Rencana penyimpanan gambar fasilitas |

**Nilai yang diterima sistem:**

- Jenis fasilitas (`facility_type`): `room`, `item`, `equipment`
- Kondisi (`condition_status`): `good`, `damaged`, `maintenance`
- Ketersediaan (`availability_status`): `available`, `unavailable`
- Status peminjaman (`status`): `pending`, `approved`, `rejected`

---

## 6. Daftar Endpoint yang Telah Dibuat

| No | Method | Endpoint | Akses | Fungsi |
|---|---|---|---|---|
| 1 | GET | `/` | Publik | Cek server aktif |
| 2 | GET | `/api/facilities` | Publik | Daftar fasilitas (filter `search`, `type`, `status`) |
| 3 | GET | `/api/facilities/:id` | Publik | Detail satu fasilitas |
| 4 | POST | `/api/facilities` | Admin | Tambah fasilitas |
| 5 | PATCH | `/api/facilities/:id` | Admin | Ubah sebagian data fasilitas |
| 6 | DELETE | `/api/facilities/:id` | Admin | Hapus fasilitas |
| 7 | POST | `/api/reservations` | Publik | Ajukan peminjaman |
| 8 | GET | `/api/reservations/by-nim/:nim` | Publik | Riwayat peminjaman berdasarkan NIM |
| 9 | POST | `/api/auth/login` | Publik | Login admin, menghasilkan token JWT |
| 10 | GET | `/api/admin/reservations` | Admin | Daftar seluruh pengajuan |
| 11 | PATCH | `/api/admin/reservations/:id/status` | Admin | Setujui atau tolak pengajuan |

Selain itu, folder `/uploads` disajikan sebagai berkas statis sehingga foto fasilitas dapat dibuka lewat URL, misalnya `/uploads/facilities/proyektor.jpg`.

---

## 7. Penjelasan Fitur Utama

### 7.1 Autentikasi Admin

- Admin login dengan email dan password. Sistem membandingkan password dengan hash bcrypt di database.
- Pesan gagal dibuat seragam ("Email atau password salah") agar tidak membocorkan apakah email terdaftar.
- Jika berhasil, sistem menerbitkan token JWT berisi `admin_id` dan `email`.
- Endpoint admin dilindungi middleware yang memeriksa header `Authorization: Bearer <token>`. Token tidak ada, salah, atau kedaluwarsa menghasilkan respons 401.
- Tidak ada pendaftaran admin lewat API. Admin pertama dibuat dengan skrip `create-admin.js` yang membaca data dari `.env`, menolak password kurang dari 8 karakter, dan menolak berjalan bila sudah ada admin.

### 7.2 Pengelolaan Fasilitas

- Daftar fasilitas dapat dicari berdasarkan nama (tanpa membedakan huruf besar/kecil), jenis, dan status ketersediaan. Filter digabung dengan query berparameter sehingga aman dari SQL injection.
- Penambahan fasilitas divalidasi: nama wajib, jenis harus salah satu nilai yang diizinkan, jumlah dan kapasitas minimal 1. Nilai bawaan: jumlah 1, kondisi `good`, status `available`.
- Perubahan data bersifat parsial: hanya kolom yang dikirim yang diperbarui, dan kolom `updated_at` ikut diperbarui.
- Penghapusan fasilitas yang sudah dipakai pada data peminjaman ditolak dengan kode 409 dan pesan yang jelas, bukan error server.

### 7.3 Pengajuan Peminjaman oleh Mahasiswa

Mahasiswa mengirim data diri (NIM, nama, telepon), keperluan, waktu mulai dan selesai, serta daftar fasilitas beserta jumlahnya. Sistem melakukan pemeriksaan berurutan:

1. Semua data wajib terisi dan waktu berformat ISO 8601.
2. Waktu selesai harus lebih besar dari waktu mulai.
3. Fasilitas yang sama tidak boleh muncul dua kali dalam satu pengajuan.
4. Fasilitas harus ada, berstatus `available`, dan berkondisi `good`.
5. Jumlah yang diminta tidak boleh melebihi stok.
6. Jumlah yang sudah dipesan pengajuan lain pada rentang waktu yang beririsan (status `pending` atau `approved`) ditambah permintaan baru tidak boleh melebihi stok.

Jika semua lolos, sistem menyimpan pengajuan dengan status `pending`, menyimpan rincian fasilitas, dan mencatat riwayat awal. Semua langkah ini berada dalam **satu transaksi database**: jika satu langkah gagal, seluruh perubahan dibatalkan (ROLLBACK) sehingga tidak ada data setengah jadi. Baris fasilitas juga dikunci (`FOR UPDATE`) selama pemeriksaan untuk mencegah dua pengajuan serentak menembus batas stok.

### 7.4 Pemrosesan oleh Admin

- Admin melihat seluruh pengajuan lengkap dengan daftar fasilitasnya, diurutkan dari yang terbaru.
- Admin menyetujui (`approved`) atau menolak (`rejected`) pengajuan, dengan catatan opsional.
- Hanya pengajuan berstatus `pending` yang bisa diproses; pengajuan yang sudah diputuskan ditolak dengan kode 409.
- Dalam satu transaksi, sistem memperbarui status, menulis riwayat perubahan (termasuk siapa adminnya), dan menulis audit log. Pengajuan yang ditolak otomatis melepaskan stok karena hanya status `pending` dan `approved` yang dihitung sebagai pemakaian.

### 7.5 Riwayat Berdasarkan NIM

Mahasiswa dapat melihat seluruh pengajuannya beserta rincian fasilitas dan status terkini hanya dengan memasukkan NIM.

---

## 8. Format Respons dan Penanganan Error

Seluruh respons memakai format JSON yang konsisten:

- Berhasil: `{ "success": true, "message": "...", "data": ... }`
- Gagal: `{ "success": false, "message": "..." }`

| Kode | Arti | Contoh kasus |
|---|---|---|
| 200 | Berhasil | Data dimuat, status diperbarui |
| 201 | Dibuat | Fasilitas atau pengajuan baru tersimpan |
| 401 | Tidak terautentikasi | Token hilang, salah, atau kedaluwarsa; login salah |
| 404 | Tidak ditemukan | ID fasilitas atau pengajuan tidak ada; endpoint salah |
| 409 | Konflik | Stok bentrok, fasilitas tidak tersedia, status sudah diputuskan, fasilitas tidak bisa dihapus |
| 422 | Validasi gagal | Input kosong atau salah format, waktu selesai sebelum waktu mulai, jumlah melebihi stok |
| 500 | Kesalahan server | Pesan dibuat umum agar detail teknis tidak bocor ke klien |

Semua controller dibungkus `async-handler` sehingga error asinkron otomatis diteruskan ke penangan error terpusat.

---

## 9. Aspek Keamanan yang Sudah Diterapkan

- Password admin disimpan sebagai hash bcrypt, tidak pernah sebagai teks asli.
- Endpoint pengelolaan dilindungi JWT dengan masa berlaku terbatas.
- Sistem menolak membuat token bila `JWT_SECRET` kurang dari 32 karakter.
- Semua query memakai parameter (`$1`, `$2`, ...) sehingga terlindung dari SQL injection.
- `helmet` menambahkan header keamanan HTTP standar.
- Ukuran body JSON dibatasi 1 MB.
- File `.env`, `node_modules`, dan `uploads` sudah masuk `.gitignore`.
- Pesan error server tidak menampilkan detail internal.

---

## 10. Cara Menjalankan di Visual Studio Code

1. Pastikan Node.js LTS dan PostgreSQL aktif, serta database dan 7 tabel sudah dibuat.
2. Buka folder proyek di VS Code, lalu buka terminal.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`, lalu isi `DB_NAME`, `DB_USER`, `DB_PASSWORD`, dan `JWT_SECRET`. Untuk membuat secret acak:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
5. Tambahkan `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` ke `.env`, lalu jalankan `node src/scripts/create-admin.js` untuk membuat admin pertama.
6. Jalankan `npm run dev` (mode pengembangan dengan nodemon) atau `npm start`.
7. Server aktif di `http://localhost:3000`. Pesan "Koneksi PostgreSQL berhasil." menandakan konfigurasi benar.

---

## 11. Skenario Pengujian dengan Postman

Berikut skenario pengujian yang disusun dari perilaku kode. Kolom hasil diharapkan menunjukkan perilaku yang seharusnya; tim disarankan melampirkan tangkapan layar Postman sebagai bukti pada setiap skenario.

| No | Skenario | Request | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Cek server | GET `/` | 200, pesan API aktif |
| 2 | Daftar fasilitas | GET `/api/facilities` | 200, array fasilitas |
| 3 | Filter fasilitas | GET `/api/facilities?search=proyektor&status=available` | 200, hanya data yang cocok |
| 4 | Detail tidak ada | GET `/api/facilities/9999` | 404 |
| 5 | ID bukan angka | GET `/api/facilities/abc` | 422 validasi gagal |
| 6 | Login benar | POST `/api/auth/login` | 200, berisi token dan data admin |
| 7 | Login salah | POST `/api/auth/login` dengan password salah | 401 |
| 8 | Tambah fasilitas tanpa token | POST `/api/facilities` | 401 |
| 9 | Tambah fasilitas dengan token | POST `/api/facilities` + Bearer token | 201 |
| 10 | Jenis fasilitas salah | POST `/api/facilities` dengan `facility_type` tidak valid | 422 |
| 11 | Ajukan peminjaman valid | POST `/api/reservations` | 201, status `pending` |
| 12 | Waktu terbalik | `end_time` lebih awal dari `start_time` | 422 |
| 13 | Jumlah melebihi stok | `quantity` lebih besar dari stok | 422 |
| 14 | Bentrok jadwal | Ajukan ulang jadwal beririsan hingga stok habis | 409 |
| 15 | Fasilitas duplikat dalam satu pengajuan | `facility_id` sama dua kali | 422 |
| 16 | Riwayat NIM | GET `/api/reservations/by-nim/12345678` | 200, daftar pengajuan |
| 17 | Daftar admin tanpa token | GET `/api/admin/reservations` | 401 |
| 18 | Setujui pengajuan | PATCH `/api/admin/reservations/:id/status` dengan `approved` | 200 |
| 19 | Proses ulang | PATCH pada pengajuan yang sudah diputuskan | 409 |
| 20 | Hapus fasilitas yang pernah dipinjam | DELETE `/api/facilities/:id` | 409 |

**Contoh body pengajuan peminjaman (POST `/api/reservations`):**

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

Untuk endpoint admin, tambahkan header `Authorization: Bearer <token dari login>`.

---

## 12. Status Progres per Modul

Persentase berikut adalah **estimasi** berdasarkan kelengkapan kode terhadap fitur target.

| Modul | Status | Estimasi | Keterangan |
|---|---|---|---|
| Setup proyek dan konfigurasi | Selesai | 100% | Struktur, koneksi database, `.env`, nodemon |
| Autentikasi admin | Hampir selesai | 90% | Login, JWT, dan skrip admin pertama sudah ada |
| Pengelolaan fasilitas (CRUD) | Hampir selesai | 85% | Validasi ubah data dan integrasi gambar belum ada |
| Pengajuan peminjaman | Hampir selesai | 85% | Cek stok dan jadwal, transaksi, riwayat sudah ada; pembatalan belum |
| Pemrosesan admin | Hampir selesai | 85% | Setuju/tolak, riwayat, audit log sudah ada; filter dan pagination belum |
| Keamanan | Berjalan | 65% | Dasar sudah kuat; rate limiting dan pembatasan CORS belum |
| Penyajian gambar fasilitas | Sebagian | 50% | File statis tersedia; belum terhubung ke API dan tabel gambar |
| Pengujian | Awal | 30% | Skenario Postman tersusun; tes otomatis belum ada |
| Dokumentasi | Berjalan | 75% | README tersedia, tetapi perlu diperbarui |

**Estimasi keseluruhan: sekitar 80%.**

---

## 13. Temuan dan Catatan Teknis

Temuan berikut berasal dari pembacaan kode dan perlu perhatian sebelum sistem dipakai bersama frontend atau di lingkungan nyata.

### Prioritas tinggi

1. **Kredensial pada berkas contoh.** Berkas `.env.example` berisi nilai yang tampak seperti password database dan JWT secret sungguhan, dan berkas `.env` ikut berada dalam arsip proyek. Berkas contoh seharusnya hanya berisi nilai kosong atau placeholder. Disarankan mengganti password database dan membuat JWT secret baru, lalu tidak membagikan `.env` lewat zip, chat, atau repositori.
2. **Ketidakkonsistenan nama database.** README dan nilai bawaan kode memakai `peminjaman_fasilitas`, sedangkan `.env` memakai `fasilitas_kampus`. Pastikan seluruh anggota tim memakai nama yang sama.
3. **Riwayat NIM tanpa verifikasi identitas.** Siapa pun yang mengetahui NIM dapat melihat riwayat dan nomor telepon peminjam. Perlu mekanisme verifikasi tambahan bila dipakai nyata.

### Prioritas menengah

4. **Validasi ubah fasilitas.** Endpoint PATCH fasilitas hanya memvalidasi ID, sedangkan isi body (misalnya `quantity` atau `facility_type`) belum divalidasi seperti pada endpoint tambah.
5. **Waktu peminjaman di masa lalu.** Sistem memastikan waktu selesai setelah waktu mulai, tetapi belum menolak jadwal yang sudah lewat.
6. **Parameter NIM** pada riwayat belum divalidasi formatnya.
7. **Gambar dan helmet.** `helmet` secara bawaan membatasi pemuatan sumber daya lintas asal. Bila frontend berjalan di alamat berbeda, foto pada `/uploads` mungkin tidak tampil dan perlu diuji serta disesuaikan.
8. **Tabel `facility_images`** belum dipakai; respons fasilitas belum menyertakan alamat gambar.
9. **CORS terbuka** untuk semua asal; sebaiknya dibatasi ke alamat frontend resmi saat produksi.

### Prioritas rendah

10. Skrip `create-admin.js` belum didaftarkan sebagai perintah di `package.json`, dan README masih menjelaskan pembuatan admin lewat SQL manual serta menyebut upload gambar belum ada. README perlu diperbarui.
11. Daftar pengajuan admin belum mendukung pagination maupun filter status.
12. Belum ada pembatalan pengajuan oleh mahasiswa, rate limiting (misalnya pada login), maupun tes otomatis.

---

## 14. Rencana Tindak Lanjut

| Tahap | Pekerjaan | Prioritas |
|---|---|---|
| 1 | Ganti kredensial, rapikan `.env.example`, samakan nama database | Tinggi |
| 2 | Tambahkan validasi pada PATCH fasilitas, parameter NIM, dan tolak jadwal masa lalu | Tinggi |
| 3 | Hubungkan gambar fasilitas ke API (`facility_images`) dan uji tampilan di frontend | Menengah |
| 4 | Tambahkan pagination dan filter status pada daftar pengajuan admin | Menengah |
| 5 | Tambahkan rate limiting pada login dan batasi CORS | Menengah |
| 6 | Lengkapi pengujian Postman dengan bukti tangkapan layar dan tambahkan tes otomatis | Menengah |
| 7 | Tambahkan fitur pembatalan oleh mahasiswa dan verifikasi riwayat | Rendah |
| 8 | Perbarui README dan daftarkan skrip `create-admin` di `package.json` | Rendah |

---

## 15. Kesimpulan

Backend telah mencapai tahap fungsional: seluruh alur utama peminjaman fasilitas, dari pengajuan mahasiswa hingga keputusan admin, sudah berjalan dengan arsitektur yang rapi, transaksi database yang aman, serta pencatatan riwayat dan audit. Sisa pekerjaan berfokus pada penyempurnaan, bukan pembangunan fitur inti. Dengan menyelesaikan temuan prioritas tinggi dan menengah pada Bagian 13, sistem siap diintegrasikan dengan frontend dan diuji lebih luas.
