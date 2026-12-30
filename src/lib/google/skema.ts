import { UNIT } from "@/lib/domain/unit";

const AUDIT = ["dibuat_oleh", "dibuat_pada", "dihapus_pada"];

export const SKEMA: Record<string, string[]> = {
  Pengguna: ["id", "nama", "username", "password_hash", "peran", "unit", "aktif"],
  Unit: ["id", "nama", "aktif"],
  Pegawai: ["id", "nama", "unit", "kategori", "bulan_mulai", "bulan_berakhir"],
  Penempatan: [
    "id",
    "pegawai_id",
    "unit",
    "kategori",
    "bulan_mulai",
    "bulan_berakhir",
    "dihapus_pada",
  ],
  NilaiBantuan: ["id", "kode", "nilai", "diubah_pada"],
  Tarif: ["id", "kategori", "nominal", "berlaku_sejak"],
  Penerimaan: [
    "id",
    "jenis",
    "pegawai_id",
    "nama",
    "unit",
    "tahun_iuran",
    "bulan_iuran",
    "tanggal_terima",
    "nilai",
    "keterangan",
    ...AUDIT,
  ],
  Pengeluaran: [
    "id",
    "pegawai_id",
    "nama_penerima",
    "unit",
    "tanggal",
    "jenis",
    "nilai",
    "keterangan",
    ...AUDIT,
  ],
  Lampiran: [
    "id",
    "pengeluaran_id",
    "drive_file_id",
    "nama_file",
    "diunggah_oleh",
    "diunggah_pada",
  ],
  SaldoAwal: ["id", "tanggal", "nilai", "keterangan"],
  Log: ["waktu", "pengguna", "aksi", "sheet", "baris_id", "nilai_lama", "nilai_baru"],
};

export const ISI_AWAL: Record<string, (string | number)[][]> = {
  Unit: UNIT.map((nama, i) => [i + 1, nama, "ya"]),
  Tarif: [
    [1, "Pegawai", 50000, "2000-01-01"],
    [2, "Eselon I", 100000, "2000-01-01"],
    [3, "Eselon II", 100000, "2000-01-01"],
  ],
};
