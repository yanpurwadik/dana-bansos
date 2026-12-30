export const bolehKelola = (p: { peran: string; unit: string }, b: { unit?: unknown }) =>
  p.peran === "admin" ||
  (p.peran === "bendahara" && b.unit === "Bank") ||
  (p.peran === "operator" && p.unit !== "Bank" && b.unit === p.unit);

export const tanggalSah = (tanggal: string, kini: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(tanggal) && !Number.isNaN(Date.parse(tanggal)) && tanggal <= kini;

export const nilaiSah = (n: number) => Number.isSafeInteger(n) && n > 0;
