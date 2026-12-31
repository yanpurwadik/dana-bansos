"use server";

import { bacaNilai } from "@/lib/domain/impor";
import { revalidatePath } from "next/cache";
import type { Hasil } from "@/app/admin/pegawai/aksi";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { hapusLunak, tabel, tambah, ubah } from "@/lib/data/repo";
import { saldoKini } from "@/lib/data/saldo";
import { daftarOrang } from "@/lib/data/orang";
import { ikutPenempatan } from "@/lib/domain/penempatan";
import { hariIni, rupiah } from "@/lib/domain/iuran";
import { bolehKelola, nilaiSah, tanggalSah } from "@/lib/domain/penerimaan";

const teks = (f: FormData, nama: string) => String(f.get(nama) ?? "").trim();

async function ambil(f: FormData) {
  const p = await wajibAkses("penerimaan");
  const id = teks(f, "id");
  const semua = await tabel("Penerimaan", { segar: true });
  const baris = ikutPenempatan(semua, await daftarOrang()).find((b) => b.id === id);
  return { p, id, baris: baris && bolehKelola(p, baris) ? baris : null };
}

export async function ubahPenerimaan(_: Hasil, f: FormData): Promise<Hasil> {
  const { p, id, baris } = await ambil(f);
  if (!baris) return { pesan: "Data tidak ditemukan atau bukan milik unit Anda." };
  const tanggal_terima = teks(f, "tanggal");
  if (!tanggalSah(tanggal_terima, hariIni())) return { pesan: "Tanggal terima tidak sah." };
  // Nilai iuran mengikuti tarif; hanya bunga bank yang nilainya boleh diubah.
  const nilai =
    baris.jenis === "bunga bank" ? bacaNilai(String(f.get("nilai") ?? "")) : Number(baris.nilai);
  if (!nilaiSah(nilai)) return { pesan: "Nilai harus lebih dari 0." };
  if ((await saldoKini()) + nilai - Number(baris.nilai) < 0) {
    return { pesan: "Ditolak: perubahan ini membuat saldo minus." };
  }
  const { lama, baru } = await ubah("Penerimaan", id, {
    tanggal_terima,
    nilai,
    keterangan: teks(f, "keterangan"),
  });
  await catat(p.nama, "ubah", "Penerimaan", lama, baru);
  revalidatePath("/penerimaan");
  return { pesan: "Perubahan tersimpan." };
}

export async function hapusPenerimaan(_: Hasil, f: FormData): Promise<Hasil> {
  const { p, id, baris } = await ambil(f);
  if (!baris) return { pesan: "Data tidak ditemukan atau bukan milik unit Anda." };
  if (f.get("yakin") !== "ya") return { pesan: "Centang konfirmasi dahulu." };
  if ((await saldoKini()) - Number(baris.nilai) < 0) {
    return { pesan: "Ditolak: dana ini sudah disalurkan, saldo akan minus." };
  }
  const { lama, baru } = await hapusLunak("Penerimaan", id);
  await catat(p.nama, "hapus", "Penerimaan", lama, baru);
  revalidatePath("/penerimaan");
  return { pesan: "Terhapus." };
}

export async function catatBunga(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("penerimaan");
  if (!bolehKelola(p, { unit: "Bank" })) return { pesan: "Hanya untuk unit Bank." };
  const tanggal_terima = teks(f, "tanggal");
  const nilai = bacaNilai(String(f.get("nilai") ?? ""));
  if (!tanggalSah(tanggal_terima, hariIni()) || !nilaiSah(nilai)) {
    return { pesan: "Tanggal atau nilai tidak sah." };
  }
  const baru = await tambah("Penerimaan", [
    {
      jenis: "bunga bank",
      nama: "Bunga bank",
      unit: "Bank",
      tanggal_terima,
      nilai,
      keterangan: teks(f, "keterangan"),
      dibuat_oleh: p.nama,
      dibuat_pada: new Date().toISOString(),
    },
  ]);
  await catat(p.nama, "tambah", "Penerimaan", null, baru);
  revalidatePath("/penerimaan");
  return { pesan: `Bunga bank ${rupiah(nilai)} tersimpan.` };
}
