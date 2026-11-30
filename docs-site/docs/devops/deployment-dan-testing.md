---
sidebar_position: 3
title: Deployment & Checklist Pengujian QA
---

# Deployment & Checklist Pengujian QA

## Arsitektur Hosting & CI/CD
* *Website Dokumentasi (docs-site/):* Di-hosting menggunakan *Vercel* pada domain https://sistem-peminjaman-fasilitas-kampus.vercel.app.
* *Auto-Deploy Pipeline:* Setiap commit yang masuk ke cabang main pada GitHub akan otomatis memicu proses build dan pembaruan situs produksi dalam waktu ±30–45 detik.
* *Layanan Backend & Database Produksi:* Direncanakan menggunakan *Render / Railway* (Node.js) dan *Neon / Supabase* (PostgreSQL).

## Checklist Verifikasi Infrastruktur untuk Tester (QA)
Sebelum dan selama pengujian aplikasi berlangsung, tim QA/Tester dapat menggunakan daftar periksa berikut untuk memverifikasi kesiapan lingkungan sistem:

| No | Aspek Pengujian | Langkah Verifikasi | Kriteria Lulus (Pass) |
| :--- | :--- | :--- | :--- |
| 1 | *Aksesibilitas Dokumentasi* | Buka https://sistem-peminjaman-fasilitas-kampus.vercel.app dari browser desktop & mobile. | Halaman terbuka cepat dengan HTTPS aktif tanpa error 404/502. |
| 2 | *Reproduksibilitas Docker Lokal* | Jalankan docker-compose up -d dan impor database/fasilitas_kampus.sql. | Container PostgreSQL & PgAdmin berjalan normal; seluruh tabel terbentuk tanpa error SQL. |
| 3 | *Koneksi End-to-End API* | Jalankan alur login, baca daftar fasilitas, dan pengajuan peminjaman pada lingkungan staging/production. | Tidak terjadi error CORS, koneksi database terputus, maupun Internal Server Error (500). |
| 4 | *Keamanan Respons Server* | Kirim permintaan tidak valid atau akses endpoint terproteksi tanpa token autentikasi. | Server mengembalikan status HTTP yang sesuai (401/403/400) tanpa membocorkan stack trace internal. |