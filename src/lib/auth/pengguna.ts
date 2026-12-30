import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { tabel } from "@/lib/data/repo";
import { env } from "@/lib/google/client";
import { bacaSesi, bolehBuka, type Area, type Peran } from "./inti";

export const COOKIE = "sesi";

export function kunciSesi(): string {
  const k = env("SESSION_SECRET");
  if (k.length < 32) throw new Error("SESSION_SECRET minimal 32 karakter");
  return k;
}

/** Peran dan status akun selalu dibaca dari data, bukan dari cookie. */
export async function penggunaSaatIni() {
  const token = (await cookies()).get(COOKIE)?.value;
  const id = token ? bacaSesi(token, kunciSesi()) : null;
  if (!id) return null;
  const p = (await tabel("Pengguna")).find((b) => b.id === id && b.aktif === "ya");
  // Akun operator "Bank" sudah dihapus; urusan bank ditangani Bendahara.
  if (!p || (p.peran === "operator" && p.unit === "Bank")) return null;
  return { id, nama: String(p.nama), peran: p.peran as Peran, unit: String(p.unit) };
}

/** Wajib dipanggil di setiap halaman dan API yang dilindungi. */
export async function wajibAkses(area: Area) {
  const p = await penggunaSaatIni();
  if (!p) redirect("/login");
  if (!bolehBuka(p.peran, p.unit, area)) redirect("/?ditolak=1");
  return p;
}
