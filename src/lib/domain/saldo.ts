type Bernilai = { nilai?: unknown }[];

const jumlah = (b: Bernilai) => b.reduce((t, x) => t + (Number(x.nilai) || 0), 0);

export const hitungSaldo = (awal: Bernilai, masuk: Bernilai, keluar: Bernilai) =>
  jumlah(awal) + jumlah(masuk) - jumlah(keluar);

export const BIAYA_BANK = [
  "Biaya admin kartu",
  "Biaya admin rekening",
  "Biaya admin kartu dan rekening",
];

export const JENIS_BANTUAN = [
  "Pelepasan purna bakti",
  "Pernikahan",
  "Melahirkan",
  "Kedukaan",
  "Pengobatan",
  "Sakit dirawat (pegawai)",
  "Sakit dirawat (keluarga pegawai)",
  "Lainnya",
];

/** Bendahara dan Admin mencatat semua jenis; Operator Bank hanya biaya bank. */
export function jenisDiizinkan(p: { peran: string; unit: string }): string[] {
  if (p.peran === "admin" || p.peran === "bendahara") return [...JENIS_BANTUAN, ...BIAYA_BANK];
  return p.peran === "operator" && p.unit === "Bank" ? BIAYA_BANK : [];
}
