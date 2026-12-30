import { penempatanPada, type Orang } from "./penempatan";
import { tarifBerlaku, type Tarif } from "./tarif";

type Baris = Record<string, unknown>;

/**
 * Kapasitas = tarif tiap bulan aktif semua pegawai unit pada tahun itu.
 * Masuk = iuran untuk bulan iuran tahun itu (kapan pun dibayar).
 */
export function kekuatanDonasi(
  tahun: string,
  units: readonly string[],
  orang: Orang[],
  tarif: Tarif[],
  penerimaan: Baris[],
) {
  const hasil = units.map((unit) => ({ unit, kapasitas: 0, masuk: 0 }));
  const cari = (unit: unknown) => hasil.find((h) => h.unit === unit);
  for (const o of orang) {
    for (let b = 1; b <= 12; b++) {
      const bulan = `${tahun}-${String(b).padStart(2, "0")}`;
      const r = penempatanPada(o.riwayat, bulan);
      const h = r && cari(r.unit);
      if (h) h.kapasitas += tarifBerlaku(tarif, r.kategori, bulan) ?? 0;
    }
  }
  for (const b of penerimaan) {
    const h = b.jenis === "iuran" && String(b.tahun_iuran) === tahun ? cari(b.unit) : undefined;
    if (h) h.masuk += Number(b.nilai) || 0;
  }
  return hasil.map((h) => ({ ...h, persen: h.kapasitas ? (h.masuk / h.kapasitas) * 100 : null }));
}
