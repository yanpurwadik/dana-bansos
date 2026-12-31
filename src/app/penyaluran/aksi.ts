"use server";

import { bacaNilai } from "@/lib/domain/impor";
import { revalidatePath } from "next/cache";
import type { Hasil } from "@/app/admin/pegawai/aksi";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { hapusLunak, tabel, tambah, ubah } from "@/lib/data/repo";
import { saldoKini } from "@/lib/data/saldo";
import { daftarOrang } from "@/lib/data/orang";
import { penempatanPada } from "@/lib/domain/penempatan";
import { hariIni, rupiah } from "@/lib/domain/iuran";
import { nilaiSah, tanggalSah } from "@/lib/domain/penerimaan";
import { nominalTetap, opsiTetap, susunItem } from "@/lib/domain/opsi";
import { jenisDiizinkan } from "@/lib/domain/saldo";

const teks = (f: FormData, nama: string) => String(f.get(nama) ?? "").trim();
const kurang = (saldo: number) => ({ pesan: `Ditolak: saldo tidak cukup (${rupiah(saldo)}).` });
const BENTROK = { pesan: "Ditolak: ada input lain bersamaan dan saldo tidak cukup." };

export type HasilSalur = { pesan: string; nomor: number };

export async function catatPenyaluran(h: HasilSalur, f: FormData): Promise<HasilSalur> {
  const p = await wajibAkses("penyaluran");
  const gagal = (pesan: string) => ({ pesan, nomor: h.nomor });
  const jenis = teks(f, "jenis");
  const tanggal = teks(f, "tanggal");
  if (!jenisDiizinkan(p).includes(jenis)) return gagal("Jenis ini tidak diizinkan.");
  if (!tanggalSah(tanggal, hariIni())) return gagal("Tanggal tidak sah.");

  const pilihan = f.getAll("opsi").map((k) => ({
    kode: String(k),
    nilai: bacaNilai(String(f.get(`nilai-${k}`) ?? "")),
    teks: teks(f, `teks-${k}`),
  }));
  const item = susunItem(jenis, pilihan, nominalTetap(await tabel("NilaiBantuan")));
  if (!item.baris) return gagal(item.alasan);

  const hanyaBank = pilihan.every((x) => x.kode.startsWith("bank-"));
  let penerima = hanyaBank
    ? { pegawai_id: "", nama_penerima: "Bank", unit: "Bank" }
    : { pegawai_id: "", nama_penerima: "-", unit: "" };
  if (jenis !== "Lainnya" || teks(f, "pegawai_id")) {
    const x = (await daftarOrang()).find((o) => o.id === teks(f, "pegawai_id"));
    if (!x) return gagal("Pilih penerima bantuan.");
    const r = penempatanPada(x.riwayat, tanggal.slice(0, 7)) ?? x.riwayat.at(-1);
    penerima = { pegawai_id: x.id, nama_penerima: x.nama, unit: r?.unit ?? "" };
  }
  const total = item.baris.reduce((t, b) => t + b.nilai, 0);
  const saldo = await saldoKini();
  if (total > saldo) return gagal(kurang(saldo).pesan);

  const dibuat_pada = new Date().toISOString();
  const baru = await tambah(
    "Pengeluaran",
    item.baris.map((b) => ({ ...penerima, ...b, tanggal, dibuat_oleh: p.nama, dibuat_pada })),
  );
  // Periksa ulang: bila input bersamaan membuat saldo minus, batalkan catatan ini.
  if ((await saldoKini()) < 0) {
    for (const b of baru) await hapusLunak("Pengeluaran", b.id);
    await catat(p.nama, "batal otomatis", "Pengeluaran", null, baru);
    return gagal(BENTROK.pesan);
  }
  await catat(p.nama, "tambah", "Pengeluaran", null, baru);
  revalidatePath("/penyaluran");
  return {
    pesan: `Tersimpan: ${penerima.nama_penerima}, ${baru.length} baris, ${rupiah(total)}.`,
    nomor: h.nomor + 1,
  };
}

async function ambil(f: FormData) {
  const p = await wajibAkses("penyaluran");
  const id = teks(f, "id");
  const b = (await tabel("Pengeluaran", { segar: true })).find((x) => x.id === id);
  return { p, id, baris: b && jenisDiizinkan(p).includes(String(b.jenis)) ? b : null };
}

export async function ubahPenyaluran(_: Hasil, f: FormData): Promise<Hasil> {
  const { p, id, baris } = await ambil(f);
  if (!baris) return { pesan: "Data tidak ditemukan atau tidak boleh Anda ubah." };
  const tanggal = teks(f, "tanggal");
  const tetap = opsiTetap(baris.jenis, baris.keterangan);
  const nilai = tetap ? Number(baris.nilai) : bacaNilai(String(f.get("nilai") ?? ""));
  const keterangan = tetap ? String(baris.keterangan) : teks(f, "keterangan");
  if (!tanggalSah(tanggal, hariIni()) || !nilaiSah(nilai)) {
    return { pesan: "Tanggal atau nilai tidak sah." };
  }
  if (baris.jenis === "Lainnya" && !keterangan) return { pesan: "Keterangan wajib untuk Lainnya." };
  const tambahan = nilai - Number(baris.nilai);
  const saldo = await saldoKini();
  if (tambahan > 0 && tambahan > saldo) return kurang(saldo);
  const { lama, baru } = await ubah("Pengeluaran", id, { tanggal, nilai, keterangan });
  if (tambahan > 0 && (await saldoKini()) < 0) {
    await ubah("Pengeluaran", id, lama);
    return BENTROK;
  }
  await catat(p.nama, "ubah", "Pengeluaran", lama, baru);
  revalidatePath("/penyaluran");
  return { pesan: "Perubahan tersimpan." };
}

export async function hapusPenyaluran(_: Hasil, f: FormData): Promise<Hasil> {
  const { p, id, baris } = await ambil(f);
  if (!baris) return { pesan: "Data tidak ditemukan atau tidak boleh Anda hapus." };
  if (f.get("yakin") !== "ya") return { pesan: "Centang konfirmasi dahulu." };
  const { lama, baru } = await hapusLunak("Pengeluaran", id);
  await catat(p.nama, "hapus", "Pengeluaran", lama, baru);
  revalidatePath("/penyaluran");
  return { pesan: "Terhapus." };
}
