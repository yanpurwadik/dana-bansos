import { describe, expect, it } from "vitest";
import { bacaNilai, JUDUL_IMPOR, periksaImporLama } from "@/lib/domain/impor";

const k = { pegawai: [], ada: [], kini: "2027-01-10", mulai: "2025-01-01" };
const csv = [
  JUDUL_IMPOR.Pengeluaran,
  "05/02/2025;Biaya admin kartu;;;Rp5.000,00;",
  "05/02/2025;Biaya admin kartu;;;5000;",
  "2024-12-31;Kedukaan;A;HO;100000;",
].join("\n");

describe("impor data lama", () => {
  it("membaca nilai Rupiah", () => {
    expect(bacaNilai("Rp 1.250.000")).toBe(1250000);
    expect(bacaNilai("12,5")).toBeNaN();
  });

  it("menolak sebelum saldo awal dan tidak menggandakan saat diulang", () => {
    const h = periksaImporLama("Pengeluaran", csv, k);
    expect(h.sah).toHaveLength(2);
    expect(h.salah[0]).toContain("saldo awal");
    const ulang = periksaImporLama("Pengeluaran", csv, { ...k, ada: h.sah });
    expect(ulang.sah).toHaveLength(0);
    expect(ulang.dilewati).toBe(2);
  });
});
