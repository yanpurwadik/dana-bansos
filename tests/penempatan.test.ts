import { describe, expect, it } from "vitest";
import { masihAktif, susunOrang } from "@/lib/domain/penempatan";

describe("data pegawai versi lama", () => {
  const p = {
    id: "1",
    nama: "A",
    unit: "HO",
    kategori: "Eselon II",
    bulan_mulai: "2026-04",
    bulan_berakhir: "",
  };

  it("tidak hilang saat periode yang lebih awal ditambahkan", () => {
    const awal = {
      id: "r",
      pegawai_id: "1",
      unit: "HO",
      kategori: "Pegawai",
      bulan_mulai: "2023-01",
      bulan_berakhir: "2026-03",
    };
    expect(susunOrang([p], [awal])[0].riwayat.map((r) => r.kategori)).toEqual([
      "Pegawai",
      "Eselon II",
    ]);
  });
});

describe("pegawai aktif", () => {
  const r = [
    { unit: "HO", kategori: "Pegawai", bulan_mulai: "2024-01", bulan_berakhir: "2026-03" },
  ];

  it("menyembunyikan yang sudah keluar", () => {
    expect(masihAktif(r, "2026-03")).toBe(true);
    expect(masihAktif(r, "2026-04")).toBe(false);
    expect(masihAktif(r, "2026-01", "PE")).toBe(false);
  });
});
