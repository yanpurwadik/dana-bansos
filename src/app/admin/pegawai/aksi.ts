"use server";

import { revalidatePath } from "next/cache";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { daftarOrang } from "@/lib/data/orang";
import { hapusLunak, tambah, ubah } from "@/lib/data/repo";
import { bertabrakan, bulanSebelum, namaKunci } from "@/lib/domain/penempatan";
import { KATEGORI, periksa, periksaImpor, type Pegawai } from "@/lib/domain/pegawai";

export type Hasil = { pesan: string; rincian?: string[] };

const dari = (f: FormData): Pegawai => ({
  nama: String(f.get("nama") ?? ""),
  unit: String(f.get("unit") ?? ""),
  kategori: String(f.get("kategori") ?? ""),
  bulan_mulai: String(f.get("bulan_mulai") ?? ""),
  bulan_berakhir: String(f.get("bulan_berakhir") ?? ""),
});

async function tambahPenempatan(pegawai_id: string, d: Pegawai) {
  const { unit, kategori, bulan_mulai, bulan_berakhir } = d;
  return tambah("Penempatan", [{ pegawai_id, unit, kategori, bulan_mulai, bulan_berakhir }]);
}

export async function impor(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const berkas = f.get("berkas");
  if (!(berkas instanceof File) || !berkas.size) return { pesan: "Pilih berkas CSV dahulu." };
  const ada = await daftarOrang(true);
  const { sah, ditolak } = periksaImpor(await berkas.text(), ada);
  if (sah.length) {
    const id = new Map(ada.map((o) => [namaKunci(o.nama), o.id]));
    const baru = sah.filter((d) => !id.has(namaKunci(d.nama)));
    const unik = [...new Map(baru.map((d) => [namaKunci(d.nama), d.nama])).values()];
    if (unik.length) {
      const dibuat = await tambah(
        "Pegawai",
        unik.map((nama) => ({ nama })),
      );
      dibuat.forEach((b) => id.set(namaKunci(b.nama), String(b.id)));
    }
    await tambah(
      "Penempatan",
      sah.map(({ nama, ...d }) => ({ ...d, pegawai_id: id.get(namaKunci(nama))! })),
    );
    await catat(p.nama, "impor", "Penempatan", null, sah);
  }
  revalidatePath("/admin/pegawai");
  return {
    pesan: `${sah.length} penempatan tersimpan, ${ditolak.length} ditolak.`,
    rincian: ditolak,
  };
}

export async function simpan(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const pegawaiId = String(f.get("pegawai_id") ?? "");
  const id = String(f.get("id") ?? "");
  const orang = await daftarOrang(true);
  const lama = orang.find((o) => o.id === pegawaiId);
  const h = periksa({ ...dari(f), nama: lama?.nama ?? dari(f).nama });
  if ("alasan" in h) return { pesan: h.alasan };

  if (!lama) {
    if (orang.some((o) => namaKunci(o.nama) === namaKunci(h.data.nama))) {
      return { pesan: "Nama sudah ada. Gunakan tombol Mutasi pada pegawai tersebut." };
    }
    const [baru] = await tambah("Pegawai", [{ nama: h.data.nama }]);
    await tambahPenempatan(String(baru.id), h.data);
  } else {
    // Penempatan lama yang masih terbuka ditutup sebulan sebelum mutasi.
    const terbuka = id
      ? undefined
      : lama.riwayat.find((r) => !r.bulan_berakhir && r.bulan_mulai < h.data.bulan_mulai);
    const lain = lama.riwayat.filter((r) => r !== terbuka && (!id || r.id !== id));
    if (lain.some((r) => bertabrakan(r, h.data))) {
      return { pesan: "Periode bertabrakan dengan penempatan lain." };
    }
    const { unit, kategori, bulan_mulai, bulan_berakhir } = h.data;
    const isian = { unit, kategori, bulan_mulai, bulan_berakhir };
    if (id === lama.id) await tambahPenempatan(lama.id, h.data);
    else if (id) await ubah("Penempatan", id, isian);
    else {
      if (terbuka?.id && terbuka.id !== lama.id) {
        await ubah("Penempatan", terbuka.id, { bulan_berakhir: bulanSebelum(bulan_mulai) });
      } else if (terbuka) {
        // Data lama tanpa riwayat: simpan dulu penempatan asalnya.
        await tambahPenempatan(lama.id, {
          ...terbuka,
          nama: lama.nama,
          bulan_berakhir: bulanSebelum(bulan_mulai),
        });
      }
      await tambahPenempatan(lama.id, h.data);
    }
  }
  await catat(p.nama, id ? "ubah" : "tambah", "Penempatan", lama, h.data);
  revalidatePath("/admin/pegawai");
  return { pesan: "Tersimpan." };
}

export async function hapusPenempatan(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const id = String(f.get("id") ?? "");
  if (f.get("yakin") !== "ya") return { pesan: "Centang konfirmasi dahulu." };
  const { lama, baru } = await hapusLunak("Penempatan", id);
  await catat(p.nama, "hapus", "Penempatan", lama, baru);
  revalidatePath("/admin/pegawai");
  return { pesan: "Terhapus." };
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
