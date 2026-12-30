import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { dataRincian } from "@/lib/data/rincian";
import { keCsv, susunRincian } from "@/lib/domain/rincian";

export async function GET(req: Request) {
  if (!(await penggunaSaatIni())) return new Response("Silakan masuk dahulu.", { status: 401 });
  const q = new URL(req.url).searchParams;
  const sumber = q.get("data") === "pengeluaran" ? "pengeluaran" : "penerimaan";
  const tahun = /^\d{4}$/.test(q.get("tahun") ?? "") ? q.get("tahun")! : "";
  if (!tahun) return new Response("Tahun tidak sah.", { status: 400 });
  const r = susunRincian(sumber, await dataRincian(sumber), {
    tahun,
    unit: q.get("unit") ?? "",
    lengkap: true,
  });
  return new Response(
    keCsv(
      r.judul,
      r.baris.map((b) => b.sel),
    ),
    {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${sumber}-${tahun}.csv"`,
        "Cache-Control": "private, no-store",
      },
    },
  );
}
