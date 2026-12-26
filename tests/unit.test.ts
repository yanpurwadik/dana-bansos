import { describe, expect, it } from "vitest";
import { UNIT, UNIT_PEGAWAI } from "@/lib/domain/unit";

describe("daftar unit", () => {
  it("memuat 14 unit sesuai spec", () => {
    expect(new Set(UNIT).size).toBe(14);
  });

  it("tidak memasukkan Bank sebagai unit pegawai", () => {
    expect(UNIT_PEGAWAI).toHaveLength(13);
    expect(UNIT_PEGAWAI).not.toContain("Bank");
  });
});
