import { describe, expect, it } from "vitest";
import { kekuatanDonasi } from "@/lib/domain/kapasitas";

const tarif = [{ kategori: "Pegawai", nominal: 50000, berlaku_sejak: "2000-01-01" }];
const orang = Array.from({ length: 10 }, (_, i) => ({
  id: String(i),
  nama: `P${i}`,
  riwayat: [{ unit: "HO", kategori: "Pegawai", bulan_mulai: "2027-01", bulan_berakhir: "" }],
}));
const bayar = [{ jenis: "iuran", unit: "HO", tahun_iuran: 2027, nilai: 3_000_000 }];

describe("kekuatan donasi", () => {
  it("10 pegawai dengan iuran Rp3.000.000 = 50%", () => {
    const [ho] = kekuatanDonasi("2027", ["HO"], orang, tarif, bayar);
    expect(ho.kapasitas).toBe(6_000_000);
    expect(ho.persen).toBe(50);
  });

  it("hanya menghitung bulan aktif, dan kosong bila tanpa pegawai", () => {
    const separuh = [
      { ...orang[0], riwayat: [{ ...orang[0].riwayat[0], bulan_mulai: "2027-07" }] },
    ];
    const [ho, pe] = kekuatanDonasi("2027", ["HO", "PE"], separuh, tarif, []);
    expect(ho.kapasitas).toBe(300_000);
    expect(pe.persen).toBeNull();
  });
});
