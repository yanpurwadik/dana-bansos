export type Opsi = {
  kode: string;
  label: string;
  nilai?: number; // nominal tetap; kosong berarti diisi manual
  ketik?: boolean; // keterangan diketik sendiri
  satu?: string; // opsi dalam kelompok yang sama hanya boleh satu
};

const lain = (kode: string): Opsi => ({ kode, label: "Lainnya", ketik: true });

export const KATEGORI_OPSI: Record<string, Opsi[]> = {
  "Pelepasan purna bakti": [{ kode: "purna", label: "Pemberian uang", nilai: 6_500_000 }],
  Pernikahan: [{ kode: "nikah-bunga", label: "Karangan bunga pernikahan" }, lain("nikah-lain")],
  Melahirkan: [
    { kode: "lahir-1", label: "Melahirkan anak ke-1", nilai: 300_000, satu: "anak" },
    { kode: "lahir-2", label: "Melahirkan anak ke-2", nilai: 300_000, satu: "anak" },
  ],
  "Sakit dirawat (pegawai)": [
    { kode: "rawat", label: "Dirawat minimal 3 hari 2 malam", nilai: 2_000_000 },
    lain("rawat-lain"),
  ],
  "Sakit dirawat (keluarga pegawai)": [
    { kode: "rawat-anak", label: "Rawat inap anak pegawai", nilai: 1_000_000 },
    { kode: "rawat-istri", label: "Rawat inap istri pegawai", nilai: 1_000_000 },
    { kode: "rawat-suami", label: "Rawat inap suami pegawai", nilai: 1_000_000 },
    lain("rawat-kel-lain"),
  ],
  Kedukaan: [
    { kode: "duka-pegawai", label: "Pegawai meninggal dunia", nilai: 5_000_000, satu: "duka" },
    {
      kode: "duka-keluarga",
      label: "Anggota keluarga meninggal dunia",
      nilai: 2_000_000,
      satu: "duka",
    },
    { kode: "duka-bunga", label: "Karangan bunga duka cita" },
    lain("duka-lain"),
  ],
  "Bantuan COVID-19": [{ kode: "covid", label: "Bantuan COVID-19" }, lain("covid-lain")],
  Pengobatan: [
    { kode: "obat-pegawai", label: "Pengobatan pegawai", nilai: 2_000_000 },
    { kode: "obat-keluarga", label: "Pengobatan suami/istri/anak", nilai: 1_000_000 },
    lain("obat-lain"),
  ],
  "Biaya perbankan": [
    { kode: "bank-rekening", label: "Biaya admin rekening" },
    { kode: "bank-kartu", label: "Biaya admin kartu" },
    { kode: "bank-pph", label: "PPh" },
    lain("bank-lain"),
  ],
  Lainnya: [lain("lainnya")],
};

export type Nominal = Record<string, number>;

/** Nominal tetap terbaru: perubahan Administrator menimpa bawaan. */
export function nominalTetap(perubahan: { kode?: unknown; nilai?: unknown }[]): Nominal {
  const hasil: Nominal = {};
  for (const o of Object.values(KATEGORI_OPSI).flat()) if (o.nilai) hasil[o.kode] = o.nilai;
  for (const p of perubahan) if (String(p.kode) in hasil) hasil[String(p.kode)] = Number(p.nilai);
  return hasil;
}

export const opsiTetap = (jenis: unknown, keterangan: unknown) =>
  Boolean(KATEGORI_OPSI[String(jenis)]?.some((o) => o.nilai && o.label === keterangan));

export type Pilihan = { kode: string; nilai: number; teks: string };

/** Satu pilihan menjadi satu baris pengeluaran. */
export function susunItem(jenis: string, pilihan: Pilihan[], tetap: Nominal) {
  const tolak = (alasan: string) => ({ alasan, baris: undefined });
  const opsi = KATEGORI_OPSI[jenis];
  if (!opsi || !pilihan.length) return tolak("Pilih minimal satu keterangan.");
  const kelompok = new Set<string>();
  const baris: { jenis: string; keterangan: string; nilai: number }[] = [];
  for (const p of pilihan) {
    const o = opsi.find((x) => x.kode === p.kode);
    if (!o) return tolak("Pilihan tidak sesuai jenis bantuan.");
    if (o.satu) {
      if (kelompok.has(o.satu)) return tolak("Pilih salah satu saja untuk kelompok itu.");
      kelompok.add(o.satu);
    }
    const nilai = o.nilai ? tetap[o.kode] : p.nilai;
    const keterangan = o.ketik ? p.teks.trim().slice(0, 200) : o.label;
    if (!keterangan) return tolak("Keterangan Lainnya wajib diketik.");
    if (!Number.isSafeInteger(nilai) || nilai <= 0) return tolak(`Nilai "${o.label}" belum diisi.`);
    baris.push({ jenis, keterangan, nilai });
  }
  return { baris, alasan: undefined };
}
