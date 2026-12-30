import { describe, expect, it } from "vitest";
import { samakanJenis } from "@/lib/domain/jenis";
import { JENIS_BANTUAN } from "@/lib/domain/saldo";

describe("jenis bansos", () => {
  it("berisi sembilan jenis", () => {
    expect(JENIS_BANTUAN).toHaveLength(9);
  });

  it("menggabungkan biaya bank lama ke Lainnya", () => {
    expect(samakanJenis("Biaya admin kartu", "")).toMatchObject({
      jenis: "Lainnya",
      keterangan: "Biaya admin kartu",
    });
    expect(samakanJenis("sakit dirawat (keluarga pegawai)", "x").jenis).toBe(
      "Sakit Dirawat (Anggota Keluarga)",
    );
    expect(samakanJenis("Donasi", "").jenis).toBeUndefined();
  });
});
