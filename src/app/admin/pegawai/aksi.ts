"use server";

import { revalidatePath } from "next/cache";
import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel, tambah, ubah, type Baris } from "@/lib/data/repo";
import { kunciNama, KATEGORI, periksa, periksaImpor, type Pegawai } from "@/lib/domain/pegawai";

export type Hasil = { pesan: string; rincian?: string[] };

const catat = (pengguna: string, aksi: string, sheet: string, lama: unknown, baru: unknown) =>
  tambah("Log", [
    {
      waktu: new Date().toISOString(),
      pengguna,
      aksi,
      sheet,
      nilai_lama: lama ? JSON.stringify(lama) : "",
      nilai_baru: JSON.stringify(baru).slice(0, 40000),
    },
  ]);

const dari = (f: FormData): Pegawai => ({
  nama: String(f.get("nama") ?? ""),
  unit: String(f.get("unit") ?? ""),
  kategori: String(f.get("kategori") ?? ""),
  bulan_mulai: String(f.get("bulan_mulai") ?? ""),
  bulan_berakhir: String(f.get("bulan_berakhir") ?? ""),
});

export async function impor(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const berkas = f.get("berkas");
  if (!(berkas instanceof File) || !berkas.size) return { pesan: "Pilih berkas CSV dahulu." };
  const ada = new Set(
    (await tabel("Pegawai", { segar: true })).map((b) => kunciNama(b as Baris & Pegawai)),
  );
  const { sah, ditolak } = periksaImpor(await berkas.text(), ada);
  if (sah.length) {
    await tambah("Pegawai", sah);
    await catat(p.nama, "impor", "Pegawai", null, sah);
  }
  revalidatePath("/admin/pegawai");
  return { pesan: `${sah.length} tersimpan, ${ditolak.length} ditolak.`, rincian: ditolak };
}

export async function simpan(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const h = periksa(dari(f));
  if ("alasan" in h) return { pesan: h.alasan };
  const id = String(f.get("id") ?? "");
  const kembar = (await tabel("Pegawai", { segar: true })).some(
    (b) => b.id !== id && kunciNama(b as Baris & Pegawai) === kunciNama(h.data),
  );
  if (kembar) return { pesan: "Pegawai dengan nama dan unit itu sudah ada." };
  if (id) {
    const { lama, baru } = await ubah("Pegawai", id, h.data);
    await catat(p.nama, "ubah", "Pegawai", lama, baru);
  } else {
    await tambah("Pegawai", [h.data]);
    await catat(p.nama, "tambah", "Pegawai", null, h.data);
  }
  revalidatePath("/admin/pegawai");
  return { pesan: "Tersimpan." };
}

export async function tambahTarif(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const kategori = String(f.get("kategori"));
  const nominal = Number(f.get("nominal"));
  const berlaku_sejak = `${f.get("bulan")}-01`;
  if (
    !(KATEGORI as readonly string[]).includes(kategori) ||
    !Number.isSafeInteger(nominal) ||
    nominal <= 0 ||
    !/^\d{4}-(0[1-9]|1[0-2])-01$/.test(berlaku_sejak)
  ) {
    return { pesan: "Isian tarif tidak sah." };
  }
  await tambah("Tarif", [{ kategori, nominal, berlaku_sejak }]);
  await catat(p.nama, "tambah", "Tarif", null, { kategori, nominal, berlaku_sejak });
  revalidatePath("/admin/pegawai");
  return { pesan: "Tarif tersimpan." };
}
