# VIRESTA – Premium Online Freshmart

Toko online supermarket: Next.js 14 (App Router) · TypeScript · Tailwind · Prisma + SQLite · zod · autentikasi JWT (jose, cookie httpOnly) + bcrypt.

## Menjalankan
```bash
npm install
cp .env.example .env      # lalu ganti AUTH_SECRET (openssl rand -base64 32)
npm run setup             # prisma generate + db push + seed
npm run dev               # http://localhost:3000
```
Admin: http://localhost:3000/admin/login — kredensial dari `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env` (default `admin@viresta.id` / `Admin12345!`). **Ganti sebelum produksi.**
Reset database: `npm run db:reset`.

## Struktur
- `app/(shop)` halaman customer · `app/admin/(panel)` panel admin · `actions/` server actions · `lib/` db, auth, upload, validator · `prisma/` schema + seed · `components/customer|admin`
- Aset: `public/images/logo-viresta.png`, `hero-fruits|vegetables|meat.webp`; upload produk/banner disimpan di Vercel Blob public, bukti pembayaran di Vercel Blob private.

## Alur pesanan & pembayaran
1. Customer checkout → server menghitung ulang harga dari DB, mengurangi stok secara atomik, membuat Order + Payment (`PENDING`).
2. Customer transfer ke rekening (diatur di Admin → Pengaturan) dan upload bukti → `WAITING_VERIFICATION`.
3. Admin → Pembayaran: verifikasi (`PAID`) atau tolak (`REJECTED` + alasan). Pesanan baru bisa diproses setelah `PAID`.
4. Status pesanan: Pending → Processing → Shipped → Completed (atau Cancelled, stok dikembalikan).

## Keamanan
Password di-hash (bcrypt), sesi JWT httpOnly, role `admin` terpisah (tabel Admin), middleware + `requireAdmin()` di setiap halaman/aksi admin, validasi zod, harga & stok tidak dipercaya dari klien, upload dibatasi tipe/ukuran.

## Catatan
- Produk seed belum punya foto (tampil emoji kategori). Unggah foto lewat Admin → Produk.
- Untuk produksi: ganti SQLite ke PostgreSQL (ubah `provider` + `DATABASE_URL`); upload sudah memakai Vercel Blob.
- Integrasi payment gateway (Midtrans/Xendit) belum ada; model `Payment` sudah siap diperluas.
