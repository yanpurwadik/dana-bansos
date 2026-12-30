import { describe, expect, it } from "vitest";
import { nominalTetap, susunItem } from "@/lib/domain/opsi";

const p = (kode: string, nilai = 0, teks = "") => ({ kode, nilai, teks });
const tetap = nominalTetap([]);

describe("opsi bantuan", () => {
  it("memecah kedukaan menjadi baris dengan nominal terkunci", () => {
    const h = susunItem(
      "Kedukaan",
      [p("duka-pegawai", 1), p("duka-bunga", 500000), p("duka-lain", 100000, "Ambulans")],
      tetap,
    );
    expect(h.baris?.map((b) => b.nilai)).toEqual([5000000, 500000, 100000]);
    expect(h.baris?.[2].keterangan).toBe("Ambulans");
  });

  it("menolak uang duka ganda dan isian kosong", () => {
    expect(susunItem("Kedukaan", [p("duka-pegawai"), p("duka-keluarga")], tetap).alasan).toContain(
      "salah satu",
    );
    expect(susunItem("Pernikahan", [p("nikah-bunga")], tetap).alasan).toContain("belum diisi");
    expect(susunItem("Pernikahan", [p("purna")], tetap).alasan).toContain("tidak sesuai");
  });

  it("memakai perubahan nominal terbaru", () => {
    expect(nominalTetap([{ kode: "purna", nilai: 7000000 }]).purna).toBe(7000000);
  });
});
