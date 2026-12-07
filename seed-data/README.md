# Dataset seeder

Contoh: `bun run seed:content seed-data/interior --check`, kemudian jalankan tanpa `--check` untuk menulis data. Script memerlukan Prisma Client hasil generate; mode `--check` tidak memerlukan koneksi database, Pexels, atau storage. File JSON tidak berisi credential.

Setiap direktori dataset memuat lima file utama serta contact.json dan about.json opsional:

| File | Format |
| --- | --- |
| `dataset.json` | Object `{ "namespace": "interior-demo-v1" }`. Namespace: huruf kecil, angka, tanda hubung, maksimal 80 karakter. |
| `media.json` | Array `{ key, pexelsId, alt, photographer, sourceUrl }`. Key unik, huruf kecil/angka/tanda hubung; ID Pexels positif; sumber berupa halaman foto HTTPS di www.pexels.com. |
| `products.json` | Array `{ slug, name, summary, description, category, status, images }`. `images` adalah array key dari media.json, maksimal 12 foto berbeda. |
| `articles.json` | Array `{ slug, title, summary, seoTitle, seoDescription, status, cover, content }`. `cover` adalah key media. `content` adalah dokumen JSON Tiptap. |
| `about.json` | Opsional: `{ content: dokumen JSON Tiptap }`. Satu field rich text untuk halaman Tentang; dibuat Published dan tidak ditimpa jika sudah ada. |
| `contact.json` | Opsional: `{ settings: { email, phone, address, mapEmbedUrl }, messages: [{ key, name, company, email, message, read }] }`. Boleh memakai `messages: []`. Key pesan unik; read boolean. |
| `reviews.json` | Array `{ key, productSlug, reviewerName, rating, content }`. Key unik; productSlug harus ada di products.json; rating integer 1–5. Boleh berupa `[]`. |

Slug unik per collection, maksimal 160 karakter, huruf kecil/angka dipisahkan tanda hubung. Nama/judul maksimal 160 karakter, ringkasan 500 karakter, kategori 100 karakter, SEO description 320 karakter. Status `DRAFT` atau `PUBLISHED`. Review maksimal 2.000 karakter; nama reviewer maksimal 100 karakter. Deskripsi produk memakai dokumen JSON Tiptap (string legacy masih diterima); sisakan ruang kredit foto dalam batas rich text 80.000 karakter/2.000 node/20 tingkat. Alt wajib terisi, maksimal 500 karakter.

Dokumen artikel: `{ "type": "doc", "content": [...] }`. Node yang didukung: paragraph, heading (level 2/3), bulletList, orderedList (start positif), listItem (diawali paragraph), blockquote, codeBlock (language null), horizontalRule, hardBreak, text. Mark teks: bold, italic, underline, strike, code, link dengan attrs.href aman. Batas: 80.000 karakter, 2.000 node, 20 tingkat. Gunakan articles.json contoh sebagai acuan; runner menggunakan validator aplikasi yang sama dan menambahkan kredit foto.

UUID diturunkan dari namespace + jenis entitas + slug/key. Pertahankan namespace dan identifier saat mengulang seed. Entri yang sudah ada dilewati agar perubahan CMS tidak tertimpa. Mengganti namespace bukan cara memperbarui konten: slug yang sama dengan UUID berbeda akan ditolak. Untuk proyek lain, salin dataset dan ubah namespace serta isinya sebelum seed pertama. Tidak ada penghapusan otomatis.

Foto diunduh melalui endpoint photo ID Pexels ukuran large2x, lalu disimpan sebagai `seed/<namespace>/<UUID>.<extension>` pada driver aktif (folder lokal atau S3). Hanya JPEG/PNG/WebP/GIF valid dengan ukuran maksimal 10 MB yang diterima. Status READY baru dicatat setelah upload selesai. Satu foto dapat dipakai bersama oleh galeri produk dan cover artikel; relasi MediaUsage ikut dicatat agar media terpakai tidak dapat dihapus dari CMS.

Foto berfungsi sebagai ilustrasi, bukan dokumentasi proyek asli. Semua review contoh diberi label demo. Kredit Pexels dan fotografer ada pada deskripsi produk serta akhir artikel; ubah metadata kredit sesuai foto bila mengganti ID.

Gunakan `CMS_STORAGE_DRIVER=local` dengan `CMS_STORAGE_LOCAL_PATH=.storage/media` untuk development tanpa S3. Foto READY hanya dilewati bila file tersedia pada driver aktif. Jika berganti driver atau file seed hilang, seeder mengambil ulang foto tersebut tanpa mengganti ID atau relasi konten. Media upload di luar dataset tidak dimigrasikan oleh seeder.

## Kontak

`bun run seed:contact [directory] [--check]` hanya menulis pengaturan/pesan kontak dan tidak mengakses Pexels atau storage. Runner memakai validasi dataset bersama. `seed:content` juga memasukkan kontak bila contact.json tersedia; dataset lama tanpa file ini tetap dapat digunakan.

Informasi kontak bersifat singleton (id contact), sehingga seed melewati pengaturan yang sudah ada, termasuk dari dataset lain. Pesan menggunakan UUID stabil dari namespace + key; seed ulang mempertahankan isi serta status baca pesan yang sudah ada. Tidak ada penghapusan pesan asli atau pengiriman email. Contoh interior berisi 5 pesan berlabel demo. Isi email/telepon/alamat/lokasi contoh harus diganti melalui CMS sebelum digunakan untuk usaha nyata.

Settings: email maksimal 254 karakter, phone 40, address 1.000, dan URL/kode embed Google Maps 8.192. Kolom boleh kosong untuk menyembunyikannya. Pesan: nama wajib maksimal 100, perusahaan opsional maksimal 160, email valid maksimal 254, dan message wajib maksimal 5.000 karakter. Gunakan domain example.com untuk email demonstrasi.

## Tentang dan author

`bun run seed:about [directory] [--check]` hanya menulis halaman Tentang, tanpa akses Pexels/storage. about.json memakai field content dengan format Tiptap yang sama dengan artikel. Konten baru dibuat Published; seed ulang tidak menimpa isi atau status dari CMS. `seed:content` juga memuat about.json bila tersedia.

Deskripsi produk JSON dapat memakai heading/list/mark yang sama dengan artikel, dan runner menambahkan kredit foto sebagai paragraf bertautan. Artikel seed baru diberi author Admin aktif yang tersedia. Jalankan seed:admin lebih dahulu untuk bootstrap akun dan mengisi author artikel lama yang masih kosong.
