export type Penempatan = {
  id?: string;
  unit: string;
  kategori: string;
  bulan_mulai: string;
  bulan_berakhir: string;
};

export type Orang = { id: string; nama: string; riwayat: Penempatan[] };

export const penempatanPada = (riwayat: Penempatan[], bulan: string) =>
  riwayat.find((r) => r.bulan_mulai <= bulan && (!r.bulan_berakhir || bulan <= r.bulan_berakhir));

export const bertabrakan = (a: Penempatan, b: Penempatan) =>
  a.bulan_mulai <= (b.bulan_berakhir || "9999-12") &&
  b.bulan_mulai <= (a.bulan_berakhir || "9999-12");

export function bulanSebelum(bulan: string): string {
  const [t, b] = bulan.split("-").map(Number);
  return b === 1 ? `${t - 1}-12` : `${t}-${String(b - 1).padStart(2, "0")}`;
}

export const namaKunci = (nama: unknown) => String(nama).trim().replace(/\s+/g, " ").toLowerCase();

type Baris = Record<string, unknown>;

export function susunOrang(pegawai: Baris[], penempatan: Baris[]): Orang[] {
  return pegawai.map((p) => {
    const riwayat = penempatan.filter((r) => r.pegawai_id === p.id) as unknown as Penempatan[];
    // Data yang dibuat sebelum ada riwayat menyimpan unit langsung di sheet Pegawai.
    const asal = p as unknown as Penempatan;
    // Tetap dipakai selama belum digantikan riwayat pada periode yang sama.
    const lama = p.unit && !riwayat.some((r) => bertabrakan(r, asal)) ? [asal] : [];
    return {
      id: String(p.id),
      nama: String(p.nama),
      riwayat: [...riwayat, ...lama].sort((a, b) => a.bulan_mulai.localeCompare(b.bulan_mulai)),
    };
  });
}

/** Unit sebuah iuran mengikuti penempatan pada bulan iurannya. */
export function ikutPenempatan<T extends Baris>(baris: T[], orang: Orang[]): T[] {
  const peta = new Map(orang.map((o) => [o.id, o.riwayat]));
  return baris.map((b) => {
    if (b.jenis !== "iuran") return b;
    const bulan = `${b.tahun_iuran}-${String(b.bulan_iuran).padStart(2, "0")}`;
    const r = penempatanPada(peta.get(String(b.pegawai_id)) ?? [], bulan);
    return r ? { ...b, unit: r.unit } : b;
  });
}

/** Masih bertugas (di unit tersebut, bila disebut) pada bulan ini atau sesudahnya. */
export const masihAktif = (riwayat: Penempatan[], bulanKini: string, unit?: string) =>
  riwayat.some(
    (r) => (!r.bulan_berakhir || r.bulan_berakhir >= bulanKini) && (!unit || r.unit === unit),
  );
