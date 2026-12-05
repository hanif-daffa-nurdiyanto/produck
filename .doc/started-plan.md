# Plan Boiler Plate

## User Side Page:
- Landing Page
- About 
- Contact 
- List Product (lengkap dengan search, filter, pagination)
- Product Detail (lengkap dengan reviews)
- List Blog
- Blog Detail

## CMS Page
- Landing Page
- About
- Contact

- Media (object storage S3)
- Product (Collection)
- Blog (Collection, menggunakan rich text)

## Tech Stack
- Next JS
- TailwindCSS
- Tanstack query, optimistic, skeleton, tidak reload bagian yang sama seperi sidebar, untuk halmana yang sudah di buka agi tidak terlihat load, load di belekang

## Seeder
- Script siap running data mengambil dari file json terpish yang nanti bisa digenerate AI setiap beda project

## Note:
- CMS dibuat dengan layout dengan ux ting menggunakan sidebar kanan sticky jika perlu dan tab tab, agar mudah dipahami
- Design cms mengikuti referensi
- Design userside bisa dengan mudah diotak atik dengan tingga l mengubah design system
- CMS Landing Page, About, Contact Sementara dikosongi dulu karena menyesuaikan setiap project
- Saat Development ada boutton untuk mengarah ke suatu fiture dan fiture belum ada diganti modal pemberitahuan
- Login utama menggunakann credential di .env