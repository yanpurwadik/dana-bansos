"use server";

import { bacaNilai } from "@/lib/domain/impor";
import { revalidatePath } from "next/cache";
import type { Hasil } from "@/app/admin/pegawai/aksi";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { tambah } from "@/lib/data/repo";
import { rupiah } from "@/lib/domain/iuran";
import { nominalTetap } from "@/lib/domain/opsi";

export async function ubahNominal(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const kode = String(f.get("kode"));
  const nilai = bacaNilai(String(f.get("nilai") ?? ""));
  if (!(kode in nominalTetap([])) || !Number.isSafeInteger(nilai) || nilai <= 0) {
    return { pesan: "Isian tidak sah." };
  }
  await tambah("NilaiBantuan", [{ kode, nilai, diubah_pada: new Date().toISOString() }]);
  await catat(p.nama, "ubah", "NilaiBantuan", null, { kode, nilai });
  revalidatePath("/kriteria");
  return { pesan: `Tersimpan: ${rupiah(nilai)}.` };
}
