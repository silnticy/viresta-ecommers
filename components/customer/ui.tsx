"use client";
import { useFormState, useFormStatus } from "react-dom";
import { useState, useTransition } from "react";
import { ShoppingCart, Minus, Plus, Trash2 } from "lucide-react";
import { addToCartAction, setCartQtyAction } from "@/actions/cart";
import type { ActionState } from "@/types";

export function SubmitButton({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={className}>{pending ? "Memproses..." : children}</button>;
}

/** Form generik: menampilkan pesan error/sukses dari server action. */
export function ActionForm({ action, children, className }: { action: (s: ActionState, fd: FormData) => Promise<ActionState>; children: React.ReactNode; className?: string }) {
  const [state, formAction] = useFormState(action, undefined);
  return (
    <form action={formAction} className={className}>
      {children}
      {state?.error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">{state.ok}</p>}
    </form>
  );
}

export function ConfirmButton({ onConfirm, children, message = "Yakin?", className = "btn-danger" }: { onConfirm: () => Promise<unknown>; children: React.ReactNode; message?: string; className?: string }) {
  const [pending, start] = useTransition();
  return <button type="button" disabled={pending} className={className} onClick={() => { if (confirm(message)) start(async () => { await onConfirm(); }); }}>{children}</button>;
}

export function AddToCartButton({ productId, disabled, withQty }: { productId: string; disabled?: boolean; withQty?: boolean }) {
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<{ t: string; err: boolean } | null>(null);
  const [pending, start] = useTransition();
  const add = () => start(async () => {
    const r = await addToCartAction(productId, qty);
    if (r) setMsg({ t: r.error ?? r.ok ?? "", err: !!r.error });
  });
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {withQty && (
          <div className="flex items-center rounded-full border border-neutral-300 bg-white">
            <button type="button" className="p-2" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Kurangi"><Minus size={16} /></button>
            <span className="w-8 text-center text-sm font-semibold">{qty}</span>
            <button type="button" className="p-2" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Tambah"><Plus size={16} /></button>
          </div>
        )}
        <button type="button" onClick={add} disabled={disabled || pending} className="btn flex-1"><ShoppingCart size={16} />{disabled ? "Stok habis" : pending ? "..." : "Tambah"}</button>
      </div>
      {msg && <p className={`text-xs ${msg.err ? "text-red-600" : "text-brand-700"}`}>{msg.t}</p>}
    </div>
  );
}

export function CartQty({ itemId, qty, max }: { itemId: string; qty: number; max: number }) {
  const [pending, start] = useTransition();
  const set = (n: number) => start(async () => { await setCartQtyAction(itemId, n); });
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-full border border-neutral-300 bg-white">
        <button disabled={pending} className="p-2" onClick={() => set(qty - 1)} aria-label="Kurangi"><Minus size={14} /></button>
        <span className="w-8 text-center text-sm font-semibold">{qty}</span>
        <button disabled={pending || qty >= max} className="p-2 disabled:opacity-30" onClick={() => set(qty + 1)} aria-label="Tambah"><Plus size={14} /></button>
      </div>
      <button disabled={pending} onClick={() => set(0)} className="p-2 text-red-600" aria-label="Hapus"><Trash2 size={16} /></button>
    </div>
  );
}
