import { tabel, tambah } from "@/lib/data/repo";
import { sama } from "@/lib/google/state";

export async function POST(req: Request) {
  const rahasia = process.env.SETUP_SECRET ?? "";
  const kunci = String((await req.formData()).get("kunci") ?? "");
  if (rahasia.length < 16 || !sama(kunci, rahasia)) {
    return new Response("Kata kunci salah atau SETUP_SECRET belum diisi.", { status: 403 });
  }
  try {
    const waktu = new Date().toISOString();
    await tambah("Log", [{ waktu, pengguna: "sistem", aksi: "uji tulis", sheet: "Log" }]);
    const ada = (await tabel("Log", { segar: true })).some((b) => b.waktu === waktu);
    return new Response(
      ada ? "Berhasil: data tertulis dan terbaca." : "Gagal: data tidak terbaca.",
    );
  } catch (e) {
    console.error(e);
    return new Response("Gagal menulis. Lihat Logs di Vercel.", { status: 502 });
  }
}
