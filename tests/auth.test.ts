import { describe, expect, it } from "vitest";
import { bacaSesi, bolehBuka, buatHash, buatSesi, cocokSandi } from "@/lib/auth/inti";

describe("hak akses", () => {
  it("mengikuti tabel peran", () => {
    expect(bolehBuka("operator", "HO", "penerimaan")).toBe(true);
    expect(bolehBuka("operator", "HO", "penyaluran")).toBe(false);
    expect(bolehBuka("operator", "Bank", "penyaluran")).toBe(false);
    expect(bolehBuka("bendahara", "", "penerimaan")).toBe(true);
    expect(bolehBuka("bendahara", "", "admin")).toBe(false);
    expect(bolehBuka("admin", "", "admin")).toBe(true);
  });
});

describe("sandi dan sesi", () => {
  it("menolak sandi salah", () => {
    const hash = buatHash("rahasia");
    expect(cocokSandi("rahasia", hash)).toBe(true);
    expect(cocokSandi("salah", hash)).toBe(false);
  });

  it("menolak sesi palsu atau kedaluwarsa", () => {
    const token = buatSesi("u1", "kunci", 1000);
    expect(bacaSesi(token, "kunci", 500)).toBe("u1");
    expect(bacaSesi(token, "kunci", 2000)).toBeNull();
    expect(bacaSesi(token, "kunci-lain", 500)).toBeNull();
  });
});
