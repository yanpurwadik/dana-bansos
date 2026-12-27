import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { unduh } from "@/lib/data/drive";
import { tabel } from "@/lib/data/repo";

/** Semua petugas yang login boleh membuka lampiran; pengunjung tidak. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await penggunaSaatIni())) return new Response("Silakan masuk dahulu.", { status: 401 });
  const { id } = await params;
  const lampiran = (await tabel("Lampiran")).find((b) => b.id === id);
  if (!lampiran) return new Response("Tidak ditemukan.", { status: 404 });
  const res = await unduh(String(lampiran.drive_file_id));
  if (!res.ok) return new Response("Berkas tidak bisa dibuka.", { status: 502 });
  return new Response(res.body, {
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${lampiran.nama_file}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
