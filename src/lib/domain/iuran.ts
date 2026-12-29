import { penempatanPada, type Orang } from "./penempatan";
import { tarifBerlaku, type Tarif } from "./tarif";

export const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const hariIni = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

export const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

type Permintaan = {
  pegawai: Orang;
  tahun: number;
  awal: number;
  akhir: number;
  tanggal: string;
  tarif: Tarif[];
  sudah: Set<number>;
  kini: string;
};

export function susunIuran(p: Permintaan) {
  const tolak = (alasan: string) => ({ alasan, baris: undefined });
  if (!Number.isInteger(p.tahun) || p.tahun < 2000 || p.tahun > 2100)
    return tolak("Tahun tidak sah.");
  if (
    ![p.awal, p.akhir].every((b) => Number.isInteger(b) && b >= 1 && b <= 12) ||
    p.akhir < p.awal
  ) {
    return tolak("Rentang bulan tidak sah.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.tanggal) || p.tanggal > p.kini) {
    return tolak("Tanggal terima tidak boleh kosong atau di masa depan.");
  }
  const baris: { tahun_iuran: number; bulan_iuran: number; nilai: number; unit: string }[] = [];
  for (let b = p.awal; b <= p.akhir; b++) {
    const bulan = `${p.tahun}-${String(b).padStart(2, "0")}`;
    const label = `${BULAN[b - 1]} ${p.tahun}`;
    const r = penempatanPada(p.pegawai.riwayat, bulan);
    if (!r) return tolak(`${label} di luar masa iuran pegawai ini.`);
    if (p.sudah.has(b)) return tolak(`Iuran ${label} sudah dibayar.`);
    const nilai = tarifBerlaku(p.tarif, r.kategori, bulan);
    if (nilai === null) return tolak(`Tarif untuk ${label} belum diatur.`);
    baris.push({ tahun_iuran: p.tahun, bulan_iuran: b, nilai, unit: r.unit });
  }
  return { baris, alasan: undefined };
}
