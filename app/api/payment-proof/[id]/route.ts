import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readPaymentProof } from "@/lib/upload";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const payment = await db.payment.findUnique({
    where: { id: params.id },
    select: { proofUrl: true, order: { select: { userId: true } } },
  });
  if (!payment?.proofUrl) return new NextResponse("Not found", { status: 404 });

  const allowed = session.role === "admin" || (session.role === "user" && payment.order.userId === session.sub);
  if (!allowed) return new NextResponse("Forbidden", { status: 403 });

  if (payment.proofUrl.startsWith("/uploads/")) {
    return NextResponse.redirect(new URL(payment.proofUrl, req.url));
  }
  if (payment.proofUrl.startsWith("http://") || payment.proofUrl.startsWith("https://")) {
    return NextResponse.redirect(payment.proofUrl);
  }

  const blob = await readPaymentProof(payment.proofUrl);
  if (!blob || blob.statusCode !== 200) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(blob.stream, {
    headers: {
      "Content-Type": blob.blob.contentType,
      "Content-Length": String(blob.blob.size),
      "Cache-Control": "private, no-store",
    },
  });
}
