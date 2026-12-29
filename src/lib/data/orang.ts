import { susunOrang } from "@/lib/domain/penempatan";
import { tabel } from "./repo";

export async function daftarOrang(segar = false) {
  const pegawai = await tabel("Pegawai", { segar });
  return susunOrang(pegawai, await tabel("Penempatan"));
}
