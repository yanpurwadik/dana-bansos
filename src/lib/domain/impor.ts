import { kunciNama, uraiCsv } from "./pegawai";
import { BIAYA_BANK, JENIS_BANTUAN } from "./saldo";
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
  pegawai: Record<string, unknown>[];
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
  const orang = new Map(k.pegawai.map((p) => [kunciNama(p as { nama: string; unit: string }), p]));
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
      const jenis = [...JENIS_BANTUAN, ...BIAYA_BANK].find(
        (j) => j.toLowerCase() === sel.jenis.toLowerCase(),
      );
      if (!jenis) return tolak(`jenis "${sel.jenis}" tidak dikenal`);
      const bank = BIAYA_BANK.includes(jenis);
      if (!bank && (!sel.nama_penerima || !unit)) return tolak("nama penerima atau unit tidak sah");
      const nama = bank ? "Bank" : sel.nama_penerima;
      const u = bank ? "Bank" : unit!;
      data = {
        pegawai_id: String(orang.get(kunciNama({ nama, unit: u }))?.id ?? ""),
        nama_penerima: nama,
        unit: u,
        tanggal,
        jenis,
        nilai,
        keterangan: sel.keterangan,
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
      const p = unit && orang.get(kunciNama({ nama: sel.nama.replace(/\s+/g, " "), unit }));
      if (!p) return tolak(`pegawai "${sel.nama}" di unit "${sel.unit}" belum terdaftar`);
      const tahun = Number(sel.tahun_iuran);
      const bulan = bacaDaftarBulan(sel.bulan_iuran);
      if (!Number.isInteger(tahun) || tahun < 2000 || !bulan) {
        return tolak("tahun atau bulan iuran tidak sah (contoh bulan: 3, 1-6, atau 1,3,5)");
      }
      // nilai = total yang dibayar pada baris itu, dibagi rata per bulan.
      const perBulan = nilai / bulan.length;
      for (const b of bulan) {
        const periode = `${tahun}-${String(b).padStart(2, "0")}`;
        if (
          periode < String(p.bulan_mulai) ||
          (p.bulan_berakhir && periode > String(p.bulan_berakhir))
        ) {
          return tolak(`bulan ${b} di luar masa iuran pegawai`);
        }
        if (bulan.length > 1 && perBulan !== tarifBerlaku(k.tarif, String(p.kategori), periode)) {
          return tolak(`nilai harus total seluruh bulan (${bulan.length} bulan x tarif)`);
        }
        daftar.push({
          jenis: "iuran",
          pegawai_id: String(p.id),
          nama: String(p.nama),
          unit: unit!,
          tahun_iuran: tahun,
          bulan_iuran: b,
          tanggal_terima: tanggal,
          nilai: perBulan,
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
