import { KATEGORI_OPSI } from "./opsi";

/** Nama lama yang sudah tersimpan atau masih ada di berkas impor. */
const LAMA: Record<string, string> = {
  "sakit dirawat (keluarga pegawai)": "Sakit Dirawat (Anggota Keluarga)",
  "biaya perbankan": "Lainnya",
  "biaya admin kartu": "Lainnya",
  "biaya admin rekening": "Lainnya",
  "biaya admin kartu dan rekening": "Lainnya",
};

export function samakanJenis(jenis: unknown, keterangan: unknown) {
  const s = String(jenis).trim();
  const bank = s.toLowerCase().startsWith("biaya ");
  const baru =
    LAMA[s.toLowerCase()] ??
    Object.keys(KATEGORI_OPSI).find((j) => j.toLowerCase() === s.toLowerCase());
  return {
    jenis: baru,
    bank,
    // Biaya bank lama tanpa keterangan memakai nama jenisnya agar tetap terbaca.
    keterangan: String(keterangan ?? "") || (bank ? s : ""),
  };
}
