"use server";

import { revalidatePath } from "next/cache";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { tabel, tambah } from "@/lib/data/repo";
import { daftarOrang } from "@/lib/data/orang";
import { hariIni, rupiah, susunIuran } from "@/lib/domain/iuran";
import type { Tarif } from "@/lib/domain/tarif";

export async function bayarIuran(_: string, f: FormData): Promise<string> {
  const p = await wajibAkses("penerimaan");
  if (p.peran === "bendahara") return "Iuran dicatat oleh Operator unit.";
  const id = String(f.get("pegawai_id") ?? "");
  const pegawai = (await daftarOrang(true)).find((o) => o.id === id);
  if (!pegawai) return "Pilih pegawai dahulu.";

  const tahun = Number(f.get("tahun"));
  const tanggal = String(f.get("tanggal") ?? "");
  const sudah = new Set(
    (await tabel("Penerimaan", { segar: true }))
      .filter((b) => b.pegawai_id === id && Number(b.tahun_iuran) === tahun)
      .map((b) => Number(b.bulan_iuran)),
  );
  const hasil = susunIuran({
    pegawai,
    tahun,
    awal: Number(f.get("awal")),
    akhir: Number(f.get("akhir")),
    tanggal,
    tarif: (await tabel("Tarif")) as unknown as Tarif[],
    sudah,
    kini: hariIni(),
  });
  if (!hasil.baris) return hasil.alasan;
  if (p.peran === "operator" && hasil.baris.some((b) => b.unit !== p.unit)) {
    return "Pada sebagian bulan itu pegawai tidak berada di unit Anda.";
  }

  const baru = await tambah(
    "Penerimaan",
    hasil.baris.map((b) => ({
      ...b,
      jenis: "iuran",
      pegawai_id: id,
      nama: pegawai.nama,
      tanggal_terima: tanggal,
      dibuat_oleh: p.nama,
      dibuat_pada: new Date().toISOString(),
    })),
  );
  await catat(p.nama, "tambah", "Penerimaan", null, baru);
  revalidatePath("/penerimaan");
  const total = hasil.baris.reduce((t, b) => t + b.nilai, 0);
  return `Tersimpan: ${pegawai.nama}, ${baru.length} bulan, ${rupiah(total)}.`;
}
