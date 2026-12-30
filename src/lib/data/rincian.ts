import { ikutPenempatan } from "@/lib/domain/penempatan";
import { daftarOrang } from "./orang";
import { tabel } from "./repo";

export async function dataRincian(sumber: "penerimaan" | "pengeluaran") {
  if (sumber === "pengeluaran") return tabel("Pengeluaran");
  return ikutPenempatan(await tabel("Penerimaan"), await daftarOrang());
}
