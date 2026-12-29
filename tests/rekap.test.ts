import { describe, expect, it } from "vitest";
import { ringkasTahun, tabelIuran } from "@/lib/domain/rekap";

const awal = [{ tanggal: "2025-01-01", nilai: 1000 }];
const masuk = [
  {
    jenis: "iuran",
    pegawai_id: "1",
    nama: "A",
    unit: "HO",
    tahun_iuran: 2027,
    bulan_iuran: 1,
    tanggal_terima: "2026-12-20",
    nilai: 500,
  },
];
const keluar = [{ tanggal: "2027-02-01", nilai: 200 }];

describe("rekap", () => {
  it("saldo akhir suatu tahun sama dengan saldo awal tahun berikutnya", () => {
    const a = ringkasTahun("2026", awal, masuk, keluar);
    const b = ringkasTahun("2027", awal, masuk, keluar);
    expect(a.saldoAkhir).toBe(1500);
    expect(b.saldoAwal).toBe(a.saldoAkhir);
    expect(b.saldoAkhir).toBe(1300);
  });

  it("menaruh iuran di muka pada tahun iurannya", () => {
    expect(tabelIuran("2027", masuk)[0].bulan[0]).toBe(500);
    expect(tabelIuran("2026", masuk)).toEqual([]);
  });
});
