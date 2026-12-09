import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@viresta.id").toLowerCase();
  const pass = process.env.ADMIN_PASSWORD ?? "Admin12345!";
  await db.admin.upsert({ where: { email }, update: {}, create: { name: "Administrator", email, passwordHash: await bcrypt.hash(pass, 12) } });

  const cats = [
    { name: "Buah Segar", emoji: "🍎", description: "Buah pilihan segar setiap hari" },
    { name: "Sayuran", emoji: "🥬", description: "Sayur segar langsung dari petani" },
    { name: "Daging Sapi", emoji: "🥩", description: "Potongan daging sapi berkualitas" },
    { name: "Ayam & Unggas", emoji: "🍗", description: "Ayam segar, higienis dan dingin" },
    { name: "Kebutuhan Harian", emoji: "🧺", description: "Telur, beras, minyak, dan lainnya" },
  ];
  const catMap: Record<string, string> = {};
  for (const c of cats) { const r = await db.category.upsert({ where: { slug: slug(c.name) }, update: {}, create: { ...c, slug: slug(c.name) } }); catMap[c.name] = r.id; }

  const products: [string, string, number, number | null, string, number, number, string][] = [
    ["Apel Fuji", "Buah Segar", 45000, 52000, "kg", 80, 140, "Apel Fuji manis dan renyah, cocok untuk camilan sehat."],
    ["Jeruk Mandarin", "Buah Segar", 32000, null, "kg", 100, 120, "Jeruk mandarin manis segar kaya vitamin C."],
    ["Pisang Cavendish", "Buah Segar", 22000, null, "sisir", 60, 95, "Pisang cavendish matang sempurna."],
    ["Anggur Merah", "Buah Segar", 89000, 99000, "kg", 40, 60, "Anggur merah tanpa biji, manis dan segar."],
    ["Stroberi", "Buah Segar", 38000, null, "250 g", 50, 70, "Stroberi segar pilihan, manis dengan sedikit asam."],
    ["Brokoli", "Sayuran", 28000, null, "kg", 70, 85, "Brokoli hijau segar kaya serat."],
    ["Wortel", "Sayuran", 16000, null, "kg", 120, 150, "Wortel segar manis, cocok untuk sup dan jus."],
    ["Tomat Merah", "Sayuran", 18000, 21000, "kg", 90, 110, "Tomat merah matang untuk masakan sehari-hari."],
    ["Selada Hijau", "Sayuran", 15000, null, "250 g", 45, 40, "Selada hijau renyah untuk salad dan burger."],
    ["Bawang Putih", "Sayuran", 38000, null, "kg", 60, 130, "Bawang putih kating aromatik."],
    ["Daging Sapi Sirloin", "Daging Sapi", 168000, 180000, "kg", 25, 55, "Sirloin sapi pilihan, empuk dan juicy."],
    ["Daging Sapi Giling", "Daging Sapi", 125000, null, "kg", 30, 65, "Daging giling segar tanpa campuran."],
    ["Daging Sapi Cube", "Daging Sapi", 135000, null, "kg", 28, 45, "Potongan dadu untuk sop, rendang, dan semur."],
    ["Dada Ayam Fillet", "Ayam & Unggas", 48000, null, "500 g", 60, 160, "Dada ayam fillet tanpa tulang dan kulit."],
    ["Paha Ayam", "Ayam & Unggas", 42000, 46000, "500 g", 55, 90, "Paha ayam segar, cocok untuk goreng dan bakar."],
    ["Telur Ayam", "Kebutuhan Harian", 31000, null, "kg", 150, 210, "Telur ayam segar pilihan."],
    ["Beras Premium 5 kg", "Kebutuhan Harian", 78000, 85000, "kemasan", 100, 180, "Beras premium pulen dan wangi."],
    ["Minyak Goreng 2 L", "Kebutuhan Harian", 38000, null, "botol", 90, 150, "Minyak goreng jernih kemasan 2 liter."],
  ];
  for (const [name, cat, price, oldPrice, unit, stock, sold, description] of products) {
    await db.product.upsert({ where: { slug: slug(name) }, update: {}, create: { name, slug: slug(name), price, oldPrice, unit, stock, sold, description, categoryId: catMap[cat] } });
  }

  if ((await db.banner.count()) === 0) {
    await db.banner.createMany({ data: [
      { title: "Buah Segar Kualitas Terbaik", image: "/images/hero-fruits.webp", link: "/shop?category=buah-segar", sortOrder: 1 },
      { title: "Sayur Segar Kualitas Terbaik", image: "/images/hero-vegetables.webp", link: "/shop?category=sayuran", sortOrder: 2 },
      { title: "Daging Segar Kualitas Terbaik", image: "/images/hero-meat.webp", link: "/shop?category=daging-sapi", sortOrder: 3 },
    ] });
  }
  console.log("Seed selesai. Admin:", email);
}
main().finally(() => db.$disconnect());
