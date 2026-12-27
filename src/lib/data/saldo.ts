import { hitungSaldo } from "@/lib/domain/saldo";
import { tabel } from "./repo";

export async function saldoKini(segar = true) {
  // Satu pembacaan memuat semua sheet; dua panggilan berikutnya memakai hasil yang sama.
  const awal = await tabel("SaldoAwal", { segar });
  return hitungSaldo(awal, await tabel("Penerimaan"), await tabel("Pengeluaran"));
}
