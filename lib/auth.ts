import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

export const COOKIE = "viresta_session";
export type Session = { sub: string; role: "user" | "admin" };

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET belum diatur di .env");
  return new TextEncoder().encode(s);
};

export async function createSession(s: Session) {
  const token = await new SignJWT({ role: s.role }).setProtectedHeader({ alg: "HS256" })
    .setSubject(s.sub).setExpirationTime("7d").sign(secret());
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

export async function getSession(): Promise<Session | null> {
  const t = cookies().get(COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    if (!payload.sub) return null;
    return { sub: payload.sub, role: payload.role === "admin" ? "admin" : "user" };
  } catch { return null; }
}

export async function getUser() {
  const s = await getSession();
  if (!s || s.role !== "user") return null;
  return db.user.findUnique({ where: { id: s.sub }, select: { id: true, name: true, email: true, phone: true } });
}
export async function requireUser() {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}
export async function getAdmin() {
  const s = await getSession();
  if (!s || s.role !== "admin") return null;
  return db.admin.findUnique({ where: { id: s.sub }, select: { id: true, name: true, email: true } });
}
export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) redirect("/admin/login");
  return a;
}
export function destroySession() { cookies().delete(COOKIE); }
