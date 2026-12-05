# Produck

Versi **0.3.0** — boilerplate katalog produk dan blog dengan CMS serta library media S3.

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

`db:deploy` dan `seed:admin` mengubah database. Keduanya tidak dijalankan oleh agent pada run implementasi media ini. Generate client dan migrasi SQL lokal tidak menerapkan perubahan ke database. Untuk memperbarui instalasi versi 0.2.0, jalankan `bun install`, `bun run db:generate`, lalu `bun run db:deploy` sebelum membuka halaman media.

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

Route tipis berada di `app/(public)` dan `app/(cms)`. Logika serta komposisi halaman berada di `modules/auth`, `modules/cms`, `modules/site-pages`, `modules/media`, dan `modules/development`. UI, provider, dan integrasi bersama berada di `shared/`. Prisma Client di `generated/prisma` diabaikan Git dan harus dihasilkan ulang setelah instalasi.

## Autentikasi

Better Auth menangani login email/password, cookie session, logout, dan rate limit berbasis database. Pendaftaran publik dinonaktifkan. Akses CMS memeriksa session di server serta mencocokkan email dengan `ADMIN_EMAIL`; pengecekan dilakukan di halaman terlindungi, tidak hanya di layout. Operasi data CMS berikutnya wajib melakukan pemeriksaan yang sama.

Credential `.env` disinkronkan ke database oleh `seed:admin`, bukan dibaca browser. Password disimpan sebagai hash Better Auth. Setelah mengganti `ADMIN_PASSWORD`, jalankan kembali script; session admin akan dihapus jika password berubah. Menjalankan ulang dengan password yang sama mempertahankan session. Pergantian `ADMIN_EMAIL` membuat atau menyinkronkan admin baru; akun lama tidak dihapus otomatis dan tidak lagi lolos pemeriksaan akses CMS.

Session memiliki masa berlaku delapan jam dan diperbarui setelah satu jam sesuai aktivitas. Login menggunakan cookie tanpa remember-me. Cache TanStack Query dibersihkan setelah login/logout berhasil.

## Media S3

Halaman `/cms/media` menyediakan pencarian nama file, pagination, upload satu gambar, preview, perubahan alt text, dan hapus dengan konfirmasi. Format awal: JPEG, PNG, WebP, dan GIF, maksimal 10 MB. Server membatasi ukuran request dan memeriksa signature file menggunakan `file-type`; MIME dari browser tidak dijadikan sumber kebenaran.

Isi `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, dan `S3_SECRET_ACCESS_KEY`. `S3_ENDPOINT` dapat dikosongkan untuk AWS atau diisi endpoint penyimpanan S3-compatible. `S3_FORCE_PATH_STYLE` default `true`; gunakan `false` jika provider mengharuskan virtual-host addressing. Credential server perlu akses PutObject, GetObject, dan DeleteObject pada prefix `media/` di bucket tersebut. Tidak diperlukan akses list bucket atau konfigurasi CORS browser karena seluruh akses S3 melalui server.

Metadata di Prisma menyimpan object key stabil, nama asli file, MIME hasil deteksi, ukuran, alt text, dan status. Progress menunjukkan pengiriman ke aplikasi; gambar baru dianggap tersimpan setelah S3 dan metadata berhasil diperbarui. Metadata `UPLOADING` yang tersisa akibat kegagalan dapat dihapus dari library setelah 15 menit. Penghapusan yang gagal mempertahankan status `DELETING` agar dapat dicoba ulang. Jika proses terputus setelah penyimpanan S3 namun sebelum status `READY`, file belum dapat dipilih; bersihkan baris tersebut melalui library dan upload ulang bila diperlukan.

Endpoint `/api/media`, `/api/media/[id]`, dan `/api/media/[id]/content` memeriksa session admin; preview masih bersifat privat. Mutation memerlukan header `X-CMS-Request: 1` dan memeriksa origin jika tersedia. Data respons tidak memuat credential atau URL bertanda tangan. Halaman publik produk/blog nantinya memerlukan alur baca tersendiri yang memverifikasi status publikasi.

`MediaPicker` diekspor dari `@/modules/media/client`. Props: `onSelect(media)`, `label?`, dan `disabled?`; hanya media `READY` yang bisa dipilih. Picker siap digunakan, tetapi belum dipasang ke form produk/blog karena collection tersebut belum diimplementasikan.

Untuk integrasi collection berikutnya, gunakan `replaceMediaUsages(transaction, "product" | "blog", ownerId, mediaIds)` dari `@/modules/media/server` di dalam transaksi penyimpanan owner. Sertakan seluruh ID media yang digunakan owner; kirim array kosong saat menghapus owner. Helper memeriksa admin, mengunci baris media, memeriksa status `READY`, lalu mengganti relasi pemakaian. Penghapusan media menolak pemakaian yang masih tercatat; foreign key menggunakan `RESTRICT`. Jangan menulis relasi pemakaian secara langsung karena perubahan relasi harus mengikuti protokol penguncian tersebut.

## Desain dan status fitur

- Token publik: `shared/design-system/public.css`.
- Token CMS: `shared/design-system/cms.css`, menggunakan warna dan font Google Sans dari referensi lokal. Font disalin ke `public/fonts` agar runtime tidak bergantung pada folder referensi yang diabaikan Git.
- Layout dan navigasi CMS saat ini adalah kerangka sementara. Referensi yang tersedia berisi website publik Intrio; kesamaan persis halaman CMS belum dapat diverifikasi sampai pemetaan atau referensi CMS lengkap tersedia.
- `/` memiliki landing awal; `/about` dan `/contact` masih placeholder publik.
- `/cms/landing-page`, `/cms/about`, dan `/cms/contact` merupakan placeholder terlindungi tanpa editor, sesuai rencana.
- `/cms/media` menyediakan library gambar S3 dan picker reusable untuk integrasi collection berikutnya.
- Produk, review, blog, editor rich text, serta seeder JSON belum diimplementasikan.
- Pintasan development mengarahkan ke halaman yang tersedia dan membuka modal untuk fitur yang belum tersedia. Pintasan tidak ditampilkan pada production.
- Query Provider mempertahankan cache client selama navigasi: `staleTime` satu menit dan `gcTime` tiga puluh menit. Query media mempertahankan data daftar saat berpindah halaman. Perubahan alt text memakai optimistic update dengan rollback field terkait; upload dan hapus menunggu konfirmasi server, lalu menyinkronkan daftar dan picker.

## Verifikasi developer

Pemeriksaan statis yang sudah lolos: ESLint, TypeScript (`next typegen` lalu `tsc --noEmit`), validasi schema Prisma, dan generate Prisma Client. Belum dilakukan build, verifikasi browser, atau pengujian integrasi database/S3 oleh agent pada run ini.

Setelah setup database, coba login salah/benar, akses langsung halaman CMS tanpa session, pindah antar-placeholder CMS, dan logout. Cek bahwa pendaftaran publik ditolak, placeholder tetap kosong, serta tombol fitur yang belum tersedia membuka modal. Build dan pengujian integrasi database diserahkan kepada developer sesuai instruksi proyek.

Untuk media, terapkan migrasi lalu cek upload gambar, penolakan file yang tidak didukung/lebih dari 10 MB, pencarian, pagination, alt text, serta hapus berhasil/gagal. Pastikan endpoint media menolak akses tanpa session. Verifikasi picker dan perlindungan pemakaian bersama form produk/blog setelah collection tersebut tersedia.

## Changelog

### 0.3.0 — 5 Desember 2026

- Menambahkan library media S3 dengan pencarian, pagination, progress upload, preview privat, alt text, dan konfirmasi penghapusan.
- Menambahkan model Prisma Media/MediaUsage, status upload/penghapusan, foreign key proteksi pemakaian, dan migrasi SQL lokal.
- Menambahkan pemeriksaan admin di API dan service, perlindungan mutation berdasarkan header/origin, batas ukuran request, serta deteksi tipe file dari isi.
- Menambahkan query/mutation media dengan cache dan optimistic update alt text yang dapat dipulihkan.
- Menyediakan MediaPicker dan helper transaksi pemakaian media untuk collection produk/blog berikutnya.

### 0.2.0 — 5 Desember 2026

- Membentuk struktur modul, layout publik/CMS, design token terpisah, dan Query Provider persisten.
- Menambahkan Prisma 7 dengan adapter PostgreSQL, schema autentikasi, dan migrasi SQL awal.
- Mengintegrasikan Better Auth, form login/logout, session admin, penutupan signup publik, dan rate limit database.
- Menambahkan script sinkronisasi admin berbasis `.env` dan template environment tanpa secret.
- Menambahkan placeholder publik/CMS, skeleton, dan pintasan development dengan modal fitur mendatang.

## Referensi implementasi

[TanStack Query — Advanced SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr), [Better Auth — Next.js](https://www.better-auth.com/docs/integrations/next), dan [Better Auth — Prisma](https://www.better-auth.com/docs/adapters/prisma). Dokumentasi Next.js yang dipakai berasal dari `node_modules/next/dist/docs/` sesuai versi terpasang.

Integrasi media mengikuti [AWS SDK S3 v3](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/javascript_s3_code_examples.html), [file-type](https://github.com/sindresorhus/file-type), dan [TanStack Query — Optimistic Updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates).
