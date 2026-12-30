import { describe, expect, it } from "vitest";
import { periksaAkun } from "@/lib/domain/akun";

describe("akun", () => {
  it("mewajibkan unit hanya untuk operator", () => {
    const a = { username: "Budi.S", nama: "Budi", peran: "operator", unit: "Bank" };
    expect(periksaAkun(a).alasan).toContain("unit");
    expect(periksaAkun({ ...a, peran: "bendahara" }).data).toMatchObject({
      username: "budi.s",
      unit: "",
    });
  });
});
