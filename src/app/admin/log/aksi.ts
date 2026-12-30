"use server";

import { revalidatePath } from "next/cache";
import type { Hasil } from "@/app/admin/pegawai/aksi";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { daftarOrang } from "@/lib/data/orang";
import { tabel, ubah } from "@/lib/data/repo";
import { saldoKini } from "@/lib/data/saldo";
import { bertabrakan, type Penempatan } from "@/lib/domain/penempatan";

export async function pulihkan(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const sheet = String(f.get("sheet"));
  const id = String(f.get("id"));
  if (!["Penerimaan", "Pengeluaran", "Penempatan"].includes(sheet)) return { pesan: "Tidak sah." };
  const semua = await tabel(sheet, { segar: true, termasukDihapus: true });
  const b = semua.find((x) => x.id === id && x.dihapus_pada);
  if (!b) return { pesan: "Data tidak ditemukan." };
  const aktif = semua.filter((x) => !x.dihapus_pada);

  if (sheet === "Pengeluaran" && Number(b.nilai) > (await saldoKini())) {
    return { pesan: "Ditolak: saldo tidak cukup." };
  }
  if (
    b.jenis === "iuran" &&
    aktif.some(
      (x) =>
        x.pegawai_id === b.pegawai_id &&
        x.tahun_iuran === b.tahun_iuran &&
        x.bulan_iuran === b.bulan_iuran,
    )
  ) {
    return { pesan: "Ditolak: bulan iuran itu sudah dibayar ulang." };
  }
  if (sheet === "Penempatan") {
    const riwayat = (await daftarOrang()).find((o) => o.id === b.pegawai_id)?.riwayat ?? [];
    if (riwayat.some((r) => bertabrakan(r, b as unknown as Penempatan))) {
      return { pesan: "Ditolak: periode bertabrakan dengan penempatan yang ada." };
    }
  }
  const { lama, baru } = await ubah(sheet, id, { dihapus_pada: "" });
  await catat(p.nama, "pulihkan", sheet, lama, baru);
  revalidatePath("/admin/log");
  return { pesan: "Dipulihkan." };
}
