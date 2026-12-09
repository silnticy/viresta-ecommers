"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validators";
import type { ActionState } from "@/types";

const safeNext = (n: FormDataEntryValue | null) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/admin") ? n : "/");

export async function registerAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = registerSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  if (await db.user.findUnique({ where: { email: p.data.email } })) return { error: "Email sudah terdaftar" };
  const u = await db.user.create({ data: { name: p.data.name, email: p.data.email, phone: p.data.phone || null, passwordHash: await bcrypt.hash(p.data.password, 12) } });
  await createSession({ sub: u.id, role: "user" });
  redirect("/");
}

export async function loginAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = loginSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Email atau password tidak valid" };
  const u = await db.user.findUnique({ where: { email: p.data.email } });
  if (!u || !(await bcrypt.compare(p.data.password, u.passwordHash))) return { error: "Email atau password salah" };
  await createSession({ sub: u.id, role: "user" });
  redirect(safeNext(fd.get("next")));
}

export async function adminLoginAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = loginSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Email atau password tidak valid" };
  const a = await db.admin.findUnique({ where: { email: p.data.email } });
  if (!a || !(await bcrypt.compare(p.data.password, a.passwordHash))) return { error: "Email atau password salah" };
  await createSession({ sub: a.id, role: "admin" });
  redirect("/admin/dashboard");
}

export async function logoutAction() {
  destroySession();
  redirect("/");
}
export async function adminLogoutAction() {
  destroySession();
  redirect("/admin/login");
}
