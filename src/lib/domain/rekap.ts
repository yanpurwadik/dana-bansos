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
