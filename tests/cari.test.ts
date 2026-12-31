import { describe, expect, it } from "vitest";
import { cariNama } from "@/lib/domain/rekap";

describe("cari nama", () => {
  const d = [{ nama: "Budi Santoso" }, { nama: "Siti" }];

  it("mencocokkan sebagian nama", () => {
    expect(cariNama(d, " santo ")).toEqual([d[0]]);
    expect(cariNama(d, "")).toHaveLength(2);
    expect(cariNama(d, "xyz")).toEqual([]);
  });
});
