import { describe, expect, it } from "vitest";
import { bolehKelola, nilaiSah, tanggalSah } from "@/lib/domain/penerimaan";

describe("penerimaan", () => {
  it("membatasi pengelolaan menurut peran dan unit", () => {
    expect(bolehKelola({ peran: "operator", unit: "HO" }, { unit: "HO" })).toBe(true);
    expect(bolehKelola({ peran: "operator", unit: "HO" }, { unit: "Bank" })).toBe(false);
    expect(bolehKelola({ peran: "bendahara", unit: "" }, { unit: "" })).toBe(false);
    expect(bolehKelola({ peran: "bendahara", unit: "" }, { unit: "Bank" })).toBe(true);
    expect(bolehKelola({ peran: "admin", unit: "" }, { unit: "Bank" })).toBe(true);
  });

  it("memeriksa tanggal dan nilai", () => {
    expect(tanggalSah("2027-01-01", "2027-01-02")).toBe(true);
    expect(tanggalSah("2027-01-03", "2027-01-02")).toBe(false);
    expect(nilaiSah(0)).toBe(false);
    expect(nilaiSah(1500.5)).toBe(false);
  });
});
