# Produck

Versi **0.2.0** — fondasi boilerplate katalog produk dan blog dengan CMS.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS, TanStack Query, Prisma 7, PostgreSQL, dan Better Auth. Prisma dipertahankan pada major 7 agar sesuai dengan adapter Better Auth yang digunakan.

## Menjalankan proyek

Gunakan Bun sesuai `packageManager` pada `package.json`.

1. Jalankan `bun install`.
2. Jika belum memiliki `.env`, salin `.env.example` ke `.env` dan isi konfigurasi. Pertahankan konfigurasi lokal yang sudah ada.
3. Isi `DATABASE_URL` dengan koneksi PostgreSQL dan `BETTER_AUTH_URL` dengan origin aplikasi, misalnya `http://localhost:3000`.
4. Isi `BETTER_AUTH_SECRET` dengan secret acak minimal 32 karakter, serta `ADMIN_EMAIL`, `ADMIN_NAME`, dan `ADMIN_PASSWORD` (8–128 karakter).
5. Jalankan `bun run db:generate` untuk menghasilkan Prisma Client.
6. Pada database proyek yang masih baru, jalankan `bun run db:deploy` untuk menerapkan migrasi yang tersedia. Untuk database yang sudah memiliki tabel, tinjau schema dan riwayat migrasi terlebih dahulu.
7. Jalankan `bun run seed:admin` untuk menyinkronkan akun admin dari `.env`.
8. Jalankan `bun dev`, lalu buka `/` atau `/cms/login`.

`db:deploy` dan `seed:admin` mengubah database. Keduanya belum dijalankan dalam implementasi fondasi ini. Generate client dan migrasi SQL lokal tidak menerapkan perubahan ke database.

## Script

| Perintah | Kegunaan |
| --- | --- |
| `bun dev` | Server development. |
| `bun run db:generate` | Generate ulang client setelah perubahan schema atau instalasi baru. |
| `bun run db:validate` | Validasi schema Prisma. |
| `bun run db:migrate --name <nama>` | Membuat dan menerapkan migrasi saat pengembangan. |
| `bun run db:deploy` | Menerapkan migrasi yang sudah tersedia. |
| `bun run seed:admin` | Upsert admin dari environment. |
| `bun run lint` | Pemeriksaan ESLint. |
| `bun run build` | Build production, dijalankan developer saat diperlukan. |

## Struktur

Route tipis berada di `app/(public)` dan `app/(cms)`. Logika serta komposisi halaman berada di `modules/auth`, `modules/cms`, `modules/site-pages`, dan `modules/development`. UI, provider, dan integrasi bersama berada di `shared/`. Prisma Client di `generated/prisma` diabaikan Git dan harus dihasilkan ulang setelah instalasi.

## Autentikasi

Better Auth menangani login email/password, cookie session, logout, dan rate limit berbasis database. Pendaftaran publik dinonaktifkan. Akses CMS memeriksa session di server serta mencocokkan email dengan `ADMIN_EMAIL`; pengecekan dilakukan di halaman terlindungi, tidak hanya di layout. Operasi data CMS berikutnya wajib melakukan pemeriksaan yang sama.

Credential `.env` disinkronkan ke database oleh `seed:admin`, bukan dibaca browser. Password disimpan sebagai hash Better Auth. Setelah mengganti `ADMIN_PASSWORD`, jalankan kembali script; session admin akan dihapus jika password berubah. Menjalankan ulang dengan password yang sama mempertahankan session. Pergantian `ADMIN_EMAIL` membuat atau menyinkronkan admin baru; akun lama tidak dihapus otomatis dan tidak lagi lolos pemeriksaan akses CMS.

Session memiliki masa berlaku delapan jam dan diperbarui setelah satu jam sesuai aktivitas. Login menggunakan cookie tanpa remember-me. Cache TanStack Query dibersihkan setelah login/logout berhasil.

## Desain dan status fitur

- Token publik: `shared/design-system/public.css`.
- Token CMS: `shared/design-system/cms.css`, menggunakan warna dan font Google Sans dari referensi lokal. Font disalin ke `public/fonts` agar runtime tidak bergantung pada folder referensi yang diabaikan Git.
- Layout dan navigasi CMS saat ini adalah kerangka sementara. Referensi yang tersedia berisi website publik Intrio; kesamaan persis halaman CMS belum dapat diverifikasi sampai pemetaan atau referensi CMS lengkap tersedia.
- `/` memiliki landing awal; `/about` dan `/contact` masih placeholder publik.
- `/cms/landing-page`, `/cms/about`, dan `/cms/contact` merupakan placeholder terlindungi tanpa editor, sesuai rencana.
- Produk, review, blog, editor rich text, media S3, serta seeder JSON belum diimplementasikan.
- Pintasan development mengarahkan ke halaman yang tersedia dan membuka modal untuk fitur yang belum tersedia. Pintasan tidak ditampilkan pada production.
- Query Provider mempertahankan cache client selama navigasi: `staleTime` satu menit dan `gcTime` tiga puluh menit. Belum ada query domain maupun optimistic mutation pada tahap ini.

## Verifikasi developer

Pemeriksaan fondasi yang sudah lolos: ESLint, TypeScript (`next typegen` lalu `tsc --noEmit`), validasi schema Prisma, dan generate Prisma Client. Belum dilakukan build, verifikasi browser, atau pengujian login dengan database aktif.

Setelah setup database, coba login salah/benar, akses langsung halaman CMS tanpa session, pindah antar-placeholder CMS, dan logout. Cek bahwa pendaftaran publik ditolak, placeholder tetap kosong, serta tombol fitur yang belum tersedia membuka modal. Build dan pengujian integrasi database diserahkan kepada developer sesuai instruksi proyek.

## Changelog

### 0.2.0 — 5 Desember 2026

- Membentuk struktur modul, layout publik/CMS, design token terpisah, dan Query Provider persisten.
- Menambahkan Prisma 7 dengan adapter PostgreSQL, schema autentikasi, dan migrasi SQL awal.
- Mengintegrasikan Better Auth, form login/logout, session admin, penutupan signup publik, dan rate limit database.
- Menambahkan script sinkronisasi admin berbasis `.env` dan template environment tanpa secret.
- Menambahkan placeholder publik/CMS, skeleton, dan pintasan development dengan modal fitur mendatang.

## Referensi implementasi

[TanStack Query — Advanced SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr), [Better Auth — Next.js](https://www.better-auth.com/docs/integrations/next), dan [Better Auth — Prisma](https://www.better-auth.com/docs/adapters/prisma). Dokumentasi Next.js yang dipakai berasal dari `node_modules/next/dist/docs/` sesuai versi terpasang.
