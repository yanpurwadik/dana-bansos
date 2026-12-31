"use server";

import { bacaNilai } from "@/lib/domain/impor";
import { revalidatePath } from "next/cache";
import type { Hasil } from "@/app/admin/pegawai/aksi";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { tabel, tambah, ubah } from "@/lib/data/repo";
import { KATEGORI } from "@/lib/domain/pegawai";

export async function simpanTarif(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const id = String(f.get("id") ?? "");
  const kategori = String(f.get("kategori"));
  const nominal = bacaNilai(String(f.get("nominal") ?? ""));
  const bulan = String(f.get("bulan"));
  if (
    !(KATEGORI as readonly string[]).includes(kategori) ||
    !Number.isSafeInteger(nominal) ||
    !(nominal >= 1000) ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)
  ) {
    return { pesan: "Isian tarif tidak sah. Nilai minimal Rp1.000." };
  }
  const isian = { kategori, nominal, berlaku_sejak: `${bulan}-01` };
  const kembar = (await tabel("Tarif", { segar: true })).some(
    (t) =>
      String(t.id) !== id && t.kategori === kategori && t.berlaku_sejak === isian.berlaku_sejak,
  );
  if (kembar) return { pesan: "Sudah ada tarif untuk jabatan dan bulan itu." };
  if (id) await ubah("Tarif", id, isian);
  else await tambah("Tarif", [isian]);
  await catat(p.nama, id ? "ubah" : "tambah", "Tarif", null, isian);
  revalidatePath("/kriteria");
  return { pesan: "Tarif tersimpan." };
}
