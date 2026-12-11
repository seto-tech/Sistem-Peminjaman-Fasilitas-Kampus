---
sidebar_position: 3
title: Laporan UI/UX
---

## fLAPORAN PERANCANGAN UI/UX • PROYEK PENGEMBANGAN WEB

## Sistem Peminjaman Fasilitas Kampus (NUMKAI)

## 1. Typografi figma

Jeniss font utama yang digunakan pda rancangan ini adalah Montserrat dan Lustiana di bagian judul dengan rincian skala sebagai berikut:

| Hirarki Taks | Font | Weight | Ukuran | Pengguaan |
| --- | --- | --- | --- | --- |
| Judul utama | Montserrat, dan Lustiana |   | Bold, Regular 30px,20px,15px | Judul banner Facility Booking System & Fasilitas Kami |
| Heading 1 Montserrat |   | Bold | 30px | Judul Dashboard & Display Fasilitas, Form Reservasi, dll |
| Heading 2 Montserrat |   | Bold | 15px | Judul bagian Cara Meminjam, Daftar Sarana, Informasi Detail |
|   | Heading 3 Montserrat Medium |   | 6px | Nama item fasilitas (Proyektor Epson, Kamera 600D, dll.) |
| Body text Montserrat |   | Regular | 10px | Deskripsi fasilitas, isi tabel jadwal terpakai, dan kolom input |
| Botton dan Label | Montserrat | Regular |   | Tombol aksi (Booking, 5px,10px,15px,20px Kirim, Update), menu sidebar, dan badge status |

## 2. Palet Warna

|   | Warna | Kode HEX | Penggunaan pada Komponen UI |
| --- | --- | --- | --- |
|   | Deep Navy | #020234 | Latar utama dasbor admin, sidebar navigasi admin, dan layar Login Admin. |
|   | Dark Midnight | #020234 | Kontainer tabel Daftar Pengajuan Masuk, blok inventaris, dan footer mahasiswa. |
|   | Royal Indigo | #303092 | Tombol Booking, tombol Histori, Hapus, Ajukan Pengembalian, dan kartu fitur utama. |
|   | Royal Indigo | #5046E5 | Tombol Log In, Kirim, Update, + Tambah Fasilitas Baru, dan indikator menu aktif sidebar. |


| Warna | Kode HEX | Penggunaan pada Komponen UI |
| --- | --- | --- |
| Cerulean Blue | #3264BB | Gradasi bawah pada halaman Login Admin dan modal Form Reservasi mahasiswa. |
| White | #FFFFFF | Latar halaman mahasiswa, kartu katalog sarana, kolom input formulir, dan teks utama mode gelap. |
| Ocean Blue | #0283C4 | Kartu statistik Total Data Fasilitas (biru cerah) pada halaman utama dasbor admin. |
| Emerald Green | #13C454 | Kartu statistik Status: Tersedia (Available) dan badge status reservasi Disetujui. |
| Amber Orange | #D77506 | Kartu ringkasan statistik ketiga pada dasbor admin dan penanda status menunggu verifikasi. |
| Red | #FF0000 | Tombol Keluar pada header kanan atas administrator dan aksi penolakan/hapus data. |

## 3. Struktur Halaman Dan Dokumentasi Prototype

## a. Halaman Mahasiswa

- 1. Dashboard Fasilitas: Banner utama, alur visual Cara Meminjam (4 langkah), kartu Fitur Utama, dan Pengumuman Penting.

- 2. Fasilitas (Katalog): Daftar sarana & prasarana (Laboratorium, Kamera 600D, Proyektor, Layar Proyektor, Mic, Sound) beserta paginasi.

- 3. Detail Fasilitas: Foto aset, tabel jadwal Ruangan ini telah dibooking pada (tanggal, jam mulai, jam akhir), deskripsi teknis, dan tombol BOOKING.

- 4. Form Reservasi: Modal input Fasilitas, Nama Penanggung Jawab, NIM, Tujuan/Keperluan, Tanggal Pinjam, Jam Mulai–Selesai, Nomor HP, dan tombol Kirim.

- 5. History & History User: Riwayat aset yang dipinjam lengkap dengan status dan tombol Hapus serta Ajukan Pengembalian.

## b. Halaman Admin

- 1. Login Admin: Autentikasi menggunakan Username, Password, opsi Remember me, dan tombol Log In.

- 2. Dashboard & Display Fasilitas: Tiga kartu metrik ringkasan, pencarian & filter kategori, tombol + Tambah Fasilitas Baru, dan grid inventaris barang/ruangan.

- 3. Data Reservasi: Tabel pengajuan masuk (ID, Permohonan NIM/Nama, Kontak, Keperluan, Jadwal, badge Status Disetujui, dan kolom Respon) dengan filter status.

- 4. Kelola Fasilitas: Panel manajemen data master fasilitas (+ Tambah Data Fasilitas, total item


- terdaftar, serta modal formulir Update data).

- 5. Laporan Peminjaman: Ringkasan rekapitulasi sistem (total pengajuan, disetujui, dan ditolak).
