"use client";
import { uploadProofAction } from "@/actions/order";
import { ActionForm, SubmitButton } from "./ui";
export function ProofForm({ orderId }: { orderId: string }) {
  return (
    <ActionForm action={uploadProofAction.bind(null, orderId)} className="space-y-3">
      <input type="file" name="proof" accept="image/jpeg,image/png,image/webp" required className="input" />
      <SubmitButton>Kirim Bukti Pembayaran</SubmitButton>
    </ActionForm>
  );
}
