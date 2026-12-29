import { bertabrakan, namaKunci, type Orang } from "./penempatan";
import { UNIT_PEGAWAI } from "./unit";

export const KATEGORI = ["Pegawai", "Eselon I", "Eselon II"] as const;
export const JUDUL_CSV = "nama;unit;kategori;bulan_mulai;bulan_berakhir";

export type Pegawai = {
  nama: string;
  unit: string;
  kategori: string;
  bulan_mulai: string;
  bulan_berakhir: string;
};

/** CSV dengan pemisah ; atau , (ditentukan dari baris judul) dan dukungan tanda kutip. */
export function uraiCsv(teks: string): string[][] {
  const bersih = teks.replace(/^\uFEFF/, "");
  const pemisah = bersih.split("\n")[0].includes(";") ? ";" : ",";
  const hasil: string[][] = [];
  let baris: string[] = [];
  let sel = "";
  let kutip = false;
  for (let i = 0; i < bersih.length; i++) {
    const c = bersih[i];
    if (kutip) {
      if (c !== '"') sel += c;
      else if (bersih[i + 1] === '"') sel += bersih[++i];
      else kutip = false;
    } else if (c === '"') kutip = true;
    else if (c === pemisah) {
      baris.push(sel);
      sel = "";
    } else if (c === "\n") {
      hasil.push([...baris, sel]);
      baris = [];
      sel = "";
    } else if (c !== "\r") sel += c;
  }
  if (sel || baris.length) hasil.push([...baris, sel]);
  return hasil;
}

/** Menerima 2027-01 atau 01/2027. Mengembalikan null bila tidak sah. */
export function bacaBulan(isi: string): string | null {
  const a = isi.trim().match(/^(\d{4})-(\d{1,2})$/);
  const b = isi.trim().match(/^(\d{1,2})\/(\d{4})$/);
  const [tahun, bulan] = a ? [a[1], a[2]] : b ? [b[2], b[1]] : ["", ""];
  return tahun && +bulan >= 1 && +bulan <= 12 ? `${tahun}-${bulan.padStart(2, "0")}` : null;
}

const cari = (daftar: readonly string[], isi: string) =>
  daftar.find((d) => d.toLowerCase() === isi.trim().toLowerCase());

export function periksa(m: Pegawai): { data: Pegawai } | { alasan: string } {
  const nama = m.nama.trim().replace(/\s+/g, " ");
  const unit = cari(UNIT_PEGAWAI, m.unit);
  const kategori = cari(KATEGORI, m.kategori);
  const mulai = bacaBulan(m.bulan_mulai);
  const akhir = m.bulan_berakhir.trim() ? bacaBulan(m.bulan_berakhir) : "";
  if (!nama) return { alasan: "nama kosong" };
  if (!unit) return { alasan: `unit "${m.unit}" tidak dikenal` };
  if (!kategori) return { alasan: `kategori "${m.kategori}" tidak dikenal` };
  if (!mulai) return { alasan: "bulan mulai harus berbentuk 2027-01" };
  if (akhir === null || (akhir && akhir < mulai)) return { alasan: "bulan berakhir tidak sah" };
  return { data: { nama, unit, kategori, bulan_mulai: mulai, bulan_berakhir: akhir } };
}

export function periksaImpor(teks: string, ada: Orang[]) {
  const [judul = [], ...baris] = uraiCsv(teks);
  const sah: Pegawai[] = [];
  const ditolak: string[] = [];
  if (judul.map((j) => j.trim().toLowerCase()).join(";") !== JUDUL_CSV) {
    return { sah, ditolak: [`Baris judul harus: ${JUDUL_CSV}`] };
  }
  const riwayat = new Map(ada.map((o) => [namaKunci(o.nama), [...o.riwayat]]));
  baris.forEach((b, i) => {
    if (b.every((s) => !s.trim())) return;
    const [nama = "", unit = "", kategori = "", bulan_mulai = "", bulan_berakhir = ""] = b;
    const h = periksa({ nama, unit, kategori, bulan_mulai, bulan_berakhir });
    if ("alasan" in h) return ditolak.push(`Baris ${i + 2}: ${h.alasan}`);
    const lalu = riwayat.get(namaKunci(h.data.nama)) ?? [];
    const bentrok = lalu.find((r) => bertabrakan(r, h.data));
    if (bentrok) {
      return ditolak.push(
        `Baris ${i + 2}: periode ${h.data.nama} bertabrakan dengan penempatan di ${bentrok.unit}`,
      );
    }
    riwayat.set(namaKunci(h.data.nama), [...lalu, h.data]);
    sah.push(h.data);
  });
  return { sah, ditolak };
}
