---
sidebar_position: 2
title: Setup Lingkungan Lokal (Docker & Database)
---

# Setup Lingkungan Lokal (Docker & Database)

Lingkungan basis data pengembangan (*development*) dijalankan menggunakan **Docker Compose** agar seluruh anggota tim (Backend, Frontend, DBA, dan QA/Tester) memiliki versi **PostgreSQL 15** dan **PgAdmin 4** yang seragam tanpa konflik instalasi di perangkat masing-masing.

## Prasyarat
* **Docker Desktop** sudah terinstal dan berjalan (*running*).
* **Git** dan **Node.js** (v18 atau lebih baru) terinstal di perangkat lokal.

## Langkah Instalasi & Menjalankan Database

### 1. Clone Repositori
bash
git clone [https://github.com/seto-tech/Sistem-Peminjaman-Fasilitas-Kampus.git](https://github.com/seto-tech/Sistem-Peminjaman-Fasilitas-Kampus.git)
cd Sistem-Peminjaman-Fasilitas-Kampus