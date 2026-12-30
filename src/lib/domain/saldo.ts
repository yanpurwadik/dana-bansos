import { KATEGORI_OPSI } from "./opsi";

type Bernilai = { nilai?: unknown }[];

const jumlah = (b: Bernilai) => b.reduce((t, x) => t + (Number(x.nilai) || 0), 0);

export const hitungSaldo = (awal: Bernilai, masuk: Bernilai, keluar: Bernilai) =>
  jumlah(awal) + jumlah(masuk) - jumlah(keluar);

export const JENIS_BANTUAN = Object.keys(KATEGORI_OPSI);

/** Hanya Bendahara dan Admin yang mencatat pengeluaran. */
export function jenisDiizinkan(p: { peran: string; unit: string }): string[] {
  return p.peran === "admin" || p.peran === "bendahara" ? JENIS_BANTUAN : [];
}
