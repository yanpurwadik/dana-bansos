import { KATEGORI_OPSI } from "./opsi";

type Bernilai = { nilai?: unknown }[];

const jumlah = (b: Bernilai) => b.reduce((t, x) => t + (Number(x.nilai) || 0), 0);

export const hitungSaldo = (awal: Bernilai, masuk: Bernilai, keluar: Bernilai) =>
  jumlah(awal) + jumlah(masuk) - jumlah(keluar);

/** Nama lama tetap dikenali agar data yang sudah tercatat tidak hilang. */
export const BIAYA_BANK = [
  "Biaya perbankan",
  "Biaya admin kartu",
  "Biaya admin rekening",
  "Biaya admin kartu dan rekening",
];

export const JENIS_BANTUAN = Object.keys(KATEGORI_OPSI).filter((j) => !BIAYA_BANK.includes(j));

/** Bendahara dan Admin mencatat semua jenis; Operator Bank hanya biaya bank. */
export function jenisDiizinkan(p: { peran: string; unit: string }): string[] {
  if (p.peran === "admin" || p.peran === "bendahara") return [...JENIS_BANTUAN, ...BIAYA_BANK];
  return p.peran === "operator" && p.unit === "Bank" ? BIAYA_BANK : [];
}
