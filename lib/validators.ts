import { z } from "zod";
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(8, "Password minimal 8 karakter").max(72),
});
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });
export const checkoutSchema = z.object({
  shipName: z.string().trim().min(2, "Nama penerima wajib diisi").max(80),
  shipPhone: z.string().trim().regex(/^[0-9+]{8,16}$/, "Nomor telepon tidak valid"),
  street: z.string().trim().min(5, "Alamat terlalu pendek").max(300),
  city: z.string().trim().min(2).max(80),
  province: z.string().trim().min(2).max(80),
  postal: z.string().trim().regex(/^[0-9]{5}$/, "Kode pos 5 digit"),
  note: z.string().trim().max(300).optional(),
});
export const addressSchema = checkoutSchema.pick({ street: true, city: true, province: true, postal: true }).extend({
  label: z.string().trim().min(1).max(30), recipient: z.string().trim().min(2).max(80), phone: z.string().trim().regex(/^[0-9+]{8,16}$/, "Nomor telepon tidak valid"),
});
export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(2000),
  price: z.coerce.number().int().min(100, "Harga minimal 100"),
  oldPrice: z.coerce.number().int().min(0).optional(),
  unit: z.string().trim().min(1).max(20),
  stock: z.coerce.number().int().min(0),
  categoryId: z.string().min(1, "Pilih kategori"),
  isActive: z.boolean(),
});
export const categorySchema = z.object({ name: z.string().trim().min(2).max(60), emoji: z.string().trim().min(1).max(4), description: z.string().trim().max(200).optional() });
export const bannerSchema = z.object({ title: z.string().trim().min(2).max(100), link: z.string().trim().startsWith("/").max(200), sortOrder: z.coerce.number().int().min(0), isActive: z.boolean() });
export const settingsSchema = z.object({
  storeName: z.string().trim().min(2), storeEmail: z.string().trim().email(), storePhone: z.string().trim().min(6),
  storeAddress: z.string().trim().min(5), bankName: z.string().trim().min(2), bankAccount: z.string().trim().min(5), bankHolder: z.string().trim().min(2),
});
