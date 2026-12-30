import { describe, expect, it } from "vitest";
import { keCsv, susunRincian } from "@/lib/domain/rincian";

const data = [
  {
    id: "1",
    tanggal: "2027-01-02",
    nama_penerima: "A",
    unit: "HO",
    jenis: "Kedukaan",
    nilai: 100,
    keterangan: "rahasia",
    dibuat_oleh: "Bendahara",
    dibuat_pada: "2027-01-02T03:00:00Z",
  },
];

describe("rincian", () => {
  it("tidak memberi pengunjung keterangan, jam, atau penginput", () => {
    const publik = susunRincian("pengeluaran", data, { tahun: "2027", unit: "", lengkap: false });
    expect(JSON.stringify(publik)).not.toMatch(/rahasia|Bendahara|10\.00/);
    const petugas = susunRincian("pengeluaran", data, { tahun: "2027", unit: "", lengkap: true });
    expect(petugas.baris[0].sel).toContain("Bendahara");
  });

  it("menetralkan rumus di CSV", () => {
    expect(keCsv(["a"], [["=1+1"]])).toContain('"\'=1+1"');
  });
});
