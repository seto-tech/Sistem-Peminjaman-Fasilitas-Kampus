---
sidebar_position: 1
title: Arsitektur & Struktur Repositori
---

# Arsitektur & Struktur Repositori

Proyek *Sistem Peminjaman Fasilitas Kampus* dikelola menggunakan pendekatan *Monorepo* pada satu repositori GitHub utama agar seluruh kode sumber, skema basis data, dan dokumentasi teknis terpusat serta mudah disinkronkan antar-divisi.

## Informasi Repositori
* *URL Repositori:* https://github.com/seto-tech/Sistem-Peminjaman-Fasilitas-Kampus
* *Branch Utama:* main (terhubung langsung dengan auto-deploy Vercel)
* *Website Dokumentasi:* https://sistem-peminjaman-fasilitas-kampus.vercel.app

## Struktur Direktori Monorepo

```text
Sistem-Peminjaman-Fasilitas-Kampus/
├── backend/                # Layanan REST API (Node.js / Express)
├── database/               # Skema SQL & data awal (fasilitas_kampus.sql)
├── docs-site/              # Website dokumentasi teknis (Docusaurus)
│   └── docs/
│       ├── backend/        # Dokumentasi API & Endpoint
│       ├── database/       # Dokumentasi ERD & Skema Database (DBA)
│       ├── devops/         # Dokumentasi Infrastruktur, Docker & Deployment
│       └── frontend/       # Dokumentasi Antarmuka Pengguna (UI/UX)
├── .env.example            # Template variabel lingkungan (environment variables)
├── .gitignore              # Daftar file/folder yang dikecualikan dari Git
├── docker-compose.yml      # Orkestrasi container PostgreSQL 15 & PgAdmin 4
└── README.md               # Ringkasan umum proyek