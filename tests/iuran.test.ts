import { describe, expect, it } from "vitest";
import { susunIuran } from "@/lib/domain/iuran";

const dasar = {
  pegawai: {
    id: "1",
    nama: "A",
    riwayat: [{ unit: "HO", kategori: "Pegawai", bulan_mulai: "2027-01", bulan_berakhir: "" }],
  },
  tahun: 2027,
  awal: 1,
  akhir: 12,
  tanggal: "2027-01-05",
  tarif: [{ kategori: "Pegawai", nominal: 50000, berlaku_sejak: "2000-01-01" }],
  sudah: new Set<number>(),
  kini: "2027-01-05",
};

describe("iuran", () => {
  it("bayar setahun menghasilkan 12 baris senilai Rp600.000", () => {
    const { baris = [] } = susunIuran(dasar);
    expect(baris).toHaveLength(12);
    expect(baris.reduce((t, b) => t + b.nilai, 0)).toBe(600000);
  });

  it("menolak duplikat, tanggal depan, dan bulan di luar masa iuran", () => {
    expect(susunIuran({ ...dasar, sudah: new Set([3]) }).alasan).toContain("Maret 2027");
    expect(susunIuran({ ...dasar, tanggal: "2027-02-01" }).alasan).toContain("masa depan");
    expect(susunIuran({ ...dasar, tahun: 2026 }).alasan).toContain("di luar masa iuran");
  });
});
