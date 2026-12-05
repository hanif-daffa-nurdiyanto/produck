# Rencana Implementasi Boilerplate

Status: implementasi sampai versi 0.3.0. Fondasi autentikasi/layout tersedia; library media S3, metadata Prisma, dan picker reusable sudah ditambahkan. Migrasi database serta pengujian integrasi S3 belum dijalankan oleh agent pada run ini. Collection produk/blog dan seeder JSON belum diimplementasikan; layout CMS masih sementara hingga referensi dipetakan.

Sumber kebutuhan: [started-plan.md](./started-plan.md). Referensi desain CMS: [ref/](./ref/).

## 1. Tujuan

Membangun boilerplate website katalog produk dan blog dengan CMS yang dapat digunakan ulang untuk proyek berbeda. Konten awal berasal dari file JSON terpisah, sedangkan tampilan publik dapat disesuaikan melalui design system tanpa mengubah logika fitur.

## 2. Cakupan Halaman Publik

| Halaman | Rute usulan | Kebutuhan |
| --- | --- | --- |
| Landing Page | `/` | Halaman utama yang tersusun dari section modular. |
| About | `/about` | Informasi profil yang dapat disesuaikan per proyek. |
| Contact | `/contact` | Informasi kontak dan tautan komunikasi sesuai kebutuhan proyek. |
| List Product | `/products` | Pencarian, filter, pagination, serta kondisi loading, kosong, dan gagal. |
| Product Detail | `/products/[slug]` | Informasi produk, galeri, dan daftar review. |
| List Blog | `/blog` | Daftar artikel yang sudah dipublikasikan. |
| Blog Detail | `/blog/[slug]` | Artikel rich text, gambar utama, dan metadata artikel. |

Ketentuan:

- Parameter pencarian, filter, dan halaman produk disimpan di URL agar tautan dapat dibagikan dan navigasi kembali mempertahankan kondisi daftar.
- Perubahan pencarian atau filter mengembalikan pagination ke halaman pertama.
- Detail dengan slug yang tidak ditemukan menampilkan halaman tidak ditemukan.
- Produk dan artikel draft tidak dapat diakses melalui daftar maupun URL detail publik.
- Review pada cakupan awal berupa penayangan data review. Form kirim review publik, akun pelanggan, dan moderasi lanjutan membutuhkan keputusan terpisah.
- Checkout, pembayaran, keranjang, dan pengiriman tidak termasuk kebutuhan awal.

## 3. Cakupan CMS

| Halaman | Rute usulan | Kebutuhan |
| --- | --- | --- |
| Login | `/cms/login` | Login admin menggunakan credential server dari `.env`. |
| Landing Page | `/cms/landing-page` | Menu dan halaman placeholder; editor konten dikosongkan dahulu. |
| About | `/cms/about` | Menu dan halaman placeholder; editor konten dikosongkan dahulu. |
| Contact | `/cms/contact` | Menu dan halaman placeholder; editor konten dikosongkan dahulu. |
| Media | `/cms/media` | Daftar, upload, pemilihan, dan pengelolaan media di object storage S3. |
| Product | `/cms/products` | Collection produk: daftar, tambah, edit, hapus, dan status publikasi. |
| Blog | `/cms/blog` | Collection artikel: daftar, tambah, edit, hapus, status publikasi, dan editor rich text. |

Ketentuan UX:

- Layout CMS dipertahankan selama perpindahan halaman agar navigasi bersama tidak reload.
- Form panjang dibagi ke tab yang jelas. Sidebar kanan sticky digunakan untuk aksi atau metadata apabila sesuai referensi dan diperlukan.
- Tampilkan validasi di field terkait serta umpan balik saat penyimpanan berhasil atau gagal.
- Beri konfirmasi sebelum menghapus data.
- Perubahan form yang belum disimpan diberi penanda dan perlindungan saat pengguna meninggalkan editor.
- Pada layar kecil, tab, navigasi, dan panel aksi tetap dapat diakses tanpa menutupi form.
- Placeholder Landing Page, About, dan Contact tidak dianggap sebagai editor konten yang sudah selesai.

## 4. Ketentuan Desain

### CMS

- Desain CMS wajib disamakan persis dengan referensi di `.doc/ref/`, bukan sekadar mengambil inspirasi.
- Kecocokan mencakup layout, posisi elemen, ukuran, spacing, tipografi, warna, border, radius, ikon, gambar, serta state interaksi dan perilaku responsif yang tersedia pada referensi.
- Inventarisasi HTML, CSS, font, dan aset referensi sebelum membuat komponen. Gunakan nilai yang ditemukan sebagai dasar token desain CMS.
- Struktur sidebar, tab, dan panel sticky harus mengikuti referensi ketika tersedia; jangan menggantinya dengan template dashboard pilihan sendiri.
- Lakukan perbandingan visual pada ukuran viewport yang sama saat implementasi. Klaim kesamaan persis hanya setelah halaman yang bersesuaian tersedia dan dibandingkan.
- Catatan hasil pemeriksaan awal: folder referensi saat ini berisi halaman publik Intrio seperti `index.html`, `project.html`, `blog.html`, dan `kontak.html`. Belum ditemukan halaman CMS, dashboard, atau login. Referensi yang ada tetap menjadi sumber visual yang ditunjuk, tetapi kesamaan struktur halaman CMS belum dapat dipastikan. Developer perlu menentukan pemetaan referensi tersebut ke CMS atau melengkapi referensi CMS sebelum layout CMS difinalkan.

### Halaman publik

- Gunakan design system terpusat untuk warna, font, spacing, radius, dan komponen dasar.
- Pisahkan token publik dan CMS agar perubahan identitas website tidak mengubah desain CMS yang harus mengikuti referensi.
- Section halaman dan komponen daftar/detail harus dapat digunakan ulang antarproyek.
- Hindari nilai visual tersebar di modul fitur apabila seharusnya berasal dari token bersama.

## 5. Stack dan Arsitektur

- Next.js App Router, TypeScript, dan Tailwind CSS sesuai versi yang terpasang pada proyek.
- TanStack Query untuk data interaktif di client, cache, background refetch, dan mutation.
- Object storage S3 untuk file media; konfigurasi dan credential hanya di server.
- Akses data menggunakan Prisma sesuai arahan developer, dengan PostgreSQL mengikuti konfigurasi environment yang tersedia. Autentikasi/session menggunakan Better Auth. Library validasi dan editor rich text belum ditentukan.
- Sebelum menulis kode Next.js, baca dokumentasi relevan dari `node_modules/next/dist/docs/` sesuai instruksi `AGENTS.md`.

Struktur usulan mengikuti lokasi `app/` yang sudah ada:

```text
app/
  (public)/                 # Route publik dan layout publik
  (cms)/cms/               # Route login dan halaman CMS
  api/                     # Endpoint server sesuai kebutuhan
modules/
  auth/
  site-pages/
  products/
  reviews/
  blog/
  media/
  cms/                     # Shell, navigasi, dan komposisi CMS
shared/
  ui/
  design-system/
  lib/                     # Integrasi server dan konfigurasi bersama
  providers/
scripts/
  seed/                    # Runner dan validasi seeder
seed-data/
  default/                 # Dataset JSON awal
```

Ketentuan implementasi:

- Route tetap tipis dan merangkai komponen dari modul fitur.
- Setiap modul memiliki components, hooks, services, types, dan schema sesuai kebutuhan, tanpa membuat folder kosong yang belum diperlukan.
- Akses antarmodul melalui interface publik yang jelas.
- Komponen dan utilitas lintas fitur ditempatkan di `shared/`.
- Ikuti konvensi arrow function, file kebab-case, named export di akhir file, dan conditional rendering pada `AGENTS.md`.

## 6. Data dan Penyimpanan

Model awal yang perlu disepakati sebelum membuat schema database:

| Entitas | Field inti usulan |
| --- | --- |
| Product | ID, slug unik, nama, ringkasan, deskripsi, kategori, referensi media, status, timestamp. |
| Review | ID, product ID, nama reviewer, rating, isi, timestamp. |
| Blog | ID, slug unik, judul, ringkasan, konten rich text, cover media, status, tanggal publikasi, timestamp. |
| Media | ID, object key, nama file, tipe MIME, ukuran, alt text, timestamp. |

- Tentukan kebutuhan harga, atribut produk, pilihan filter, kategori, serta skala rating sebelum schema produk dan review difinalkan.
- Simpan referensi media dengan object key/ID yang stabil; jangan menyimpan URL bertanda tangan yang kedaluwarsa sebagai identitas file.
- Cegah penghapusan media yang masih digunakan atau minta pelepasan relasinya terlebih dahulu.
- Validasi konten rich text di server dan render melalui mekanisme yang aman.
- Landing Page, About, dan Contact belum memerlukan schema editor CMS khusus pada tahap awal.

## 7. Pengambilan Data dan Pengalaman Loading

- Tempatkan Query Provider pada layout bersama yang stabil agar cache bertahan selama navigasi client.
- Buat query key per domain yang mencakup parameter pencarian, filter, pagination, dan ID/slug.
- Gunakan skeleton hanya saat data awal belum tersedia.
- Saat membuka ulang data yang masih ada di cache, tampilkan data tersebut langsung dan lakukan refetch di belakang sesuai kebijakan freshness.
- Tentukan `staleTime` dan `gcTime` yang sesuai kebutuhan; pengalaman tanpa loading ulang bergantung pada cache yang masih tersedia, bukan jaminan setelah browser dimuat ulang.
- Pertahankan tampilan daftar saat memuat halaman berikutnya, disertai indikator pemuatan yang jelas.
- Gunakan optimistic update pada mutation yang aman dipulihkan, lengkap dengan snapshot, rollback saat gagal, dan sinkronisasi setelah selesai.
- Upload media tetap menampilkan progres dan baru dianggap berhasil setelah storage mengonfirmasi hasil.
- Setelah perubahan dari CMS, sinkronkan query terkait dan invalidasi cache server jika digunakan agar halaman publik menampilkan data terbaru.

## 8. Autentikasi dan Mode Development

- Credential login utama dibaca dari environment server; nama variabel ditetapkan saat implementasi.
- Credential dan kunci S3 tidak boleh menggunakan prefix `NEXT_PUBLIC_`, masuk ke bundle browser, atau ditulis ke log.
- Validasi login di server, gunakan session cookie yang sesuai, dan proteksi seluruh route serta operasi CMS di server.
- Sediakan logout dan penanganan session kedaluwarsa.
- Pada development, sediakan tombol pintas menuju fitur yang sudah tersedia.
- Tombol menuju fitur yang belum tersedia membuka modal pemberitahuan, bukan mengarah ke halaman rusak.
- Tombol pintas development tidak ditampilkan pada production dan tidak melewati autentikasi CMS.
- Saat implementasi, dokumentasikan nama environment yang diperlukan melalui `.env.example` tanpa nilai rahasia.

## 9. Seeder Berbasis JSON

- Pisahkan runner seeder dari dataset agar proyek baru cukup mengganti file JSON tanpa mengubah logika script.
- Sediakan dataset produk, review, blog, dan metadata media dalam file terpisah di `seed-data/<nama-dataset>/`.
- Dokumentasikan schema dan contoh JSON agar AI dapat menghasilkan dataset dengan format konsisten.
- Runner menerima lokasi dataset, memvalidasi seluruh data dan relasi terlebih dahulu, lalu menulis data sesuai urutan dependensi.
- Gunakan identifier stabil untuk upsert agar menjalankan dataset yang sama tidak membuat duplikasi.
- Pengulangan seed tidak boleh menghapus data di luar dataset secara otomatis.
- Bedakan metadata media dengan file media: tentukan apakah aset diunggah oleh runner atau mengacu ke object key yang sudah tersedia.
- Sediakan perintah siap pakai melalui package script Bun dan dokumentasikan penggunaannya setelah implementasi.
- Sediakan ringkasan berhasil/gagal tanpa mencetak credential atau informasi sensitif.

## 10. Tahapan Implementasi

### Tahap 1 — Keputusan dan fondasi

- [x] Tetapkan PostgreSQL, Prisma, dan Better Auth untuk fondasi database, akses data, dan autentikasi/session.
- [ ] Finalkan editor rich text, validasi, serta konfigurasi integrasi S3.
- [ ] Finalkan field produk, filter, rating review, dan format dataset.
- [ ] Selesaikan pemetaan referensi CMS atau lengkapi halaman referensi CMS yang belum tersedia.
- [x] Baca dokumentasi Next.js lokal yang relevan, lalu susun modul, layout awal publik/CMS, token desain, dan Query Provider. Layout CMS masih sementara hingga referensi lengkap tersedia.
- [x] Dokumentasikan kebutuhan environment tanpa membagikan nilai rahasia.

### Tahap 2 — Akses dan shell CMS

- [x] Implementasikan login, session, proteksi server pada halaman CMS yang tersedia, dan logout. Operasi data collection belum tersedia; verifikasi integrasi menunggu setup database oleh developer.
- [ ] Implementasikan navigasi dan layout CMS sesuai referensi yang sudah dipetakan.
- [x] Sediakan placeholder Landing Page, About, dan Contact tanpa editor konten.
- [x] Tambahkan tombol pintas development dan modal fitur yang belum tersedia.

### Tahap 3 — Media

- [x] Implementasikan integrasi S3, upload, daftar dengan pencarian/pagination, metadata/alt text, preview privat, pemilihan, dan penghapusan media. Verifikasi integrasi menunggu migrasi serta konfigurasi storage oleh developer.
- [x] Terapkan batas 10 MB, deteksi isi JPEG/PNG/WebP/GIF, serta pemeriksaan relasi dan penguncian sebelum penghapusan. Collection berikutnya wajib memakai helper transaksi MediaUsage.
- [x] Sediakan komponen MediaPicker reusable untuk produk dan blog; pemasangan pada form dilakukan saat collection terkait tersedia.

### Tahap 4 — Produk dan review

- [ ] Implementasikan collection produk di CMS beserta validasi dan status publikasi.
- [ ] Implementasikan list publik dengan pencarian, filter, dan pagination berbasis URL.
- [ ] Implementasikan detail produk, galeri, dan daftar review.
- [ ] Hubungkan cache, optimistic update yang sesuai, dan penanganan kegagalan.

### Tahap 5 — Blog

- [ ] Implementasikan collection blog, editor rich text, pemilih cover, dan status publikasi.
- [ ] Implementasikan daftar dan detail artikel publik.
- [ ] Terapkan rendering rich text yang aman dan sinkronisasi data setelah perubahan CMS.

### Tahap 6 — Halaman publik dan seeder

- [ ] Susun Landing Page, About, dan Contact sebagai section modular dengan design system publik.
- [ ] Implementasikan schema dataset, contoh JSON, runner seeder, dan package script.
- [ ] Dokumentasikan cara mengganti desain, konfigurasi, dan dataset untuk proyek baru.

### Tahap 7 — Review dan dokumentasi

- [ ] Review kesamaan visual CMS terhadap referensi yang bersesuaian.
- [ ] Review alur utama serta kondisi loading, kosong, gagal, dan session kedaluwarsa.
- [ ] Catat implementasi sebagai changelog dan perbarui versi di `README.md` sesuai instruksi proyek.
- [ ] Berikan instruksi verifikasi kepada developer; hindari menjalankan build atau testing panjang tanpa kebutuhan.

## 11. Kriteria Selesai

- Semua halaman publik dalam cakupan dapat diakses dengan data yang sesuai status publikasinya.
- CMS terlindungi autentikasi dan collection produk/blog dapat mengelola data yang tersimpan secara persisten.
- Media terhubung ke S3 dan dapat dipilih pada form produk/blog.
- Desain CMS sudah dibandingkan dengan referensi pada viewport yang sama. Ketiadaan referensi halaman CMS tetap dicatat sebagai penghambat klaim kesamaan persis sampai diselesaikan.
- Sidebar/layout bersama tidak reload saat navigasi client; cache yang masih tersedia langsung ditampilkan dengan background refetch sesuai kebijakan.
- Mutation optimistis yang diterapkan dapat dipulihkan saat gagal.
- Halaman CMS Landing Page, About, dan Contact tetap berupa placeholder sesuai cakupan awal.
- Seeder dapat menjalankan dataset JSON yang berbeda tanpa mengubah runner dan tanpa duplikasi saat dataset yang sama dijalankan ulang.
- Desain publik dapat disesuaikan melalui token dan komponen bersama.
- README memuat setup, environment, seeder, versi, dan changelog setelah implementasi selesai.
