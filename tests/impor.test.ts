import { describe, expect, it } from "vitest";
import { bacaNilai, JUDUL_IMPOR, periksaImporLama } from "@/lib/domain/impor";

const k = { pegawai: [], ada: [], kini: "2027-01-10", mulai: "2025-01-01", tarif: [] };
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

describe("iuran beberapa bulan dalam satu baris", () => {
  const pegawai = [
    {
      id: "1",
      nama: "Budi",
      unit: "HO",
      kategori: "Pegawai",
      bulan_mulai: "2025-01",
      bulan_berakhir: "",
    },
  ];
  const konteks = {
    ...k,
    pegawai,
    tarif: [{ kategori: "Pegawai", nominal: 50000, berlaku_sejak: "2000-01-01" }],
  };
  const impor = (bulan: string, nilai: string) =>
    periksaImporLama(
      "Penerimaan",
      `${JUDUL_IMPOR.Penerimaan}\niuran;Budi;HO;2026;${bulan};05/01/2026;${nilai};`,
      konteks,
    );

  it("memecah menjadi satu catatan per bulan", () => {
    const h = impor("1-3,6", "200.000");
    expect(h.sah.map((d) => d.bulan_iuran)).toEqual([1, 2, 3, 6]);
    expect(h.sah.every((d) => d.nilai === 50000)).toBe(true);
  });

  it("menolak bila nilai bukan total", () => {
    expect(impor("1-5", "50000").salah[0]).toContain("total");
    expect(impor("Jan-Mar", "150000").salah).toHaveLength(1);
  });
});
