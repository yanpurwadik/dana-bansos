type Baris = Record<string, unknown>;

const jumlah = (b: Baris[]) => b.reduce((t, x) => t + (Number(x.nilai) || 0), 0);

/** Basis kas: saldo awal tahun N = saldo awal + seluruh transaksi sebelum 1 Januari N. */
export function ringkasTahun(tahun: string, awal: Baris[], masuk: Baris[], keluar: Baris[]) {
  const mulai = `${tahun}-01-01`;
  const akhir = `${tahun}-12-31`;
  const sebelum = (b: Baris[], k: string) => jumlah(b.filter((x) => String(x[k]) < mulai));
  const dalam = (b: Baris[], k: string) =>
    jumlah(b.filter((x) => String(x[k]) >= mulai && String(x[k]) <= akhir));
  const modal = jumlah(awal.filter((x) => String(x.tanggal) <= akhir));
  const saldoAwal = modal + sebelum(masuk, "tanggal_terima") - sebelum(keluar, "tanggal");
  const penerimaan = dalam(masuk, "tanggal_terima");
  const pengeluaran = dalam(keluar, "tanggal");
  return { saldoAwal, penerimaan, pengeluaran, saldoAkhir: saldoAwal + penerimaan - pengeluaran };
}

/** Basis bulan iuran: satu baris per pegawai dan unit. */
export function tabelIuran(tahun: string, penerimaan: Baris[]) {
  const hasil = new Map<string, { nama: string; unit: string; bulan: number[]; total: number }>();
  for (const b of penerimaan) {
    if (b.jenis !== "iuran" || String(b.tahun_iuran) !== tahun) continue;
    const kunci = `${b.pegawai_id}|${b.unit}`;
    const r = hasil.get(kunci) ?? {
      nama: String(b.nama),
      unit: String(b.unit),
      bulan: Array<number>(12).fill(0),
      total: 0,
    };
    r.bulan[Number(b.bulan_iuran) - 1] += Number(b.nilai);
    r.total += Number(b.nilai);
    hasil.set(kunci, r);
  }
  return [...hasil.values()].sort(
    (a, b) => a.unit.localeCompare(b.unit) || a.nama.localeCompare(b.nama),
  );
}

const nol = () => Array<number>(12).fill(0);
export const total = (a: number[]) => a.reduce((t, n) => t + n, 0);

/** Basis kas: per unit, per bulan transaksi. Semua grafik dan rekap memakai angka ini. */
export function rekapKas(tahun: string, masuk: Baris[], keluar: Baris[], units: readonly string[]) {
  const baris = units.map((unit) => ({ unit, masuk: nol(), keluar: nol() }));
  const isi = (data: Baris[], kolom: string, arah: "masuk" | "keluar") => {
    for (const b of data) {
      const tanggal = String(b[kolom]);
      if (!tanggal.startsWith(`${tahun}-`)) continue;
      let r = baris.find((x) => x.unit === b.unit);
      // Unit yang tidak dikenal tetap ditampilkan agar total tidak berbeda.
      if (!r)
        baris.push((r = { unit: String(b.unit || "Tanpa unit"), masuk: nol(), keluar: nol() }));
      r[arah][Number(tanggal.slice(5, 7)) - 1] += Number(b.nilai) || 0;
    }
  };
  isi(masuk, "tanggal_terima", "masuk");
  isi(keluar, "tanggal", "keluar");
  return baris;
}

export function perJenis(tahun: string, keluar: Baris[]) {
  const hasil = new Map<string, number>();
  for (const b of keluar) {
    if (!String(b.tanggal).startsWith(`${tahun}-`)) continue;
    hasil.set(String(b.jenis), (hasil.get(String(b.jenis)) ?? 0) + (Number(b.nilai) || 0));
  }
  return [...hasil].sort((a, b) => b[1] - a[1]);
}

/** Orang unik yang membayar iuran untuk tahun tersebut (menurut bulan iuran). */
export function jumlahDonatur(tahun: string, penerimaan: Baris[], unit = "") {
  return new Set(
    penerimaan
      .filter((b) => b.jenis === "iuran" && String(b.tahun_iuran) === tahun)
      .filter((b) => !unit || b.unit === unit)
      .map((b) => b.pegawai_id),
  ).size;
}

/** Pencarian sebagian nama, tanpa membedakan huruf besar dan kecil. */
export const cariNama = <T extends { nama: string }>(daftar: T[], cari: string) => {
  const kata = cari.trim().toLowerCase();
  return kata ? daftar.filter((b) => b.nama.toLowerCase().includes(kata)) : daftar;
};
