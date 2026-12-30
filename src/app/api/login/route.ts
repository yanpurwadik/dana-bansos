import { NextResponse, type NextRequest } from "next/server";
import { bolehBuka, buatSesi, cocokSandi, type Area, type Peran } from "@/lib/auth/inti";
import { COOKIE, kunciSesi } from "@/lib/auth/pengguna";
import { tabel } from "@/lib/data/repo";

const LAMA = 8 * 60 * 60;

export async function POST(req: NextRequest) {
  const isian = await req.formData();
  const username = String(isian.get("username") ?? "")
    .trim()
    .toLowerCase();
  const p = (await tabel("Pengguna")).find((b) => b.username === username && b.aktif === "ya");
  if (
    !p ||
    (p.peran === "operator" && p.unit === "Bank") ||
    !cocokSandi(String(isian.get("sandi") ?? ""), String(p.password_hash))
  ) {
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.redirect(new URL("/login?gagal=1", req.url), 303);
  }
  const area = (["admin", "penyaluran", "penerimaan"] as Area[]).find((a) =>
    bolehBuka(p.peran as Peran, String(p.unit), a),
  );
  const res = NextResponse.redirect(new URL(`/${area ?? ""}`, req.url), 303);
  res.cookies.set(COOKIE, buatSesi(String(p.id), kunciSesi(), Date.now() + LAMA * 1000), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: LAMA,
  });
  return res;
}
