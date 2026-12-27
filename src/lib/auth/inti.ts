import { createHmac, randomBytes, scryptSync } from "node:crypto";
import { sama } from "@/lib/google/state";

export type Peran = "admin" | "bendahara" | "operator";
export type Area = "penerimaan" | "penyaluran" | "admin";

export function bolehBuka(peran: Peran, unit: string, area: Area): boolean {
  if (peran === "admin") return true;
  if (area === "penerimaan") return peran === "operator";
  if (area === "penyaluran")
    return peran === "bendahara" || (peran === "operator" && unit === "Bank");
  return false;
}

export function buatHash(sandi: string, garam = randomBytes(16).toString("hex")): string {
  return `${garam}:${scryptSync(sandi, garam, 32).toString("hex")}`;
}

export function cocokSandi(sandi: string, hash: string): boolean {
  const [garam] = hash.split(":");
  return Boolean(garam) && sama(buatHash(sandi, garam), hash);
}

const ttd = (isi: string, kunci: string) =>
  createHmac("sha256", kunci).update(isi).digest("base64url");

export function buatSesi(id: string, kunci: string, sampai: number): string {
  const isi = Buffer.from(JSON.stringify({ id, sampai })).toString("base64url");
  return `${isi}.${ttd(isi, kunci)}`;
}

export function bacaSesi(token: string, kunci: string, kini = Date.now()): string | null {
  const [isi, tanda] = token.split(".");
  if (!isi || !tanda || !sama(tanda, ttd(isi, kunci))) return null;
  const { id, sampai } = JSON.parse(Buffer.from(isi, "base64url").toString());
  return kini < sampai ? String(id) : null;
}
