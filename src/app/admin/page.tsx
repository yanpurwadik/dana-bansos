import { redirect } from "next/navigation";
import { wajibAkses } from "@/lib/auth/pengguna";

export default async function Halaman() {
  await wajibAkses("admin");
  redirect("/admin/pegawai");
}
