import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { unggah } from "@/lib/data/drive";
import { catat } from "@/lib/data/log";
import { tabel, tambah } from "@/lib/data/repo";
import { jenisBerkas, MAKS_LAMPIRAN } from "@/lib/domain/lampiran";
import { jenisDiizinkan } from "@/lib/domain/saldo";

const jawab = (pesan: string, status = 200) => Response.json({ pesan }, { status });

export async function POST(req: Request) {
  const p = await penggunaSaatIni();
  if (!p) return jawab("Silakan masuk dahulu.", 401);
  const f = await req.formData();
  const id = String(f.get("pengeluaran_id") ?? "");
  const baris = (await tabel("Pengeluaran", { segar: true })).find((b) => b.id === id);
  if (!baris || !jenisDiizinkan(p).includes(String(baris.jenis))) {
    return jawab("Anda tidak boleh menambah lampiran di sini.", 403);
  }
  const berkas = f.get("berkas");
  if (!(berkas instanceof File) || !berkas.size) return jawab("Pilih berkas dahulu.", 400);
  if (berkas.size > MAKS_LAMPIRAN) return jawab("Berkas melebihi 4 MB.", 413);
  const isi = new Uint8Array(await berkas.arrayBuffer());
  const jenis = jenisBerkas(isi);
  if (!jenis) return jawab("Hanya JPG, PNG, atau PDF.", 415);
  try {
    const nama_file = berkas.name.replace(/[^\w. -]/g, "_").slice(-100);
    const [baru] = await tambah("Lampiran", [
      {
        pengeluaran_id: id,
        drive_file_id: await unggah(nama_file, jenis, isi),
        nama_file,
        diunggah_oleh: p.nama,
        diunggah_pada: new Date().toISOString(),
      },
    ]);
    await catat(p.nama, "tambah", "Lampiran", null, baru);
    return jawab("Lampiran tersimpan.");
  } catch (e) {
    console.error(e);
    return jawab("Gagal menyimpan lampiran. Coba lagi.", 502);
  }
}
