"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { Hasil } from "@/app/admin/pegawai/aksi";
import { buatHash } from "@/lib/auth/inti";
import { wajibAkses } from "@/lib/auth/pengguna";
import { catat } from "@/lib/data/log";
import { hapusBaris, tabel, tambah, ubah } from "@/lib/data/repo";
import { periksaAkun } from "@/lib/domain/akun";

const teks = (f: FormData, n: string) => String(f.get(n) ?? "");
const sandiBaru = () => randomBytes(9).toString("base64url");

export async function buatAkun(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const h = periksaAkun({
    username: teks(f, "username"),
    nama: teks(f, "nama"),
    peran: teks(f, "peran"),
    unit: teks(f, "unit"),
  });
  if (!h.data) return { pesan: h.alasan };
  if ((await tabel("Pengguna", { segar: true })).some((b) => b.username === h.data.username)) {
    return { pesan: "Nama pengguna sudah dipakai." };
  }
  const sandi = sandiBaru();
  await tambah("Pengguna", [{ ...h.data, password_hash: buatHash(sandi), aktif: "ya" }]);
  await catat(p.nama, "tambah", "Pengguna", null, h.data);
  revalidatePath("/admin/akun");
  return { pesan: `Akun ${h.data.username} dibuat. Kata sandi (tampil sekali): ${sandi}` };
}

export async function kelolaAkun(_: Hasil, f: FormData): Promise<Hasil> {
  const p = await wajibAkses("admin");
  const id = teks(f, "id");
  const tindakan = teks(f, "tindakan");
  const akun = (await tabel("Pengguna", { segar: true })).find((b) => b.id === id);
  if (!akun) return { pesan: "Akun tidak ditemukan." };
  if (tindakan === "hapus") {
    if (id === p.id) return { pesan: "Anda tidak bisa menghapus akun sendiri." };
    if (f.get("yakin") !== "ya") return { pesan: "Centang konfirmasi dahulu." };
    await hapusBaris("Pengguna", id);
    await catat(p.nama, "hapus", "Pengguna", null, { username: akun.username });
    revalidatePath("/admin/akun");
    return { pesan: "Akun dihapus." };
  }
  let isian: Record<string, string>;
  let pesan: string;
  if (tindakan === "sandi") {
    const sandi = sandiBaru();
    isian = { password_hash: buatHash(sandi) };
    pesan = `Kata sandi baru ${akun.username} (tampil sekali): ${sandi}`;
  } else {
    // Admin tidak dapat menonaktifkan dirinya sendiri, sehingga selalu tersisa satu admin aktif.
    if (id === p.id) return { pesan: "Anda tidak bisa menonaktifkan akun sendiri." };
    isian = { aktif: akun.aktif === "ya" ? "tidak" : "ya" };
    pesan = isian.aktif === "ya" ? "Akun diaktifkan." : "Akun dinonaktifkan.";
  }
  await ubah("Pengguna", id, isian);
  // Hash kata sandi sengaja tidak dicatat di log.
  await catat(p.nama, tindakan === "sandi" ? "reset sandi" : "ubah status", "Pengguna", null, {
    username: akun.username,
    aktif: isian.aktif ?? akun.aktif,
  });
  revalidatePath("/admin/akun");
  return { pesan };
}
