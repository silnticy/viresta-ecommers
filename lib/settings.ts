import { db } from "./db";
export const DEFAULT_SETTINGS = {
  storeName: "VIRESTA Freshmart", storeEmail: "halo@viresta.id", storePhone: "6281234567890",
  storeAddress: "Jl. Raya Segar No. 1, Jakarta", bankName: "BCA", bankAccount: "1234567890", bankHolder: "PT Viresta Segar Indonesia",
};
export type Settings = typeof DEFAULT_SETTINGS;
export async function getSettings(): Promise<Settings> {
  const rows = await db.setting.findMany();
  const s: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) s[r.key] = r.value;
  return s as Settings;
}
