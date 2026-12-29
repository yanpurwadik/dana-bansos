import { describe, expect, it } from "vitest";
import { JUDUL_IMPOR, periksaImporLama } from "@/lib/domain/impor";

const tarif = [
  { kategori: "Pegawai", nominal: 50000, berlaku_sejak: "2000-01-01" },
  { kategori: "Eselon II", nominal: 100000, berlaku_sejak: "2000-01-01" },
];
const orang = {
  id: "1",
  nama: "A",
  riwayat: [
    { unit: "Keuangan", kategori: "Eselon II", bulan_mulai: "2023-01", bulan_berakhir: "2024-12" },
    { unit: "Inspektorat IV", kategori: "Pegawai", bulan_mulai: "2025-01", bulan_berakhir: "" },
  ],
};
const impor = (tahun: number, nilai: number, pegawai = [orang]) =>
  periksaImporLama(
    "Penerimaan",
    `${JUDUL_IMPOR.Penerimaan}\niuran;A;Keuangan;${tahun};1-4;05/01/2025;${nilai};`,
    { pegawai, ada: [], kini: "2026-01-01", mulai: "2023-01-01", tarif },
  );

describe("turun dari Eselon II ke Pegawai", () => {
  it("memakai tarif menurut tahun iuran", () => {
    const h = impor(2024, 400000);
    expect(h.salah).toEqual([]);
    expect(h.sah.map((d) => d.unit)).toEqual(Array(4).fill("Keuangan"));
  });

  it("menjelaskan penolakan", () => {
    expect(impor(2025, 400000).salah[0]).toContain("Pegawai Rp50.000");
  });

  it("menolak nama yang tersimpan ganda", () => {
    expect(impor(2024, 400000, [orang, { ...orang, id: "2" }]).salah[0]).toContain("ganda");
  });
});
