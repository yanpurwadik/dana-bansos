"use server";

import { revalidatePath } from "next/cache";
import type { Hasil } from "@/app/admin/pegawai/aksi";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { tabel, tambah, ubah } from "@/lib/data/repo";
import { daftarOrang } from "@/lib/data/orang";
import { saldoKini } from "@/lib/data/saldo";
import { hariIni, rupiah } from "@/lib/domain/iuran";
import { bacaNilai, periksaImporLama, type Sasaran } from "@/lib/domain/impor";
import type { Tarif } from "@/lib/domain/tarif";
import { tanggalSah } from "@/lib/domain/penerimaan";

export async function simpanSaldoAwal(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const tanggal = String(f.get("tanggal") ?? "");
  const mentah = String(f.get("nilai") ?? "");
  const nilai = mentah.trim() === "0" ? 0 : bacaNilai(mentah);
  if (!tanggalSah(tanggal, hariIni()) || !(nilai >= 0)) return { pesan: "Isian tidak sah." };
  const lama = (await tabel("SaldoAwal", { segar: true }))[0];
  if ((await saldoKini()) - Number(lama?.nilai ?? 0) + nilai < 0) {
    return { pesan: "Ditolak: saldo akan minus." };
  }
  const isian = { tanggal, nilai, keterangan: String(f.get("keterangan") ?? "") };
  if (lama) await ubah("SaldoAwal", lama.id, isian);
  else await tambah("SaldoAwal", [isian]);
  await catat(p.nama, lama ? "ubah" : "tambah", "SaldoAwal", lama, isian);
  revalidatePath("/admin/impor");
  return { pesan: `Saldo awal ${rupiah(nilai)} tersimpan.` };
}

export async function imporLama(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const sasaran: Sasaran = f.get("sasaran") === "Pengeluaran" ? "Pengeluaran" : "Penerimaan";
  const berkas = f.get("berkas");
  if (!(berkas instanceof File) || !berkas.size) return { pesan: "Pilih berkas CSV dahulu." };
  const awal = (await tabel("SaldoAwal", { segar: true }))[0];
  if (!awal) return { pesan: "Isi saldo awal dahulu." };
  const { sah, salah, dilewati } = periksaImporLama(sasaran, await berkas.text(), {
    pegawai: await daftarOrang(),
    ada: await tabel(sasaran),
    kini: hariIni(),
    mulai: String(awal.tanggal),
    tarif: (await tabel("Tarif")) as unknown as Tarif[],
  });
  const total = sah.reduce((t, b) => t + Number(b.nilai), 0);
  const ringkas = `${sah.length} baris baru (${rupiah(total)}), ${dilewati} sudah ada, ${salah.length} salah.`;
  if (f.get("mode") !== "simpan") return { pesan: `Pratinjau: ${ringkas}`, rincian: salah };
  if (salah.length && f.get("lewati") !== "ya")
    return { pesan: `Belum disimpan. Perbaiki dahulu. ${ringkas}`, rincian: salah };
  if (!sah.length) return { pesan: "Tidak ada baris baru." };
  const dibuat_pada = new Date().toISOString();
  await tambah(
    sasaran,
    sah.map((b) => ({ ...b, dibuat_oleh: `Impor: ${p.nama}`, dibuat_pada })),
  );
  await catat(p.nama, "impor", sasaran, null, { baris: sah.length, total });
  revalidatePath("/admin/impor");
  const saldo = await saldoKini();
  return { pesan: `Tersimpan: ${ringkas} Saldo sekarang ${rupiah(saldo)}.` };
}
