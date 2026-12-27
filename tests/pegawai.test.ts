import { describe, expect, it } from "vitest";
import { JUDUL_CSV, periksaImpor } from "@/lib/domain/pegawai";
import { tarifBerlaku } from "@/lib/domain/tarif";

describe("impor pegawai", () => {
  it("menerima nama bergelar dan menolak baris bermasalah dengan alasan", () => {
    const csv = [
      JUDUL_CSV,
      '"Budi; S.E.";ho;pegawai;01/2027;',
      "Ani;Gudang;Pegawai;2027-01;",
      "budi; s.e.;HO;Pegawai;2027-01;",
      '"Budi; S.E.";HO;Pegawai;2027-01;',
    ].join("\r\n");
    const { sah, ditolak } = periksaImpor(csv, new Set());
    expect(sah).toEqual([
      {
        nama: "Budi; S.E.",
        unit: "HO",
        kategori: "Pegawai",
        bulan_mulai: "2027-01",
        bulan_berakhir: "",
      },
    ]);
    expect(ditolak).toHaveLength(3);
    expect(ditolak[0]).toContain("Gudang");
    expect(ditolak[2]).toContain("sudah ada");
  });
});

describe("tarif", () => {
  it("memilih tarif menurut tanggal berlaku", () => {
    const t = [
      { kategori: "Pegawai", nominal: 60000, berlaku_sejak: "2028-01-01" },
      { kategori: "Pegawai", nominal: 50000, berlaku_sejak: "2000-01-01" },
    ];
    expect(tarifBerlaku(t, "Pegawai", "2027-12")).toBe(50000);
    expect(tarifBerlaku(t, "Pegawai", "2028-01")).toBe(60000);
    expect(tarifBerlaku(t, "Eselon I", "2028-01")).toBeNull();
  });
});
