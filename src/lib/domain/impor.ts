import { kunciNama, uraiCsv } from "./pegawai";
import { BIAYA_BANK, JENIS_BANTUAN } from "./saldo";
import { tanggalSah } from "./penerimaan";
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
      const bulan = Number(sel.bulan_iuran);
      const periode = `${tahun}-${String(bulan).padStart(2, "0")}`;
      if (!Number.isInteger(tahun) || !Number.isInteger(bulan) || bulan < 1 || bulan > 12) {
        return tolak("tahun atau bulan iuran tidak sah (bulan diisi 1 sampai 12)");
      }
      if (
        periode < String(p.bulan_mulai) ||
        (p.bulan_berakhir && periode > String(p.bulan_berakhir))
      ) {
        return tolak("bulan di luar masa iuran pegawai");
      }
      data = {
        jenis: "iuran",
        pegawai_id: String(p.id),
        nama: String(p.nama),
        unit: unit!,
        tahun_iuran: tahun,
        bulan_iuran: bulan,
        tanggal_terima: tanggal,
        nilai,
        keterangan: sel.keterangan,
      };
      if (bulanDiFile.has(kunci(sasaran, data))) return tolak("bulan iuran ganda di berkas");
      bulanDiFile.add(kunci(sasaran, data));
    } else return tolak('jenis harus "iuran" atau "bunga bank"');

    // Baris yang sudah ada di data tidak diimpor lagi.
    const n = sisa.get(kunci(sasaran, data)) ?? 0;
    if (n > 0) {
      sisa.set(kunci(sasaran, data), n - 1);
      dilewati++;
    } else sah.push(data);
  });
  return { sah, salah, dilewati };
}
