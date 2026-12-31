import { randomUUID } from "node:crypto";
import { GalatGoogle } from "@/lib/google/client";
import { samakanJenis } from "@/lib/domain/jenis";
import { SKEMA } from "@/lib/google/skema";
import { sheets } from "./sheets";

export type Nilai = string | number;
export type Baris = Record<string, Nilai>;
type Isi = Record<string, Nilai[][]>;

const UMUR_CACHE = 30_000;
// Cache berlaku per instance server. Pemeriksaan penting (mis. saldo) harus memakai segar = true.
let cache: { isi: Isi; waktu: number } | null = null;

export const kosongkanCache = () => {
  cache = null;
};

function kolom(nama: string): string[] {
  const k = SKEMA[nama];
  if (!k) throw new Error(`Sheet ${nama} tidak dikenal`);
  return k;
}

/** Membuat sheet yang ditambahkan oleh versi aplikasi yang lebih baru. */
async function buatSheetBaru(nama: string[]) {
  const info = await sheets<{ sheets: { properties: { title: string } }[] }>(
    "?fields=sheets.properties.title",
  );
  const ada = new Set(info.sheets.map((s) => s.properties.title));
  for (const title of nama.filter((n) => !ada.has(n))) {
    await sheets(":batchUpdate", {
      method: "POST",
      body: JSON.stringify({ requests: [{ addSheet: { properties: { title } } }] }),
    });
    await sheets(`/values/${title}!A1?valueInputOption=RAW`, {
      method: "PUT",
      body: JSON.stringify({ values: [SKEMA[title]] }),
    });
  }
}

async function bacaSemua(segar: boolean): Promise<Isi> {
  if (!segar && cache && Date.now() - cache.waktu < UMUR_CACHE) return cache.isi;
  const nama = Object.keys(SKEMA);
  const q = new URLSearchParams({ valueRenderOption: "UNFORMATTED_VALUE" });
  nama.forEach((n) => q.append("ranges", n));
  const ambil = () => sheets<{ valueRanges: { values?: Nilai[][] }[] }>(`/values:batchGet?${q}`);
  const data = await ambil().catch(async (e) => {
    if (!(e instanceof GalatGoogle) || e.status !== 400) throw e;
    await buatSheetBaru(nama);
    return ambil();
  });
  const isi: Isi = Object.fromEntries(nama.map((n, i) => [n, data.valueRanges[i].values ?? []]));
  cache = { isi, waktu: Date.now() };
  return isi;
}

/** Baris data beserta nomor barisnya di spreadsheet. Kolom dicocokkan lewat judul. */
async function bernomor(nama: string, segar: boolean) {
  const [judul = [], ...baris] = (await bacaSemua(segar))[nama];
  const hilang = kolom(nama).filter((k) => !judul.includes(k));
  if (hilang.length) throw new Error(`Kolom hilang di sheet ${nama}: ${hilang.join(", ")}`);
  return baris
    .map((b, i) => ({
      nomor: i + 2,
      mentah: b,
      judul: judul.map(String),
      data: Object.fromEntries(judul.map((k, j) => [String(k), b[j] ?? ""])) as Baris,
    }))
    .filter((r) => r.mentah.some((v) => v !== ""));
}

export async function tabel(
  nama: string,
  opsi: { segar?: boolean; termasukDihapus?: boolean } = {},
) {
  kolom(nama);
  let semua = (await bernomor(nama, opsi.segar ?? false)).map((r) => r.data);
  if (nama === "Pengeluaran") {
    semua = semua.map((b) => {
      const s = samakanJenis(b.jenis, b.keterangan);
      return { ...b, jenis: s.jenis ?? b.jenis, keterangan: s.keterangan };
    });
  }
  return opsi.termasukDihapus ? semua : semua.filter((b) => !b.dihapus_pada);
}

/** RAW: isian pengguna tidak pernah dijalankan sebagai rumus. */
export async function tambah(nama: string, daftar: Baris[]): Promise<Baris[]> {
  const k = kolom(nama);
  const lengkap = daftar.map((b) => (k.includes("id") ? { ...b, id: b.id ?? randomUUID() } : b));
  // Urutan mengikuti judul di spreadsheet, bukan urutan di kode.
  const judul = (await bacaSemua(false))[nama][0].map(String);
  try {
    await sheets(`/values/${nama}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
      method: "POST",
      body: JSON.stringify({ values: lengkap.map((b) => judul.map((j) => b[j] ?? "")) }),
    });
  } finally {
    kosongkanCache();
  }
  return lengkap;
}

export async function ubah(nama: string, id: Nilai, isian: Baris) {
  const r = (await bernomor(nama, true)).find((x) => String(x.data.id) === String(id));
  if (!r) throw new Error(`Data ${id} tidak ditemukan di ${nama}`);
  const baru: Baris = { ...r.data, ...isian, id: r.data.id };
  try {
    await sheets(`/values/${nama}!A${r.nomor}?valueInputOption=RAW`, {
      method: "PUT",
      body: JSON.stringify({ values: [r.judul.map((j) => baru[j] ?? "")] }),
    });
  } finally {
    kosongkanCache();
  }
  return { lama: r.data, baru };
}

export async function hapusLunak(nama: string, id: Nilai) {
  if (!kolom(nama).includes("dihapus_pada")) throw new Error(`${nama} tidak mendukung hapus`);
  return ubah(nama, id, { dihapus_pada: new Date().toISOString() });
}

/** Mengosongkan baris. Baris kosong diabaikan saat dibaca. */
export async function hapusBaris(nama: string, id: Nilai) {
  const r = (await bernomor(nama, true)).find((x) => String(x.data.id) === String(id));
  if (!r) throw new Error(`Data ${id} tidak ditemukan di ${nama}`);
  try {
    await sheets(`/values/${nama}!A${r.nomor}?valueInputOption=RAW`, {
      method: "PUT",
      body: JSON.stringify({ values: [r.judul.map(() => "")] }),
    });
  } finally {
    kosongkanCache();
  }
}
