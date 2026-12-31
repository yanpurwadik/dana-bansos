"use server";

import type { Hasil } from "@/app/admin/pegawai/aksi";
import { buatHash, cocokSandi } from "@/lib/auth/inti";
import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { tabel, ubah } from "@/lib/data/repo";

export async function gantiSandi(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await penggunaSaatIni();
  if (!p) return { pesan: "Silakan masuk kembali." };
  const [lama, baru, ulang] = ["lama", "baru", "ulang"].map((n) => String(f.get(n) ?? ""));
  if (baru.length < 8 || baru !== ulang) {
    return { pesan: "Kata sandi baru minimal 8 karakter dan kedua isian harus sama." };
  }
  const akun = (await tabel("Pengguna", { segar: true })).find((b) => b.id === p.id);
  if (!akun || !cocokSandi(lama, String(akun.password_hash))) {
    await new Promise((r) => setTimeout(r, 800));
    return { pesan: "Kata sandi sekarang salah." };
  }
  await ubah("Pengguna", p.id, { password_hash: buatHash(baru) });
  await catat(p.nama, "ubah sandi sendiri", "Pengguna", null, { username: akun.username });
  return { pesan: "Kata sandi diganti." };
}
