import { describe, expect, it } from "vitest";
import { JUDUL_IMPOR, periksaImporLama } from "@/lib/domain/impor";
import { JUDUL_CSV, periksaImpor } from "@/lib/domain/pegawai";

describe("naik jabatan di unit yang sama", () => {
  const csv = `${JUDUL_CSV}\nBudi;Keuangan;Pegawai;2024-01;2025-06\nBudi;Keuangan;Eselon II;2025-07;`;

  it("diterima saat impor pegawai dan tarifnya mengikuti periode", () => {
    const { sah, ditolak } = periksaImpor(csv, []);
    expect(ditolak).toEqual([]);
    const h = periksaImporLama(
      "Penerimaan",
      `${JUDUL_IMPOR.Penerimaan}\niuran;Budi;Keuangan;2025;4-6;10/04/2025;150000;\niuran;Budi;Keuangan;2025;7-9;10/04/2025;300000;`,
      {
        pegawai: [{ id: "1", nama: "Budi", riwayat: sah }],
        ada: [],
        kini: "2026-01-01",
        mulai: "2024-01-01",
        tarif: [
          { kategori: "Pegawai", nominal: 50000, berlaku_sejak: "2000-01-01" },
          { kategori: "Eselon II", nominal: 100000, berlaku_sejak: "2000-01-01" },
        ],
      },
    );
    expect(h.salah).toEqual([]);
    expect(h.sah).toHaveLength(6);
  });
});
