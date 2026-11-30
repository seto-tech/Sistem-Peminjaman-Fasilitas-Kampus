---
sidebar_position: 1
title: Dokumentasi Database (DBA)
---

## DOKUMENTASI DBA

Nama: Hana Nur Nafisa

NIM: 2411030

Kelas TI5B

- 1. Pendahuluan

- A. Latar belakang

Sistem Peminjaman Fasilitas Kampus merupakan sistem berbasis web yang dikembangkan

untuk mempermudah proses peminjaman dan pengelolaan fasilitas kampus. Sistem ini

membantu pengguna mengetahui informasi fasilitas serta memudahkan pengelolaan data

peminjaman.

Dalam pengembangan sistem ini, database berperan sebagai tempat penyimpanan seluruh

data yang dibutuhkan, seperti data fasilitas, admin, peminjaman, dan riwayat perubahan

status peminjaman.

Pada proyek ini, bagian Database Administrator (DBA) bertanggung jawab dalam

merancang, membuat, dan mengelola database menggunakan PostgreSQL agar data

tersimpan dengan terstruktur dan dapat terhubung dengan backend.

- B. Tujuan dokumntasi

Dokumentasi ini dibuat untuk:

- 1. Menjelaskan teknologi yang digunakan dalam pengelolaan database

- 2. Menjelaskan struktur dan hubungan antar tabel

- 3. Mendokumentasikan proses pembuatan dan pengelolaan database

- 4. Menjelaskan integrasi database dengan backend

- 5. Mendokumentasikan hasil pengujian database

- 6. Memberikan panduan dasar penggunaan database

- C. Ruang lingkup BDA

- Pekerjaan dalam lingkup ini meliputi

- 1. Merancang struktur database dan tabel

- 2. Membuat tabel beserta primary key dan foreign key

- 3. Mengisi dan mengelola data awal fasilitas

- 4. Mengatur relasi antar tabel

- 5. Menghubugkan database dengan backend


- 6. Melakukan pengujian koneksi dan pengelolaan data

- 7. Menyusun dokumentasi teknis dan panduan penggunaan database

## 2. Spesifikasi teknologi

- a. PostgreSQL

Aplikasi ini merupakan sisten manajeman berbasis data relasional (RDBMS) yang

digunakan untuk menyimpan dan mengelola data pada sistem peminjaman fasilitas

kampus. Postgre dipilih karena mendukung relasi antar tabel, menjaga konsistensi data, dan

dapat diintegrasikan dengan backend

- b. Versi PostgreSQL dan pgAdmin

Yang digunakan dalam pengelolaan databse adalah:

| Komponen | Keterangan |
| --- | --- |
| DBMS | PostgreSQl |
| Versi postgreSQl | 18.6 |
| Aplikasi pengelola | pgAdmin 4 |
| Sistem operasi | Windows |
| Port database | 5432 |

- c. Konfigurasi database

Database yang digunakan dalam proyek ini bernama fasilitas_kampus. Database tersebut

digunakan untuk menyimpan seluruh data yang dibutuhkan oleh sistem.

Konfigurasi koneksi database meliputi:

| Konfigurasi | Nilai |
| --- | --- |
| Host | Localhost |
| Port | 5432 |
| Database | Fasilitas_kampus |
| Username | postgres |
| Password | Disembunyikan |

## d. Teknologi pendukung

Selain postgreSQL dan pgAdmin 4, pengembangan database juga didukung oleh beberapa

teknologi berikut:

- 1. Node.js dan express.js, digunakan pada backend untuk menghubungkan sistem dengan database


- 2. Postman, digunakan untuk menguji API yang berhubungan dengan pengambilan dan pegelolaan data

- 3. SQL, dugunakan untuk membuat tabel, mengatur relasi, serta mengelola data dalam database

## 3. Perancangan database

- a. Gambaran umum database

- Database fasilitas_kampus dirancang untuk menyimpan daata yanag dibutuhkan dalam sistem peminjaman fasilitas kampus. Database ini terdiri dari tujuh tabel yang saling berhubungan untuk mengelola data admin, fasilitas, gambar fasilitas, peminjaman, serta riwaayat status peminjaman

- b. Struktur database

Database fasilitas_kampus memiliki 7 tabel utama yaitu:

| No | Nama Tabel | Fungsi |
| --- | --- | --- |
| 1 | admins | Menyimpan data administrator |
| 2 | facilities | Menyimpan data fasilitas kampus |
| 3 | facility_images | Menyimpan informasi gambar fasilitas |
| 4 | reservations | Menyimpan data peminjaman |
| 5 | reservations_items | Menyimpan detail fasilitas yang dipinjam |
| 6 | reservations_status_histories | Menyimpan riwayat perubahan status |
| 7 | audit_logs | Menyimpan catatan aktivitas admin |

- c. Struktur tabel

Setiap tabel memiliki atribut dan tipe data yang disesuaikan dengan kebutuhan sistem.

Struktur tabel dibuat agar penyimpanan data lebih terorganisir dan mudah dikelola

Fungsi masing masing tabel:

- 1. admins: menyimpan identitas dan informasi akun admin

- 2. facilities: menyimpan nama, kategori, lokasi, jumlah dan kondisi fasilitas

- 3. facility_images: menyimpan lokasi file gambar yang berkaitan dengan fasilitas

- 4. reservations: menyimpan informasi utama peminjaman

- 5. reservations_items: menyimpan daftar fasilitas dalam setiap peminjaman

- 6. reservations_status_histories: mrncatat perubahan status peminjaman

- 7. audit_logs: mencatat aktivitas yang dilakukan oleh admin

Berikut struktur masing-masing tabel berdasarkan hasil pemeriksaan database pada

postgreSQL:


## 1. tabel admins

| Nama kolom | Tipe data | Keterangan |
| --- | --- | --- |
| admin_id | BRIGHT | Primary key |
| name | VARCHAR (100) | Nama admin |
| email | VARCHAR (100) | Email admin |
| password_hash | TEXT | Password yang telah di hash |
| created_at | TIMESTAMP | Waktu dibuat |
| updated_at | TIMESTAMP | Waktu diperbarui |

## 2. Tabel audit_logs

| Nama kolom | Tipe data | Keterangan |
| --- | --- | --- |
| log_id | BRIGHT | Primary key |
| admin_id | BRIGHT | Foreign key ke admins |
| action | VARCHAR (100) | Jenis aktivitas |
| table_name | VARCHAR (100) | Nama tabel terkait |
| record_id | BIGINT | Id data terkait |
| details | JSONB | Detail waktu |
| Created_at | TIMESTAMP | Waktu aktivitas |

## 3. Tabel facilities

| Nama kolom | Tipe data | keterangan |
| --- | --- | --- |
| facility_id | BIGINT | Primary key |
| facility_name | VARCHAR (150) | Nama fasilitas |
| facility_type | VARCHAR (20) | Jenis fasilitas |
| category | VARCHAR (100) | Kategori fasilitas |
| location | VARCHR (200) | Lokasi fasilitas |
| quantity | INTEGER | Jumlah fasilitas |
| capacity | INTEGER | Kapasitas fasilitas |
| condition_status | VARCHAR (30) | Kondisi fasilitas |
| availability_status | VARCHAR (20) | Status ketersediaan |
| description | TEXT | Deskripi fasilitas |
| cerated_at | TIMESTAMP | Waktu data dibuat |
| update_at | TIMESTAMP | Waktu data diperbarui |


- 4. Tabel facility_images

| Nama kolom | Tipe data | keterangan |
| --- | --- | --- |
| image_id | BIGINT | Primary key |
| facility_id | BIGINT | Foreign key ke facilities |
| image_url | TEXT | Lokasi file gambar |
| is_primary | BOOLEAN | Penanda gambar utama |
| Created_at | TIMESTAMP | Waktu data dibuat |

## 5. Tabel reservations_items

| Nama kolom | Tipe data | keterangan |
| --- | --- | --- |
| reservation_item_id | BIGINT | Primary key |
| reservation_id | BIGINT | Foreign key ke reservations |
| facility_id | BIGINT | Foreign key ke facilities |
| quantity | INTEGER | Jumlah yang dipinjam |
| created_at | TIMESTAMP | Waktu data dibuat |

- 6. Tabel reservation_status_histories

| Nama kolom | Tipe data | keterangan |
| --- | --- | --- |
| history_id | BIGINT | Primary key |
| reservation_id | BIGINT | Foreign key ke reservations |
| admin_id | BIGINT | Foreign key ke admins |
| old_status | VARCHAR (20) | Status sebelumnya |
| new_statu | VARCHAR (20) | Status terbaru |
| notes | TEXT | Catatan perubahan |
| changed_at | TIMESTAMP | Waktu perubahan |

## 7. Tabel reservations

| Nama kolom | Tipe data | keterangan |
| --- | --- | --- |
| reservation_id | BIGINT | Primary key |
| borrower_nim | VARCHAR (30) | NIM peminjam |
| borrower_name | VARCHAR (150) | Nama peminjam |
| borrower_phone | VARCHAR (25) | Nomor telepon |
| purpose | TEXT | Tujuan peminjaman |


| start_time | TIMESTAP | Waktu mulai peminjaman |
| --- | --- | --- |
| end_time | TIMESTAMP | Waktu selesai peminjaman |
| status | VARCHAR (20) | Status peminjaman |
| admin_notes | TEXT | Catatan adminw |
| created_at | TIMESTAMP | Waktu data dibuat |
| updated_at | TIMESTAMP | Waktu data diperbarui |

- d. primary key dan foreign key

Setiap tabel menggunakan Primary Key (PK) sebagai identitas unik data. Sementara itu,

Foreign Key (FK) digunakan untuk menghubungkan tabel satu dengan tabel lainnya.

Relasi antar tabel dalam database ini meliputi:

- 1. facility_images.facility_id → facilities.facility_id

- 2. reservation_items.facility_id → facilities.facility_id

- 3. reservation_items.reservation_id → reservations.reservation_id

- 4. reservation_status_histories.reservation_id reservations.reservation_id

- 5. reservation_status_histories.admin_id → admins.admin_id

- 6. audit_logs.admin_id → admins.admin_id

- e. Entitiy relationship diagram (ERD)

ERD digunakan untuk menggambarkan hubungan antar tabel dalam database. Diagram ini

membantu menjelaskan bagaimana data fasilitas, admin, dan peminjaman saling terhubung.


- 4. Implementasi dan Pengujian Database

- a. Pembuatan database

- Database dibuat menggunakan PostgreSQL melalui apikasi pgAdmin 4. Database yang digunakan dalam proyek ini diberi nama fasilitas_kampus. Database tersebut menjadi tempat penyimppanan data fasilitas kampus, akun admin, transaksi peminjaman, dan riwayat perubahan status

- b. Pembuatan tabel


Setelah database dibuat, langkah selanjutnya adalah membuat tujuh tabel sesuai

rancangan yang telah disusun. Pembuatan tabel dilakukan menggunakan perintah SQL

dengan menentukan nama kolom, tipe data, primary key, dan foreign key. Tabel yang

dibuat meliputi admins, audit_logs, facilities, facility_images, reservations_images,

reservations_status_histories, dan reservaations

## c. Pengisian data awal

Pengisian data awal dilakukan untuk menyediakan informasi fasilitas yang dapat

dikelola melalui sistem. Data yang dimasukan mencakup nama fasilitas, kategori,

lokasi, jumlah, kondisi, dan status ketersediaan. Data fasilitas terdiri dari beberapa

jenis, seperti ruangan perlengkapan, dan perlatan kampus

## d. Pengelolaan gambar fasilitas


Gambar fasilitas dikelola melalui tabel facility_images. Tabel ini menyimpan lokasi

file gambar, ID fasilitas yang terkait, serta penanda gambar utama. File gambar

disimpan pada folder backend, sedangkan database menyimpan alamat atau lokasi file

tersebut. Dengan demikian, gambar dapat ditampilkan melalui sistem berdasarkan data

yang tersimpan.

- e. Integrasi dengan Backend

Database PostgreSQL dihubungkan dengan backend menggunakan Node.js dan

Express.js. Integrasi ini memungkinkan backend melakukan proses pengambilan,

penambahan, perubahan, dan penghapusan data melalui API. Koneksi database telah

berhasil dilakukan. Hal ini ditunjukkan melalui pesan pada terminal backend:


- 5. Panduan pengunaan

- A. Instalasi https://www.postgresql.org/download/windows/?utm_source=chatgpt.com postgreSQL, dapat diunduh melalui

- Langkah instalasi yang dilakukan yaitu

- 1. Unduh instraller postgreSQL sesuai sistem operasi

- 2. Jalankan installer dan ikuti petunjuk instalasi

- 3. Tentukan password untuk user postgreSQL

- 4. Gunakan port 5432

- 5. Selesaikan proses instalasi

- 6. Pastikan postgreSQL berhasil berjalan melalui aplikasi services di windows

- B. Konfigurasi pgAdmin 4

- Digunakan untuk mengelola database melalui tampilan grafis

- Langkah menghubungkan pgAdmin dengan postgreSQL:

- 1. Buka aplikasi pgAdmin 4

- 2. Pilih server postgreSQL yang telah terpasang

- 3. Masukan password user postgres

- 4. Buka menu database untuk melihat daftar database

- 5. Pilih database fasilitas_kampus untuk mengelolanya

- C. Import database

- Langkah langkahnya yaitu:

- 1. Buka pgAdmin 4

- 2. Buat database baru dengan nama fasilitas_kampus jika belum tersedia

- 3. Klik kanan database tersebut, kemudia pilih restore

- 4. Pilih file backup database yang tersedia

- 5. Sesuaikan format file dengan jenis backup

- 6. Klik restore dan tunggu hasil proses selesai

- 7. Periksa tabel untuk memastikan database berhasil dimasukkan

- D. Backup dan Restore

- Backup digunakan untuk membuat salinan database agar data dapat dipulihkan jika terjasi kerusakan atau kehilangan data

- 1. Backup database

- a. Klik kanan database fasilitas_kampus

- b. Pilih menu backup

- c. Tentukan nama dan lokasi file

- d. Pilih format backup yang diinginkan

- e. Klik backup untuk memulai proses

- 2. Restore database


- a. Siapkan file backup yang akan digunakan

- b. Bauat database tujuan jika diperlukan

- c. Klik kanan database tujuan dan pilih restore

- d. Pilih file backup

- e. Jalankan proses restore dan periksa hasilnya

- E. Pengelolaan database

- Pengelolaan database dilakukan melalui pgAdmin 4 menggunakan Query Tool maupun fitur pengelolaan tabel. Beberpa kegiatan yang dapat dilakukan antara lain:

- a. Melihat data pada setiap tabel

- b. Manambahkan data baru

- c. Mengubah data yang sudah disimpan

- d. Menghapus data yang tidak diperlukan

- e. Menjalankan query SQL

- f. Memerikda struktur dan relasi antar tabel

- 6. Penutup

- A. Kesimpulan

Sistem Peminjaman Fasilitas Kampus berhasil dirancang dan dibangun menggunakan

PostgreSQL 18.6 dengan tujuh tabel yang saling berhubungan. Database ini digunakan

untuk menyimpan dan mengelola data admin, fasilitas, gambar fasilitas, serta transaksi

peminjaman.

Database juga berhasil diintegrasikan dengan backend menggunakan Node.js dan

Express.js. Pengujian melalui Postman menunjukkan bahwa backend dapat mengakses data

dari PostgreSQL melalui API.

Dengan adanya database ini, pengelolaan data pada Sistem Peminjaman Fasilitas Kampus

dapat dilakukan secara lebih terstruktur dan mendukung kebutuhan sistem.
