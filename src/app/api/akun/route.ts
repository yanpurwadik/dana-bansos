import { randomBytes } from "node:crypto";
import { buatHash } from "@/lib/auth/inti";
import { tabel, tambah } from "@/lib/data/repo";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";
import { sama } from "@/lib/google/state";

const akun = [
  { username: "admin1", nama: "Administrator 1", peran: "admin", unit: "" },
  { username: "admin2", nama: "Administrator 2", peran: "admin", unit: "" },
  { username: "bendahara", nama: "Bendahara", peran: "bendahara", unit: "" },
  ...UNIT_PEGAWAI.map((unit) => ({
    username: `op-${unit.toLowerCase().replace(/ /g, "-")}`,
    nama: `Operator ${unit}`,
    peran: "operator",
    unit,
  })),
];

export async function POST(req: Request) {
  const rahasia = process.env.SETUP_SECRET ?? "";
  const kunci = String((await req.formData()).get("kunci") ?? "");
  if (rahasia.length < 16 || !sama(kunci, rahasia)) {
    return new Response("Kata kunci salah atau SETUP_SECRET belum diisi.", { status: 403 });
  }
  if ((await tabel("Pengguna", { segar: true })).length > 0) {
    return new Response("Akun sudah ada.", { status: 409 });
  }
  const dengan = akun.map((a) => ({ ...a, sandi: randomBytes(9).toString("base64url") }));
  await tambah(
    "Pengguna",
    dengan.map(({ sandi, ...a }) => ({ ...a, password_hash: buatHash(sandi), aktif: "ya" })),
  );
  const baris = dengan.map(
    (a) => `<tr><td>${a.username}</td><td><code>${a.sandi}</code></td></tr>`,
  );
  return new Response(
    `<!doctype html><meta charset="utf-8"><h1>${dengan.length} akun dibuat</h1><p>Salin sekarang. Kata sandi hanya tampil sekali.</p><table border="1" cellpadding="6"><tr><th>Nama pengguna</th><th>Kata sandi</th></tr>${baris.join("")}</table>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}
