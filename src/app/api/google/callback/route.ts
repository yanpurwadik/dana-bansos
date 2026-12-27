import { type NextRequest } from "next/server";
import { mintaToken } from "@/lib/google/client";
import { siapkanPenyimpanan } from "@/lib/google/setup";
import { stateSah } from "@/lib/google/state";

const aman = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const halaman = (isi: string, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">${isi}`,
    {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    },
  );

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const state = q.get("state") ?? "";
  const code = q.get("code");
  const rahasia = process.env.SETUP_SECRET ?? "";
  if (process.env.GOOGLE_REFRESH_TOKEN || rahasia.length < 16) {
    return halaman("Penyiapan tidak aktif.", 403);
  }
  if (!code || state !== req.cookies.get("state")?.value || !stateSah(state, rahasia)) {
    return halaman("Sesi penyiapan tidak sah. Ulangi dari /setup/google.", 400);
  }
  try {
    const token = await mintaToken({
      code,
      grant_type: "authorization_code",
      redirect_uri: `${req.nextUrl.origin}/api/google/callback`,
    });
    if (!token.refresh_token) throw new Error("Google tidak memberi refresh token. Ulangi.");
    const nilai = {
      GOOGLE_REFRESH_TOKEN: token.refresh_token,
      ...(await siapkanPenyimpanan(token.access_token)),
    };
    const baris = Object.entries(nilai)
      .map(([k, v]) => `<p><b>${k}</b><br><input readonly size="80" value="${aman(v)}"></p>`)
      .join("");
    return halaman(
      `<h1>Berhasil</h1><p>Salin ketiga nilai ini ke Environment Variables di Vercel, lalu Redeploy. Halaman ini hanya tampil sekali. Jangan difoto atau dibagikan.</p>${baris}`,
    );
  } catch (e) {
    return halaman(`Gagal: ${aman(e instanceof Error ? e.message : String(e))}`, 502);
  }
}
