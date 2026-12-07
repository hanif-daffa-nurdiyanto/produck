# Produck

Versi **0.16.1** — katalog produk, blog rich text, CMS sesuai referensi baru, dan library media lokal/S3.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS, TanStack Query, Prisma 7, PostgreSQL, Better Auth, dan Tiptap 3 untuk rich text. Prisma dipertahankan pada major 7 agar sesuai dengan adapter Better Auth yang digunakan.

## Menjalankan proyek

Gunakan Bun sesuai `packageManager` pada `package.json`.

1. Jalankan `bun install`.
2. Jika belum memiliki `.env`, salin `.env.example` ke `.env` dan isi konfigurasi. Pertahankan konfigurasi lokal yang sudah ada.
3. Isi `DATABASE_URL` dengan koneksi PostgreSQL dan `BETTER_AUTH_URL` dengan origin aplikasi, termasuk port yang benar. Misalnya `http://localhost:3000`; jika dev server berjalan di `3001`, gunakan `http://localhost:3001` agar login tidak ditolak dengan `INVALID_ORIGIN`.
4. Isi `BETTER_AUTH_SECRET` dengan secret acak minimal 32 karakter, serta `ADMIN_EMAIL`, `ADMIN_NAME`, dan `ADMIN_PASSWORD` (8–128 karakter).
5. Jalankan `bun run db:generate` untuk menghasilkan Prisma Client.
6. Pada database proyek yang masih baru, jalankan `bun run db:deploy` untuk menerapkan migrasi yang tersedia. Untuk database yang sudah memiliki tabel, tinjau schema dan riwayat migrasi terlebih dahulu.
7. Jalankan `bun run seed:admin` untuk menyinkronkan akun admin dari `.env`.
8. Jalankan `bun dev`, lalu buka `/` atau `/cms/login`.

`db:deploy` dan `seed:admin` mengubah database. Generate client saja tidak menerapkan perubahan ke database. Untuk memperbarui instalasi versi sebelumnya, jalankan `bun install`, `bun run db:generate`, lalu `bun run db:deploy`. Sembilan migrasi, termasuk rich text produk, Tentang, role pengguna, author artikel, dan pengaturan situs, sudah diterapkan pada database lokal sampai versi 0.16.0; instalasi lain tetap perlu menjalankan migrasinya sendiri.

Untuk database baru yang sudah tersedia dan environment lengkap, langkah generate, migrasi, dan sinkronisasi admin dapat dijalankan sekaligus melalui `bun run db:setup`. Login memerlukan tabel autentikasi termasuk `rate-limit`; generate Prisma Client saja tidak membuat tabel database. Pada perbaikan versi 0.4.1, tiga migrasi lokal sudah diterapkan, admin disinkronkan, dan login/session/logout diverifikasi melalui endpoint server aktif. Instalasi lain tetap harus menjalankan setup masing-masing.

## Script

| Perintah | Kegunaan |
| --- | --- |
| `bun dev` | Server development. |
| `bun run db:generate` | Generate ulang client setelah perubahan schema atau instalasi baru. |
| `bun run db:validate` | Validasi schema Prisma. |
| `bun run db:migrate --name <nama>` | Membuat dan menerapkan migrasi saat pengembangan. |
| `bun run db:deploy` | Menerapkan migrasi yang sudah tersedia. |
| `bun run db:setup` | Generate client, terapkan migrasi, lalu sinkronkan admin dari environment. |
| `bun run seed:admin` | Upsert admin dari environment. |
| `bun run seed:content` | Tambahkan dataset contoh: 5 produk, 5 artikel, 5 review demo, dan 5 foto Pexels ke driver storage aktif. |
| `bun run seed:about` | Isi satu halaman Tentang rich text Published; dapat menerima direktori dataset dan `--check`, tanpa menimpa konten CMS. |
| `bun run seed:contact` | Isi pengaturan kontak contoh dan 5 pesan demo, tanpa Pexels/S3; boleh menambahkan direktori dataset dan `--check`. |
| `bun run seed:content --check` | Validasi JSON dan referensi tanpa menulis database atau mengakses Pexels/S3. |
| `bun run lint` | Pemeriksaan ESLint. |
| `bun run build` | Build production, dijalankan developer saat diperlukan. |

## Struktur

Route tipis berada di `app/(public)` dan `app/(cms)`. Logika serta komposisi halaman berada di `modules/auth`, `modules/cms`, `modules/site-pages`, `modules/media`, `modules/products`, `modules/blog`, `modules/contact`, `modules/about`, `modules/users`, `modules/settings`, dan `modules/development`. UI, provider, rich text, hook perubahan belum tersimpan, dan integrasi bersama berada di `shared/`. Prisma Client di `generated/prisma` diabaikan Git dan harus dihasilkan ulang setelah instalasi. Singleton database mengganti instance ketika constructor hasil generate berubah saat HMR, agar model baru tersedia tanpa mempertahankan client lama.

## Autentikasi

Better Auth menangani login email/password, cookie session, logout, dan rate limit berbasis database. Pendaftaran publik dinonaktifkan. Akses CMS memeriksa session, role, dan status aktif pengguna di server pada setiap operasi data, bukan hanya layout. Admin dapat mengelola pengguna/pengaturan dan konten; Editor hanya mengelola konten, media, serta inbox. Pendaftaran publik tetap dinonaktifkan.

Credential `.env` disinkronkan ke database oleh `seed:admin`, bukan dibaca browser. Password disimpan sebagai hash Better Auth. Setelah mengganti `ADMIN_PASSWORD`, jalankan kembali script; session admin akan dihapus jika password berubah. Menjalankan ulang dengan password yang sama mempertahankan session. Seeder memastikan akun `ADMIN_EMAIL` berperan Admin dan aktif. Akun lama lain tetap tersedia; saat transisi ke role, akun lama non-admin dinonaktifkan sampai diaktifkan Admin. Selanjutnya akses mengikuti role/status yang dikelola di CMS, bukan allowlist email tunggal. Admin utama serta akun sendiri dilindungi dari perubahan akses melalui menu pengguna. Mengganti email bootstrap tidak otomatis menghapus atau menurunkan role Admin lain yang sudah ada.

Session memiliki masa berlaku delapan jam dan diperbarui setelah satu jam sesuai aktivitas. Login menggunakan cookie tanpa remember-me. Cache TanStack Query dibersihkan setelah login/logout berhasil.

Login/logout melakukan navigasi dokumen penuh setelah autentikasi berhasil agar draft lokal yang dipertahankan React Activity tidak tertinggal lintas session. Navigasi antarhalaman CMS tetap memakai navigasi client dan layout bersama.

## Media lokal dan S3

Halaman `/cms/media` menyediakan pencarian nama file, pagination, upload satu gambar, preview, perubahan alt text, dan hapus dengan konfirmasi. Format awal: JPEG, PNG, WebP, dan GIF, maksimal 10 MB. Server membatasi ukuran request dan memeriksa signature file menggunakan `file-type`; MIME dari browser tidak dijadikan sumber kebenaran.

Driver dipilih melalui `CMS_STORAGE_DRIVER=local` atau `s3` (tidak membedakan huruf besar/kecil). Jika tidak diisi, default tetap `s3` untuk kompatibilitas instalasi lama. `.env.example` dan konfigurasi development lokal saat ini menggunakan:

```env
CMS_STORAGE_DRIVER="local"
CMS_STORAGE_LOCAL_PATH=".storage/media"
```

Folder lokal dibuat otomatis, berada di luar `public`, dan diabaikan Git. Path relatif dihitung dari direktori kerja aplikasi/seeder. Upload, preview, cover publik, galeri, dan penghapusan tetap melewati API yang sama dengan pemeriksaan akses/status/pemakaian. File ditulis melalui file sementara lalu rename; key yang mencoba keluar dari folder storage ditolak. Driver lokal tidak memerlukan credential S3. Restart `bun dev` setelah mengganti driver/path agar instance storage memakai konfigurasi baru.

Untuk kembali ke S3, set `CMS_STORAGE_DRIVER=s3` lalu restart server. Pergantian driver tidak otomatis memindahkan file: salin file beserta struktur object key dari `.storage/media/` ke bucket untuk mempertahankan ID/relasi media. Seeder dapat mengambil ulang foto dataset yang tidak ditemukan pada driver aktif, tetapi upload lain harus dipindahkan sendiri. Pada deployment container, folder lokal harus memakai persistent volume jika ingin file bertahan saat redeploy; driver ini terutama disiapkan untuk development sementara.

Untuk driver S3, isi `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, dan `S3_SECRET_ACCESS_KEY`. `S3_ENDPOINT` dapat dikosongkan untuk AWS atau diisi endpoint penyimpanan S3-compatible. `S3_FORCE_PATH_STYLE` default `true`; gunakan `false` jika provider mengharuskan virtual-host addressing. Credential server perlu akses PutObject, GetObject (termasuk HeadObject untuk pengecekan seed), dan DeleteObject pada prefix `media/` serta `seed/` di bucket tersebut. Tidak diperlukan akses list bucket atau konfigurasi CORS browser karena seluruh akses S3 melalui server.

Metadata di Prisma menyimpan object key stabil, nama asli file, MIME hasil deteksi, ukuran, alt text, dan status. Progress menunjukkan pengiriman ke aplikasi; gambar baru dianggap tersimpan setelah driver storage aktif dan metadata berhasil diperbarui. Metadata `UPLOADING` yang tersisa akibat kegagalan dapat dihapus dari library setelah 15 menit. Penghapusan yang gagal mempertahankan status `DELETING` agar dapat dicoba ulang. Jika proses terputus setelah penyimpanan file namun sebelum status `READY`, file belum dapat dipilih; bersihkan baris tersebut melalui library dan upload ulang bila diperlukan.

Endpoint `/api/media`, `/api/media/[id]`, dan `/api/media/[id]/content` memeriksa session admin; preview library bersifat privat. Mutation memerlukan header `X-CMS-Request: 1` dan memeriksa origin jika tersedia. Data respons tidak memuat credential atau URL bertanda tangan. Gambar produk publik menggunakan `/api/products/[slug]/images/[id]`; cover artikel menggunakan `/api/blog/[slug]/images/[id]`. Keduanya memeriksa relasi media, status owner `PUBLISHED`, dan media `READY` pada setiap request. Respons gambar tidak disimpan di cache HTTP.

`MediaPicker` diekspor dari `@/modules/media/client`. Props: `onSelect(media)`, `label?`, dan `disabled?`; hanya media `READY` yang bisa dipilih. Picker digunakan pada galeri produk dan cover blog. Dialog ditutup saat halaman disembunyikan oleh Activity.

Untuk integrasi collection berikutnya, gunakan `replaceMediaUsages(transaction, "product" | "blog", ownerId, mediaIds)` dari `@/modules/media/server` di dalam transaksi penyimpanan owner. Sertakan seluruh ID media yang digunakan owner; kirim array kosong saat menghapus owner. Helper memeriksa admin, mengunci baris media, memeriksa status `READY`, lalu mengganti relasi pemakaian. Penghapusan media menolak pemakaian yang masih tercatat; foreign key menggunakan `RESTRICT`. Jangan menulis relasi pemakaian secara langsung karena perubahan relasi harus mengikuti protokol penguncian tersebut.

## Produk dan review

- `/cms/products`: daftar produk, pencarian, filter status, pagination, tambah, edit, publikasi/draft, dan hapus dengan konfirmasi.
- `/cms/products/new` serta `/cms/products/[id]`: editor bertab Konten/Galeri, sidebar kategori sticky di desktop, dan aksi Save as Draft/Publish di header.
- Field awal: nama, slug unik, ringkasan, deskripsi JSON rich text, kategori, status `DRAFT`/`PUBLISHED`, dan maksimal 12 gambar berurutan. Gambar pertama menjadi cover. Nama, slug, dan kategori wajib diisi. Rich text produk memakai editor dan validasi yang sama dengan artikel. Harga, atribut tambahan, serta transaksi checkout belum diimplementasikan.
- `/products`: katalog hasil render server dengan TanStack Query, pencarian nama/ringkasan, kategori, dan pagination. Parameter `search`, `category`, dan `page` disimpan di URL; submit filter mengembalikan halaman ke 1. Navigasi berikutnya mempertahankan layout dan cache.
- `/products/[slug]`: galeri, deskripsi, review, rating rata-rata, serta pagination review melalui `reviewPage`. Produk draft maupun slug yang tidak ditemukan menampilkan halaman tidak ditemukan. Kategori dan API katalog hanya mengambil produk published.
- Review dibaca dari tabel `Review`, sepuluh per halaman, dengan rating 1–5 yang dibatasi CHECK constraint di migrasi SQL. Belum ada API/form kirim review atau editor review; dataset contoh menyediakan satu review berlabel demo per produk melalui `seed:content`.

Penyimpanan produk dan penggantian MediaUsage/ProductImage berada dalam satu transaksi. Hapus produk melepas pemakaian gambar dan menghapus review terkait, tetapi tidak menghapus file S3. Nomor versi mencegah editor atau aksi publikasi yang memakai data lama menimpa perubahan lain; konflik ditolak dengan status 409. Slug duplikat dan validasi input ditampilkan di field terkait. Body mutation produk dibatasi 512 KB untuk dokumen rich text.

Editor menandai perubahan yang belum disimpan dan meminta konfirmasi untuk klik tautan keluar; penutupan/reload dokumen memakai peringatan browser. Navigasi back/forward mengikuti state preservation Next.js dan belum diuji langsung di browser. Form tambah direset setelah berhasil dibuat agar tidak membuka ulang produk lama saat kembali ke halaman tambah.

Perubahan status di daftar CMS memakai optimistic update dengan rollback; data publik menunggu konfirmasi server. Mutation menginvalidasi query produk, dan perubahan galeri/hapus produk juga menginvalidasi query media. `revalidatePath` menandai katalog/detail publik untuk pemuatan ulang pada kunjungan berikutnya. Cache di browser pengunjung lain diperbarui sesuai refetch TanStack Query; perubahan tidak dikirim melalui push lintas browser.

## Blog dan rich text

- `/cms/blog`, `/cms/blog/new`, dan `/cms/blog/[id]`: collection artikel dengan pencarian, filter status, pagination, editor bertab Konten/SEO, sidebar cover sticky, aksi draft/publish di header, serta hapus dengan konfirmasi.
- Field: judul, slug unik, ringkasan, isi JSON rich text, cover opsional, meta title, meta description, status draft/published, tanggal publikasi pertama, dan versi. Tanggal publikasi ditetapkan saat publish pertama dan dipertahankan pada edit serta siklus draft/publish berikutnya; belum ada publikasi terjadwal.
- `/blog`: artikel published dengan pencarian judul/ringkasan dan pagination berbasis URL. `/blog/[slug]`: detail artikel, tanggal, cover, serta konten rich text. Slug yang tidak ditemukan atau draft menampilkan halaman tidak ditemukan.
- Isi lengkap hanya diambil untuk editor/detail; respons daftar berisi metadata dan ringkasan agar tidak memuat semua dokumen JSON.
- Cover dan MediaUsage diperbarui dalam transaksi penyimpanan artikel. Hapus artikel melepaskan pemakaian cover tanpa menghapus file media. Versi mencegah penyimpanan/hapus dari data lama, dan slug duplikat ditolak.
- Mutation memerlukan admin, header/origin yang sesuai, serta body JSON maksimal 512 KB. Setelah berhasil, query blog/media diinvalidasi dan path publik ditandai untuk revalidasi. Editor blog menunggu hasil server sebelum menandai penyimpanan berhasil.

Editor Tiptap 3 memakai `immediatelyRender: false` sesuai integrasi Next.js. Format yang didukung: paragraf, H2/H3, tebal/miring/garis bawah/coret, daftar bernomor/bullet, kutipan, blok kode, pemisah, line break, inline code, dan tautan. Toolbar menyediakan format utama, tautan, undo, serta redo; format tambahan dapat berasal dari shortcut Tiptap. Gambar inline, tabel, embed, dan HTML bebas belum didukung; gambar artikel memakai cover terpisah.

`shared/rich-text/validation.ts` memvalidasi struktur dan menormalisasi JSON di server: maksimal 80.000 karakter teks, 2.000 node, dan 20 tingkat kedalaman. Node/mark yang tidak didukung ditolak, atribut yang tidak digunakan tidak diteruskan. Tautan dibatasi ke http, https, mailto, tel, dan path internal yang valid. Konten publik dirender melalui elemen React dengan teks yang di-escape, tanpa `dangerouslySetInnerHTML`.

Editor artikel memakai tab Konten dan SEO, dengan cover pada sidebar kanan. Header menyediakan Save as Draft hanya saat ada perubahan serta Publish. Artikel draft yang tidak berubah tetap dapat dipublikasikan; Publish dinonaktifkan bila artikel sudah published dan tidak berubah. Save as Draft menyimpan artikel dalam status draft, termasuk bila sebelumnya published. Judul/subjudul redundan dan indikator perubahan tidak ditampilkan; pesan hasil aksi tetap tersedia.

Meta title dan meta description disimpan di database, divalidasi maksimal 160/320 karakter, dan digunakan oleh generateMetadata pada artikel publik, termasuk Open Graph. Jika kosong, metadata memakai judul/ringkasan artikel.

Editor menggunakan perlindungan perubahan belum tersimpan yang sama dengan produk. Setelah simpan, editor dimuat ulang dari JSON hasil server; form tambah direset setelah sukses agar tidak mengedit artikel sebelumnya saat dikunjungi kembali.

## Desain dan status fitur

- Token publik: `shared/design-system/public.css`.
- Token CMS: `shared/design-system/cms.css`, mengikuti blok `.cms-shell` dari `.doc/ref/src/app/globals.css`. Font Google Sans normal/italic disalin dari referensi baru ke `public/fonts` agar runtime tidak bergantung pada folder referensi yang diabaikan Git.
- Referensi CMS sudah diperbarui menjadi source project Intrio. Sidebar 256 px, layout responsif, header sticky, login card, list collection, input 36 px, tombol, kartu membulat, warna, dan ikon Lucide mengikuti `src/components/cms/dashboard.tsx`, `login-form.tsx`, serta primitive UI referensi. Identitas Produck dan menu Produk/Artikel/Media mengikuti domain aplikasi ini.
- Navigasi desktop mengelompokkan Pages dan Collections dengan penghitung data; mobile memakai navigasi horizontal dan footer aksi di bawah konten. Penghitung memakai endpoint `/api/cms/summary` yang terlindungi, cache TanStack Query, dan invalidasi setelah mutation terkait.
- Daftar produk/artikel memakai baris konten dengan aksi ikon di sisi kanan. Editor tetap memiliki tab dan panel publikasi, dengan aksi Simpan/Lihat Detail pada header sticky. Editor Home tetap placeholder; Tentang memiliki satu field rich text dengan draft/publish, sedangkan Kontak memiliki pengaturan dan inbox tersendiri.
- Kesamaan visual per viewport belum dikonfirmasi melalui screenshot karena browser automation tidak tersedia pada sesi perubahan desain ini. Review akhir desktop/mobile perlu dilakukan developer.
- Pengecekan perubahan desain: TypeScript dan ESLint lolos; halaman login menghasilkan HTTP 200 dengan struktur card/ikon referensi, stylesheet CMS berhasil dikompilasi, dan endpoint ringkasan menolak request tanpa session dengan HTTP 401. Pengecekan ini tidak menggantikan review visual.
- `/` memiliki landing awal; `/about` menampilkan rich text Published dari CMS dan `/contact` memiliki form serta informasi dinamis.
- `/cms/landing-page` tetap placeholder; `/cms/about` memiliki editor rich text draft/publish, `/cms/contact` memiliki pengaturan dan inbox, serta `/cms/users` dan `/cms/settings` tersedia khusus Admin.
- `/cms/media` menyediakan library gambar lokal/S3 dan picker reusable untuk integrasi collection berikutnya.
- Collection produk dan blog, katalog/detail publik, penayangan review, dan editor rich text tersedia. Seeder JSON produk, artikel rich text, review demo, dan foto Pexels tersedia melalui `seed:content`.
- Pintasan development mengarahkan ke halaman yang tersedia dan membuka modal untuk fitur yang belum tersedia. Pintasan tidak ditampilkan pada production.
- Query Provider mempertahankan cache client selama navigasi: `staleTime` satu menit dan `gcTime` tiga puluh menit. Query media mempertahankan data daftar saat berpindah halaman. Perubahan alt text memakai optimistic update dengan rollback field terkait; upload dan hapus menunggu konfirmasi server, lalu menyinkronkan daftar dan picker.

## Verifikasi developer

Pemeriksaan statis yang sudah lolos: ESLint, TypeScript (`next typegen` lalu `tsc --noEmit`), validasi schema Prisma, dan generate Prisma Client. Belum dilakukan build, verifikasi browser, atau pengujian integrasi database/S3 oleh agent pada run ini.

Setelah setup database, coba login salah/benar, akses langsung halaman CMS tanpa session, pindah antar-placeholder CMS, dan logout. Cek bahwa pendaftaran publik ditolak, placeholder tetap kosong, serta tombol fitur yang belum tersedia membuka modal. Build dan pengujian integrasi database diserahkan kepada developer sesuai instruksi proyek.

Untuk media, terapkan migrasi lalu cek upload gambar, penolakan file yang tidak didukung/lebih dari 10 MB, pencarian, pagination, alt text, serta hapus berhasil/gagal. Pastikan endpoint media menolak akses tanpa session. Verifikasi picker dan perlindungan pemakaian bersama form produk/blog setelah collection tersebut tersedia.

Untuk produk, buat draft beserta galeri lalu pastikan katalog, detail slug, dan endpoint gambar publik belum membukanya. Publikasikan, coba filter/pagination dan navigasi kembali, lalu kembalikan ke draft. Coba slug duplikat, penyimpanan dari dua editor dengan versi berbeda, perubahan galeri, larangan hapus media yang sedang digunakan, dan hapus produk tanpa menghapus file S3. Isi data review untuk mengecek rata-rata dan pagination. Verifikasi browser, database, S3, serta build belum dijalankan oleh agent pada run ini.

Pada run blog, migrasi lokal diterapkan, pembacaan tabel blog berhasil, `/api/blog` mengembalikan HTTP 200, dan `/api/cms/blog` tanpa session mengembalikan HTTP 401. Pemeriksaan ringkas validasi rich text mengonfirmasi penolakan node/tautan yang tidak didukung dan escaping teks HTML. Setelah client Prisma lama menyebabkan 500 saat HMR, penggantian instance diperbaiki dan endpoint diperiksa ulang hingga 200.

Verifikasi browser untuk toolbar Tiptap, paste, undo/redo, cover, dirty state, konflik versi, publish/draft, serta larangan hapus cover yang masih dipakai masih perlu dijalankan developer. CRUD artikel dengan data nyata dan akses S3 belum diuji langsung pada tahap blog ini; tidak dilakukan build panjang.

## Seeder konten contoh

Jalankan `bun run seed:content --check` untuk memvalidasi dataset, lalu `bun run seed:content` setelah database dimigrasi dan environment terisi. Runner menambahkan **5 produk dan 5 artikel berstatus Published**, masing-masing dengan gambar, serta satu review demonstrasi per produk. Deskripsi produk memakai JSON rich text; format string lama tetap diterima runner/API untuk kompatibilitas. Artikel mencakup H2/H3, tebal, miring, garis bawah, coret, daftar berpoin/bernomor, kutipan, tautan, inline code, blok kode, garis pemisah, dan pindah baris.

Foto diambil menggunakan `PEXELS_API_KEY` server, divalidasi format/ukuran, kemudian disimpan melalui driver aktif yang sama dengan media CMS: folder lokal atau bucket S3 privat. Key ini tidak dikirim ke browser. Kredit fotografer dan tautan Pexels dicantumkan pada konten; metadata sumber tersimpan di `media.json`. Dokumentasi API: [Pexels](https://www.pexels.com/api/documentation/).

Data terpisah berada di [seed-data/interior](seed-data/interior). Untuk dataset lain, gunakan `bun run seed:content seed-data/nama-dataset`; formatnya dijelaskan di [seed-data/README.md](seed-data/README.md). Namespace dan key/slug menentukan UUID stabil. Menjalankan ulang melewati entri yang sudah ada sehingga perubahan CMS, status publikasi, dan relasi gambar tetap dipertahankan. Seeder tidak menghapus konten lain atau mengurangi jumlah data yang sudah ada. Ubah JSON sebelum seed pertama; mengubah JSON lalu menjalankan ulang tidak menimpa record yang sudah dibuat.

Jika upload terputus, metadata tetap berstatus UPLOADING agar dapat dilacak dan dilanjutkan saat seed diulang. Foto READY digunakan kembali tanpa unduhan ulang jika file tersedia pada driver aktif; bila file tidak ada, seeder mengunduh dan menyimpannya lagi dengan ID/object key yang sama. Penulisan konten/relasinya dilakukan dalam satu transaksi setelah foto siap; bila transaksi konten gagal, media yang sudah berhasil diunggah tetap ada di library dan digunakan kembali pada percobaan berikutnya. Konflik slug dengan konten di luar namespace akan menghentikan seed sebelum upload. Untuk driver S3, sertifikat HTTPS endpoint harus valid; error `certificate has expired` perlu diselesaikan pada sertifikat/endpoint sebelum seed diulang. Pemeriksaan TLS tidak dinonaktifkan.

## Tema publik dan pagination

Halaman publik menggunakan token warna, font lokal Google Sans, input, dan tombol yang sama dengan CMS. Beranda, header/navigasi aktif, katalog produk/artikel, detail, review, footer, dan halaman informasi memakai panel/card putih dengan aksen cokelat serta spacing yang konsisten. Halaman Tentang dan Kontak tersedia sebagai konten dinamis yang dikelola lewat CMS. Navigasi aktif memakai batas Suspense agar `usePathname` aman pada route dinamis dengan Cache Components.

Komponen `shared/ui/pagination.tsx` digunakan pada katalog produk, katalog artikel, review produk, koleksi CMS produk/artikel, dan library/picker media. Tampilannya panah kiri, nomor halaman, elipsis bila perlu, dan panah kanan; maksimum tujuh slot nomor/elipsis. Seluruh pagination disembunyikan bila hanya ada nol/satu halaman. Halaman aktif memiliki `aria-current`, arah yang tidak tersedia dinonaktifkan, dan pagination media memakai tombol `type=button` agar tidak menyimpan form editor. Navigasi publik mempertahankan filter pencarian/kategori melalui URL; review mempertahankan anchor menuju bagian ulasan.

Verifikasi versi 0.11.0: TypeScript, ESLint terarah, dan pemeriksaan rentang/markup pagination lolos. Tujuh halaman publik (beranda, produk, artikel, tentang, kontak, dan kedua detail contoh) mengembalikan HTTP 200. Verifikasi visual desktop/mobile serta interaksi klik melalui browser masih perlu dilakukan karena browser automation tidak tersedia pada sesi ini; tidak dijalankan build panjang.

## Kontak dan inbox CMS

Halaman `/contact` memuat form nama, perusahaan opsional, email, pesan, dan tombol kirim. Pesan disimpan di PostgreSQL dan dapat dibaca melalui `/cms/contact` → Pesan masuk. Tidak ada notifikasi SMTP atau pengiriman email otomatis. Tombol Balas melalui email membuka aplikasi email admin.

Tab Informasi kontak mengatur email, telepon, alamat, dan embed Google Maps. Kolom kosong disembunyikan di halaman publik. Peta menerima URL HTTPS embed Google Maps atau kode iframe dari Google Maps → Bagikan → Sematkan peta. Server hanya menyimpan URL `src` yang lolos daftar host/path Google, bukan HTML iframe atau atribut lain. Preview memakai URL tervalidasi yang sama. Penyimpanan memakai nomor versi untuk menolak perubahan dari editor lama; header menampilkan tombol Simpan perubahan hanya ketika ada perubahan.

`POST /api/contact` menerima JSON dengan header `X-Contact-Request: 1`. Validasi server membatasi nama 100 karakter, perusahaan 160, email 254, pesan 5.000, dan body 32 KB. Origin browser harus sesuai `BETTER_AUTH_URL`. Honeypot menyaring isian bot sederhana; rate limit atomik database membatasi 5 pesan per email dalam 10 menit (HTTP 429 + Retry-After). Ini pembatasan dasar, belum CAPTCHA atau pembatasan global/IP. Data pesan tidak dikembalikan oleh endpoint publik.

Endpoint `/api/cms/contact` (GET/PATCH), `/api/cms/contact/messages?page=1` (GET), dan `/api/cms/contact/messages/[id]` (PATCH `{ "read": true/false }`) memerlukan session admin. Mutation CMS memerlukan `X-CMS-Request: 1` dan pemeriksaan origin. Inbox memuat 10 pesan per halaman, status sudah/belum dibaca, serta pagination bersama.

Jalankan `bun run db:generate` dan `bun run db:deploy` pada instalasi lain, lalu `bun run seed:contact`. Untuk validasi saja gunakan `bun run seed:contact --check`; dataset alternatif bisa diberikan sebagai argumen direktori. `seed:content` juga memuat kontak jika tersedia. Sumber contoh: [seed-data/interior/contact.json](seed-data/interior/contact.json), berisi pengaturan dan 5 pesan berlabel demo. Email, telepon, serta lokasi seed adalah placeholder; ganti melalui CMS sebelum digunakan untuk usaha nyata. Seed ulang mempertahankan pengaturan yang sudah diedit, pesan masuk asli, dan status baca pesan yang sudah ada.

Pada versi 0.12.0, migrasi lokal diterapkan dan seed kontak berhasil; seed ulang membuat 0 pengaturan/0 pesan baru. Pemeriksaan integrasi HTTP berhasil untuk submit dengan perusahaan kosong, validasi input/map, pembatasan body/origin/honeypot/rate limit, pengaturan admin dan konflik versi, inbox privat, serta perubahan status baca. Data probe dibersihkan setelah verifikasi. TypeScript dan ESLint terarah lolos; belum dilakukan build panjang atau verifikasi visual browser.

## Search dan filter katalog

Pencarian publik produk/artikel menggunakan `shared/ui/catalog-search.tsx`, berupa input dengan ikon pencarian tanpa pembungkus card. Tekan Enter atau ikon pencarian untuk menerapkan kata kunci; ikon X menghapus pencarian. Pada produk, ikon slider membuka dialog kategori dengan tombol Reset/Terapkan. Filter aktif ditandai pada ikon dan chip kategori yang dapat dihapus. Dialog dapat ditutup dengan tombol X, Escape, atau klik backdrop; draft kategori yang dibatalkan tidak diterapkan.

Pencarian mempertahankan kategori aktif dan penerapan kategori mempertahankan kata kunci; keduanya kembali ke halaman pertama. Navigasi URL/back/forward tetap mengisi kontrol berdasarkan filter yang diterapkan. Artikel tetap memakai pencarian tanpa filter kategori karena model artikel belum memiliki kategori. Layout dan popup memakai token cokelat/putih, border, serta tombol tema yang sama.

Verifikasi versi 0.13.0: TypeScript, ESLint terarah, dan markup search/popup lolos. Katalog produk/artikel dengan dan tanpa query mengembalikan HTTP 200. Struktur memastikan dialog di luar form pencarian, input tidak dibungkus card, indikator filter aktif tersedia, dan kontrol nonaktif saat navigasi sedang diproses. Verifikasi visual/interaksi klik browser belum tersedia pada sesi ini.

## Galeri dan panel pembelian produk

Detail produk menampilkan satu gambar utama dan pilihan thumbnail horizontal di bawahnya. Klik thumbnail mengganti gambar utama; tombol memiliki penanda aktif dan label aksesibilitas. Gambar utama memakai object-contain agar isi foto terlihat penuh. Galeri memakai data serta endpoint media produk yang sama, termasuk placeholder bila belum ada gambar. Pilihan thumbnail dan penghitung hanya ditampilkan jika gambar lebih dari satu. Identitas galeri/panel mengikuti slug agar pilihan gambar dan jumlah tidak terbawa ke produk lain.

Panel di samping galeri memuat kategori, nama, ringkasan, placeholder harga, kontrol jumlah 1–99, serta tombol Tambah ke keranjang dan Checkout. Panel berpindah ke bawah galeri pada layar kecil. Cart/checkout masih UI saja: tombol dinonaktifkan dengan keterangan segera tersedia; tidak ada harga fiktif, perubahan schema, penyimpanan keranjang, atau pemrosesan pembayaran. Detail/deskripsi lengkap dipindahkan ke panel tersendiri setelah galeri/pembelian dan sebelum review; pagination review tersedia jika jumlah halaman lebih dari satu.

Verifikasi versi 0.14.0: TypeScript, ESLint terarah, pemeriksaan markup galeri kosong/satu/beberapa gambar dan tombol pembelian, serta HTTP 200 pada dua detail contoh. Urutan detail sebelum review dan keberadaan panel pembelian terkonfirmasi. Verifikasi visual serta klik thumbnail/kontrol jumlah melalui browser belum dilakukan karena browser automation tidak tersedia.

## Tentang dan rich text produk

`/cms/about` memiliki satu field rich text dengan aksi Save as Draft/Publish di header. Konten Draft tidak dikirim sebagai konten halaman publik; `/about` menampilkan placeholder sampai dipublikasikan. Draft disimpan dengan model yang sama seperti produk/artikel: menjadikan halaman Draft menarik kontennya dari publik, bukan menyimpan salinan draft terpisah. Konflik versi ditolak. Perbandingan dirty state menggunakan dokumen kanonis, mengabaikan atribut default dan urutan mark dari Tiptap; membuka editor tanpa mengubah isi tidak memicu peringatan perubahan.

Migrasi 0.15.0 mengubah deskripsi produk dari TEXT menjadi JSONB dalam transaksi. Seluruh teks dan line break lama dimasukkan sebagai teks literal ke dokumen rich text, lalu diverifikasi sama sebelum kolom lama diganti. Tidak ada interpretasi HTML dari data lama. Data, ID produk, galeri, review, versi, dan status tetap dipertahankan. API menerima dokumen Tiptap atau string legacy yang dikonversi menjadi dokumen; node/mark/tautan dibatasi seperti artikel (80.000 karakter, 2.000 node, 20 tingkat). Renderer produk mempertahankan line break legacy dan menggunakan renderer aman yang sama dengan blog/Tentang.

`seed-data/interior/about.json` menyediakan satu profil demonstrasi dengan heading, tebal, daftar, kutipan, dan tautan kontak. Gunakan `bun run seed:about --check` lalu `bun run seed:about`; `seed:content` juga memuat about.json opsional. Konten yang sudah ada tidak ditimpa, termasuk status draft/publish. Dataset produk contoh sekarang memakai JSON rich text dan kredit foto berupa tautan aman.

## Pengguna, author, dan pengaturan situs

Menu **Pengguna** (`/cms/users`) khusus Admin untuk membuat akun nama/email/password dengan role Admin atau Editor serta mengubah role/status aktif akun lain. Password 8–128 karakter di-hash melalui Better Auth dan tidak dikembalikan ke klien. Perubahan akses mencabut session pengguna; akun nonaktif tidak dapat login atau mengakses API CMS. Akun sendiri dan akun bootstrap ADMIN_EMAIL dilindungi; perubahan administrator diserialisasi dan hak aktor diperiksa kembali di transaksi. Endpoint `/api/cms/users` dan `/api/cms/users/[id]` menolak Editor (403) serta pengguna tanpa session (401).

Author artikel ditetapkan dari session pembuat oleh server dan tidak dapat dipalsukan lewat payload. Mengedit artikel tidak mengganti author aslinya. Daftar serta detail artikel publik menampilkan nama author, tanpa mengekspos email. Artikel lama yang belum memiliki author diatribusikan ke akun bootstrap saat `seed:admin` dijalankan; artikel seed baru memakai Admin aktif yang tersedia. Pengguna dinonaktifkan tanpa menghapus riwayat author.

Menu **Pengaturan** (`/cms/settings`) khusus Admin memiliki tab General (nama website, bahasa Indonesia/Inggris) dan Appearance (lingkaran pilihan cokelat, biru, hijau, ungu, oranye). Penyimpanan menggunakan validasi serta konflik versi, menginvalidasi cache setting dan layout, lalu memperbarui provider klien. Nama situs dipakai pada logo, halaman login, footer, sambutan, dan template judul metadata. Warna hanya mengganti token aksen/secondary/ring; bentuk, spacing, dan layout tetap sama. Bahasa berlaku pada UI publik dan CMS, label/form/tombol/atribut aksesibilitas, metadata halaman umum, prompt editor, dan format tanggal CMS. Teks yang ditulis pengguna/author, kategori, serta pesan masuk tidak diterjemahkan otomatis.

Kamus UI berada di `shared/site/messages-en.json`; komponen lokal membantu menerjemahkan teks statis serta kontrol tanpa mengubah konten editor. Pengaturan default adalah Produck / Bahasa Indonesia / cokelat. `getSiteSettings` menggunakan `use cache` dengan tag; data publik ini aman dipakai pada root layout/metadata tanpa pembacaan request-time di luar Suspense. Endpoint `/api/cms/settings` tetap khusus Admin dan mutation membutuhkan pemeriksaan origin/header CMS.

Detail media pada library pengelolaan dibuka sebagai dialog berisi preview, metadata/alt text, dan aksi hapus. Picker gambar tetap memilih gambar langsung. Dialog ditutup saat keluar dari halaman/Activity, pencarian, pagination, atau penghapusan; perlindungan media yang masih digunakan tetap berlaku.

Verifikasi 0.15.0–0.16.0: migrasi lokal dan seed Tentang berhasil, seed ulang tidak menduplikasi data. HTTP memverifikasi akses Admin/Editor, pembuatan/login/duplikasi akun, akun terlindungi, pencabutan session/nonaktif, penetapan author dan byline publik, pengaturan/konflik versi, dua bahasa serta warna/nama situs, dan draft Tentang tersembunyi sampai Publish. Pemeriksaan dokumen kanonis menolak false dirty state tetapi mendeteksi edit nyata. Rich text produk kompatibel dengan string legacy, tersimpan/render dengan aman; pagination satu halaman dan thumbnail tunggal tidak tampil. TypeScript/ESLint serta markup popup lolos. Verifikasi visual dan interaksi browser masih perlu dilakukan developer; tidak dijalankan build panjang. Data probe dibersihkan dan pengaturan/konten sementara dipulihkan.

## Changelog

### 0.16.1 — 7 Desember 2026

- Panah dropdown CMS dan situs publik diberi jarak 12 px dari sisi kanan, dengan ruang teks agar tidak bertabrakan dengan ikon. Kontrol select tetap native; mode forced colors memakai panah bawaan browser.

### 0.16.0 — 7 Desember 2026

- Menyelesaikan revisi `.doc/note. md`: dirty state Tentang kanonis, draft/publish, serta status koleksi langsung setelah judul.
- Menambahkan pengelolaan pengguna Admin/Editor, status aktif, perlindungan akun, dan author artikel dari session pembuat.
- Menambahkan pengaturan nama situs, bahasa Indonesia/Inggris pada publik/CMS, serta pilihan warna aksen dengan layout tetap.
- Memindahkan detail media ke popup dengan preview dan metadata; menerapkan migrasi role/author/setting serta menjaga akses akun legacy.

### 0.15.0 — 7 Desember 2026

- Mengaktifkan Tentang dengan satu field rich text dan seeder JSON yang mempertahankan konten CMS.
- Mengubah deskripsi produk menjadi rich text dengan migrasi teks lama yang diverifikasi tanpa kehilangan isi.
- Menyembunyikan thumbnail untuk galeri satu gambar dan seluruh pagination nol/satu halaman.

### 0.14.0 — 7 Desember 2026

- Mengganti galeri detail produk menjadi satu gambar utama dengan pilihan thumbnail, penanda aktif, dan fallback tanpa gambar.
- Memindahkan deskripsi lengkap ke bawah galeri/panel pembelian, tepat sebelum review.
- Menambahkan UI panel pembelian, kontrol jumlah, serta tombol cart/checkout yang belum diaktifkan; tema tetap mengikuti CMS.

### 0.13.0 — 7 Desember 2026

- Mengeluarkan search produk/artikel dari card dan menyamakannya menjadi baris input dengan ikon pencarian.
- Memindahkan kategori produk ke popup dari tombol ikon slider, dengan reset/terapkan, penanda aktif, dan chip penghapus kategori.
- Mempertahankan pencarian/kategori lewat URL dan mereset pagination ke halaman pertama ketika filter diterapkan.

### 0.12.0 — 7 Desember 2026

- Mengimplementasikan halaman kontak dengan form publik, informasi kontak dinamis, dan embed Google Maps di dalam card informasi, tepat di bawah alamat.
- Menambahkan pengaturan kontak dan inbox privat di CMS, status baca pesan, pagination, dirty state, dan pemeriksaan versi.
- Menambahkan migrasi Prisma, validasi server, origin/body limit, honeypot, serta pembatasan pengiriman berbasis database.
- Menambahkan contact.json dan `seed:contact` yang dapat diulang tanpa menimpa pengaturan atau pesan yang sudah ada; integrasi juga tersedia di `seed:content`.

### 0.11.0 — 7 Desember 2026

- Menyamakan tema publik dengan CMS memakai token warna/font/input/tombol bersama dan merapikan beranda, navigasi, katalog, detail, review, serta panel informasi.
- Mengganti seluruh pagination produk/artikel/review/CMS/media dengan komponen nomor halaman dan elipsis yang sama, termasuk status aktif serta arah nonaktif.
- Mempertahankan filter URL, anchor review, dan perilaku tanpa submit pada pagination dialog media.

### 0.10.0 — 7 Desember 2026

- Menambahkan driver media lokal privat dengan pilihan `CMS_STORAGE_DRIVER` dan folder `CMS_STORAGE_LOCAL_PATH`; driver S3 tetap tersedia.
- Menyamakan streaming API CMS/publik, upload, penghapusan, dan seeder untuk kedua driver tanpa perubahan schema database.
- Menambahkan penulisan lokal atomik, pembatasan object key, dan pemeriksaan keberadaan foto seed pada driver aktif.
- Mengalihkan environment development lokal ke `.storage/media` agar pengembangan dapat dilanjutkan tanpa sertifikat S3.
- Verifikasi lokal: seed membuat 5 produk, 5 artikel, 5 review demo, dan 5 foto; seed ulang membuat 0 entri baru. Endpoint gambar produk/artikel mengembalikan JPEG HTTP 200 dan preview privat tanpa session mengembalikan HTTP 401. TypeScript, ESLint, serta pemeriksaan operasi file lokal lolos.

### 0.9.0 — 7 Desember 2026

- Menambahkan seeder JSON yang dapat diganti datasetnya, validasi tanpa tulis melalui `--check`, dan identifier stabil yang mempertahankan perubahan CMS saat diulang.
- Menyediakan 5 produk interior, 5 artikel demonstrasi rich text lengkap, serta 5 review berlabel demo.
- Mengintegrasikan foto Pexels ke object storage S3 dengan validasi file, retry upload, metadata media, relasi pemakaian, dan kredit foto.


### 0.8.0 — 7 Desember 2026

- Menambahkan tab Cari dan Upload pada pemilih gambar; upload yang berhasil langsung dipilih untuk editor.
- Mengganti tombol tutup, cari, reset, dan pagination media dengan ikon berlabel aksesibilitas.
- Menghapus form bersarang pada pencarian/upload media agar dialog aman digunakan di dalam form produk maupun artikel; Enter pencarian tidak menyimpan editor.

### 0.7.4 — 7 Desember 2026

- Menyamakan aksi editor produk dengan artikel: Save as Draft/Publish di header dan tombol draft hanya saat ada perubahan.
- Memindahkan kategori ke sidebar, menyembunyikan Ringkasan tanpa menghapus data tersimpan, dan mempertahankan tab Galeri.
- Menghapus judul/keterangan editor produk yang redundan serta panel status/simpan lama.

### 0.7.3 — 7 Desember 2026

- Menandai pembacaan database publik blog/produk dengan `await io()` sebelum operasi Prisma agar ID internal tidak dibuat saat prerender Cache Components.
- Mempertahankan batas Suspense dan metadata blog yang menggunakan pembacaan request-time yang sama.

### 0.7.2 — 7 Desember 2026

- Memperluas area Isi artikel untuk mengisi sisa tinggi viewport desktop melalui layout flex, dengan tinggi minimum editor tetap tersedia pada layar kecil.

### 0.7.1 — 7 Desember 2026

- Menyembunyikan sementara field Ringkasan pada editor artikel, dengan mempertahankan nilai tersimpan dan fallback metadata SEO.

### 0.7.0 — 7 Desember 2026

- Memindahkan cover artikel ke sidebar dan mengganti tab Cover menjadi SEO.
- Menaruh Save as Draft dan Publish pada header; tombol draft tersembunyi jika tidak ada perubahan.
- Menyederhanakan editor dengan menghapus subjudul Konten baru dan indikator perubahan.
- Menambahkan penyimpanan/validasi meta title dan meta description beserta metadata halaman publik dan migrasi lokal.

### 0.6.2 — 7 Desember 2026

- Mengganti label toolbar rich text dengan ikon Lucide, tooltip, dan label aksesibilitas berbahasa Indonesia.
- Merapikan ukuran tombol, jarak, dan indikator format aktif agar toolbar lebih ringkas.

### 0.6.1 — 7 Desember 2026

- Memindahkan redirect statis `/cms` ke `next.config.ts` dan menghapus page yang hanya memanggil `redirect()`, sehingga validator instant navigation tidak mencoba merender segment redirect tersebut.
- Menyamakan `BETTER_AUTH_URL` lokal dengan server aktif `http://localhost:3000` untuk mengatasi `INVALID_ORIGIN`, tanpa menonaktifkan pemeriksaan origin.
- Verifikasi server: `/cms` menghasilkan 307 ke `/cms/landing-page`, login 200, halaman CMS dengan session valid 200, dan logout session pengujian 200. Diagnostic `instant` tidak muncul pada pengecekan ulang; TypeScript dan ESLint terkait lolos.

### 0.6.0 — 7 Desember 2026

- Mengganti fondasi tampilan CMS dengan referensi source yang sudah dikoreksi di `.doc/ref`.
- Menambahkan sidebar responsif 256 px, grup menu, indikator aktif, penghitung collection, dan footer aksi desktop/mobile.
- Menyamakan token CMS, font normal/italic, login card, ukuran input/tombol, radius, shadow, header sticky, dan ikon dengan referensi.
- Mengubah daftar collection menjadi kartu dengan baris konten dan aksi ikon, serta menyesuaikan editor produk/artikel dan library media.
- Menambahkan primitive UI CMS bersama dan endpoint ringkasan admin dengan invalidasi cache setelah perubahan data.

### 0.5.0 — 5 Desember 2026

- Menambahkan collection CMS blog, editor Tiptap 3, cover MediaPicker, dirty state, dan proteksi konflik versi.
- Menambahkan daftar/detail blog publik, pencarian/pagination URL, tanggal publikasi pertama, dan endpoint cover khusus artikel published.
- Menambahkan validasi JSON rich text dengan batas ukuran/struktur dan renderer React tanpa HTML mentah.
- Menghubungkan cover dengan MediaUsage dalam transaksi, invalidasi query/path, dan metadata daftar tanpa mengambil dokumen lengkap.
- Menerapkan migrasi blog lokal dan memperbaiki singleton Prisma setelah generate client saat HMR.
- Memindahkan hook perubahan belum tersimpan ke shared dan menutup picker saat Activity menyembunyikan halaman.

### 0.4.1 — 5 Desember 2026

- Memperbaiki kegagalan login lokal `P2021` dengan menerapkan migrasi pada database yang belum memiliki tabel, termasuk `rate-limit`, lalu menyinkronkan admin.
- Menyamakan `BETTER_AUTH_URL` lokal dengan origin server aktif untuk mengatasi `INVALID_ORIGIN`.
- Menambahkan perintah `db:setup` agar persiapan database dan akun admin dapat dijalankan secara berurutan.
- Memverifikasi login HTTP 200, session admin valid, dan logout session pengujian HTTP 200 tanpa mencetak credential atau token.

### 0.4.0 — 5 Desember 2026

- Menambahkan model Product, ProductImage, dan Review serta migrasi SQL dengan batas rating 1–5.
- Menambahkan collection produk CMS, editor bertab, galeri MediaPicker, validasi field, dirty state, dan konflik versi.
- Menambahkan katalog publik dengan filter/pagination URL, detail produk, galeri, dan review berpaginasi.
- Menghubungkan pemakaian media dalam transaksi dan menyediakan endpoint gambar untuk produk published.
- Menambahkan optimistic publication status CMS, invalidasi query/path, serta fallback error dengan API `retry` Next.js terpasang.
- Mereset form tambah setelah penyimpanan dan membersihkan state halaman melalui navigasi dokumen pada perubahan session login/logout.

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

Editor mengikuti [Tiptap — Next.js](https://tiptap.dev/docs/editor/getting-started/install/nextjs), [StarterKit](https://tiptap.dev/docs/editor/extensions/functionality/starterkit), dan [penyimpanan JSON](https://tiptap.dev/docs/guides/output-json-html).
