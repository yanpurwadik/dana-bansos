import { uraiCsv } from "./pegawai";
import { namaKunci, penempatanPada, type Orang } from "./penempatan";
import { samakanJenis } from "./jenis";
import { rupiah } from "./iuran";
import { tanggalSah } from "./penerimaan";
import { tarifBerlaku, type Tarif } from "./tarif";
import { UNIT } from "./unit";

export const JUDUL_IMPOR = {
  Penerimaan: "jenis;nama;unit;tahun_iuran;bulan_iuran;tanggal_terima;nilai;keterangan",
  Pengeluaran: "tanggal;jenis;nama_penerima;unit;nilai;keterangan",
};
export type Sasaran = keyof typeof JUDUL_IMPOR;
type Data = Record<string, string | number>;

/** 2026-01-31 atau 31/01/2026. */
export function bacaTanggal(s: string): string {
  const m = s.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : s.trim();
}

/** Menerima 50000, 50.000, atau Rp50.000,00. Selain itu NaN. */
export function bacaNilai(s: string): number {
  const b = s.replace(/rp|\s/gi, "").replace(/,00$/, "");
  return /^(\d+|\d{1,3}(\.\d{3})+)$/.test(b) ? Number(b.replace(/\./g, "")) : NaN;
}

/** "3", "1-6", "1,3,5" atau gabungannya. null bila tidak sah atau ada bulan ganda. */
export function bacaDaftarBulan(s: string): number[] | null {
  const hasil: number[] = [];
  for (const bagian of s
    .replace(/\s|/g, "")
    .replace(/s\.?d\.?/gi, "-")
    .split(",")) {
    const m = bagian.match(/^(\d{1,2})(?:-(\d{1,2}))?$/);
    if (!m) return null;
    const awal = Number(m[1]);
    const akhir = Number(m[2] ?? m[1]);
    if (awal < 1 || akhir > 12 || akhir < awal) return null;
    for (let b = awal; b <= akhir; b++) hasil.push(b);
  }
  return new Set(hasil).size === hasil.length ? hasil : null;
}

function kunci(s: Sasaran, d: Data) {
  const k =
    s === "Pengeluaran"
      ? [d.tanggal, d.jenis, d.nama_penerima, d.unit, d.nilai, d.keterangan]
      : d.jenis === "iuran"
        ? [d.pegawai_id, d.tahun_iuran, d.bulan_iuran]
        : [d.tanggal_terima, d.jenis, d.nilai, d.keterangan];
  return k
    .map((v) => String(v ?? ""))
    .join("|")
    .toLowerCase();
}

type Konteks = {
  pegawai: Orang[];
  ada: Data[];
  kini: string;
  mulai: string; // tanggal saldo awal
  tarif: Tarif[];
};

export function periksaImporLama(sasaran: Sasaran, teks: string, k: Konteks) {
  const [judul = [], ...baris] = uraiCsv(teks);
  const sah: Data[] = [];
  const salah: string[] = [];
  let dilewati = 0;
  if (judul.map((j) => j.trim().toLowerCase()).join(";") !== JUDUL_IMPOR[sasaran]) {
    return { sah, salah: [`Baris judul harus: ${JUDUL_IMPOR[sasaran]}`], dilewati };
  }
  const orang = new Map(k.pegawai.map((p) => [namaKunci(p.nama), p]));
  const sisa = new Map<string, number>();
  for (const d of k.ada) sisa.set(kunci(sasaran, d), (sisa.get(kunci(sasaran, d)) ?? 0) + 1);
  const bulanDiFile = new Set<string>();

  baris.forEach((b, i) => {
    if (b.every((x) => !x.trim())) return;
    const sel = Object.fromEntries(
      judul.map((j, n) => [j.trim().toLowerCase(), (b[n] ?? "").trim()]),
    );
    const tolak = (alasan: string) => salah.push(`Baris ${i + 2}: ${alasan}`);
    const masuk = sasaran === "Penerimaan";
    const tanggal = bacaTanggal(sel[masuk ? "tanggal_terima" : "tanggal"]);
    const nilai = bacaNilai(sel.nilai);
    const unit = UNIT.find((u) => u.toLowerCase() === sel.unit.toLowerCase());
    if (!tanggalSah(tanggal, k.kini)) return tolak("tanggal tidak sah atau di masa depan");
    if (k.mulai && tanggal < k.mulai) return tolak("tanggal sebelum tanggal saldo awal");
    if (!(nilai > 0)) return tolak("nilai tidak sah");

    let data: Data;
    const daftar: Data[] = [];
    if (!masuk) {
      const j = samakanJenis(sel.jenis, sel.keterangan);
      const jenis = j.jenis;
      if (!jenis) return tolak(`jenis "${sel.jenis}" tidak dikenal`);
      const tanpaPenerima = jenis === "Lainnya" && !sel.nama_penerima;
      if (!tanpaPenerima && (!sel.nama_penerima || (jenis !== "Lainnya" && !unit))) {
        return tolak("nama penerima atau unit tidak sah");
      }
      const bank = j.bank || /admin|pph/i.test(sel.keterangan);
      const nama = tanpaPenerima ? (bank ? "Bank" : "-") : sel.nama_penerima;
      const u = tanpaPenerima ? (bank ? "Bank" : "") : (unit ?? "");
      data = {
        pegawai_id: orang.get(namaKunci(nama))?.id ?? "",
        nama_penerima: nama,
        unit: u,
        tanggal,
        jenis,
        nilai,
        keterangan: j.keterangan,
      };
    } else if (sel.jenis.toLowerCase() === "bunga bank") {
      data = {
        jenis: "bunga bank",
        nama: "Bunga bank",
        unit: "Bank",
        tanggal_terima: tanggal,
        nilai,
        keterangan: sel.keterangan,
      };
    } else if (sel.jenis.toLowerCase() === "iuran") {
      if (k.pegawai.filter((x) => namaKunci(x.nama) === namaKunci(sel.nama)).length > 1) {
        return tolak(`data pegawai "${sel.nama}" ganda; sisakan satu di sheet Pegawai`);
      }
      const p = orang.get(namaKunci(sel.nama));
      if (!p) return tolak(`pegawai "${sel.nama}" belum terdaftar`);
      const tahun = Number(sel.tahun_iuran);
      const bulan = bacaDaftarBulan(sel.bulan_iuran);
      if (!Number.isInteger(tahun) || tahun < 2000 || !bulan) {
        return tolak("tahun atau bulan iuran tidak sah (contoh bulan: 3, 1-6, atau 1,3,5)");
      }
      // nilai = total yang dibayar pada baris itu.
      const rincian: { bulan: number; unit: string; kategori: string; tarif: number }[] = [];
      for (const b of bulan) {
        const periode = `${tahun}-${String(b).padStart(2, "0")}`;
        const r = penempatanPada(p.riwayat, periode);
        if (!r) return tolak(`bulan ${b}/${tahun} di luar masa iuran pegawai`);
        const t = tarifBerlaku(k.tarif, r.kategori, periode);
        if (bulan.length > 1 && t === null) return tolak(`tarif ${r.kategori} belum diatur`);
        rincian.push({ bulan: b, unit: r.unit, kategori: r.kategori, tarif: t ?? 0 });
      }
      const seharusnya = rincian.reduce((n, x) => n + x.tarif, 0);
      if (bulan.length > 1 && nilai !== seharusnya) {
        const arti = rincian.map((x) => `${x.bulan}/${tahun} ${x.kategori} ${rupiah(x.tarif)}`);
        return tolak(
          `nilai ${rupiah(nilai)} tidak sama dengan total menurut riwayat ${p.nama}, ` +
            `yaitu ${rupiah(seharusnya)} (${arti.join("; ")})`,
        );
      }
      for (const x of rincian) {
        daftar.push({
          jenis: "iuran",
          pegawai_id: p.id,
          nama: p.nama,
          unit: x.unit,
          tahun_iuran: tahun,
          bulan_iuran: x.bulan,
          tanggal_terima: tanggal,
          nilai: bulan.length > 1 ? x.tarif : nilai,
          keterangan: sel.keterangan,
        });
      }
      if (daftar.some((d) => bulanDiFile.has(kunci(sasaran, d)))) {
        return tolak("bulan iuran ganda di berkas");
      }
      daftar.forEach((d) => bulanDiFile.add(kunci(sasaran, d)));
      data = daftar[0];
    } else return tolak('jenis harus "iuran" atau "bunga bank"');

    // Baris yang sudah ada di data tidak diimpor lagi.
    for (const d of daftar.length ? daftar : [data]) {
      const n = sisa.get(kunci(sasaran, d)) ?? 0;
      if (n > 0) {
        sisa.set(kunci(sasaran, d), n - 1);
        dilewati++;
      } else sah.push(d);
    }
  });
  return { sah, salah, dilewati };
}
