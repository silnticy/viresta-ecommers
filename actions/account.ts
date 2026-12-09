"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { addressSchema } from "@/lib/validators";
import { z } from "zod";
import type { ActionState } from "@/types";

export async function updateProfileAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const p = z.object({ name: z.string().trim().min(2).max(80), phone: z.string().trim().max(20).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Data tidak valid" };
  await db.user.update({ where: { id: user.id }, data: { name: p.data.name, phone: p.data.phone || null } });
  revalidatePath("/profile");
  return { ok: "Profil diperbarui" };
}

export async function addAddressAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const p = addressSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await db.address.create({ data: { ...p.data, userId: user.id } });
  revalidatePath("/profile");
  return { ok: "Alamat ditambahkan" };
}

export async function deleteAddressAction(id: string) {
  const user = await requireUser();
  await db.address.deleteMany({ where: { id, userId: user.id, label: { not: "Checkout" } } });
  revalidatePath("/profile");
}
