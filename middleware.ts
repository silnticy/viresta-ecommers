import { NextResponse, type NextRequest } from "next/server";
// Lapisan pertama: tolak akses /admin tanpa cookie sesi. Verifikasi role penuh dilakukan di requireAdmin().
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !req.cookies.get("viresta_session")) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*"] };
