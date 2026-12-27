import { describe, expect, it } from "vitest";
import { hitungSaldo, jenisDiizinkan } from "@/lib/domain/saldo";

describe("saldo", () => {
  it("Rp1.000.000 masuk dan Rp400.000 keluar bersisa Rp600.000", () => {
    expect(hitungSaldo([], [{ nilai: 1_000_000 }], [{ nilai: 400_000 }])).toBe(600_000);
    expect(hitungSaldo([{ nilai: "500000" }], [], [])).toBe(500_000);
  });

  it("membatasi Operator Bank pada biaya bank", () => {
    expect(jenisDiizinkan({ peran: "operator", unit: "Bank" })).toHaveLength(2);
    expect(jenisDiizinkan({ peran: "operator", unit: "HO" })).toEqual([]);
    expect(jenisDiizinkan({ peran: "bendahara", unit: "" })).toHaveLength(10);
  });
});
