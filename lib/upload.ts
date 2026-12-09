import { del, get, put } from "@vercel/blob";
import { unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_SIZE = 5 * 1024 * 1024;

async function parseImage(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Format gambar harus JPG, PNG, atau WebP");
  if (file.size > MAX_SIZE) throw new Error("Ukuran gambar maksimal 5MB");

  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  const valid = (ext === "jpg" && isJpeg) || (ext === "png" && isPng) || (ext === "webp" && isWebp);
  if (!valid) throw new Error("Isi file bukan gambar yang valid");

  return { file, ext };
}

export async function saveImage(file: FormDataEntryValue | null, folder: "products" | "banners") {
  const parsed = await parseImage(file);
  if (!parsed) return null;
  const blob = await put(`${folder}/${randomUUID()}.${parsed.ext}`, parsed.file, {
    access: "public",
    contentType: parsed.file.type,
    addRandomSuffix: false,
  });
  return blob.url;
}

export async function savePaymentProof(file: FormDataEntryValue | null) {
  const parsed = await parseImage(file);
  if (!parsed) return null;
  const pathname = `private/payment-proofs/${randomUUID()}.${parsed.ext}`;
  const blob = await put(pathname, parsed.file, {
    access: "private",
    contentType: parsed.file.type,
    addRandomSuffix: false,
  });
  return blob.pathname;
}

export async function readPaymentProof(pathname: string) {
  return get(pathname, { access: "private" });
}

export async function deleteImage(value: string | null | undefined) {
  if (!value) return;
  try {
    if (value.startsWith("/")) {
      await unlink(path.join(process.cwd(), "public", value.replace(/^\//, "")));
      return;
    }
    await del(value);
  } catch (error) {
    console.error("Gagal menghapus file lama:", error);
  }
}
