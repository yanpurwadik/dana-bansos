import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/google/client";
import { buatState, sama } from "@/lib/google/state";

export async function POST(req: NextRequest) {
  const rahasia = process.env.SETUP_SECRET ?? "";
  const kunci = String((await req.formData()).get("kunci") ?? "");
  if (process.env.GOOGLE_REFRESH_TOKEN) {
    return new Response("Penyiapan sudah selesai.", { status: 403 });
  }
  if (rahasia.length < 16 || !sama(kunci, rahasia)) {
    return new Response("Kata kunci salah, atau SETUP_SECRET kurang dari 16 karakter.", {
      status: 403,
    });
  }
  const state = buatState(rahasia);
  const tujuan = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  tujuan.search = new URLSearchParams({
    client_id: env("GOOGLE_CLIENT_ID"),
    redirect_uri: `${req.nextUrl.origin}/api/google/callback`,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/drive.file",
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();
  const res = NextResponse.redirect(tujuan, 303);
  res.cookies.set("state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600 });
  return res;
}
