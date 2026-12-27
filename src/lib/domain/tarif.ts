export type Tarif = { kategori: unknown; nominal: unknown; berlaku_sejak: unknown };

/** Tarif terbaru yang sudah berlaku pada bulan tersebut (format 2027-01). */
export function tarifBerlaku(daftar: Tarif[], kategori: string, bulan: string): number | null {
  const cocok = daftar
    .filter((t) => t.kategori === kategori && String(t.berlaku_sejak) <= `${bulan}-01`)
    .sort((a, b) => String(a.berlaku_sejak).localeCompare(String(b.berlaku_sejak)));
  return cocok.length ? Number(cocok[cocok.length - 1].nominal) : null;
}
