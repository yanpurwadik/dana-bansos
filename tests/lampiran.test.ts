import { describe, expect, it } from "vitest";
import { jenisBerkas } from "@/lib/domain/lampiran";

describe("lampiran", () => {
  it("mengenali jenis dari isi berkas", () => {
    expect(jenisBerkas(new Uint8Array([0xff, 0xd8, 0xff, 0]))).toBe("image/jpeg");
    expect(jenisBerkas(new TextEncoder().encode("%PDF-1.7"))).toBe("application/pdf");
    expect(jenisBerkas(new TextEncoder().encode("<html>"))).toBeNull();
  });
});
