export const UNIT = [
  "Inspektorat I",
  "Inspektorat II",
  "Inspektorat III",
  "Inspektorat IV",
  "Inspektorat V",
  "HO",
  "Keuangan",
  "PE",
  "SDMA",
  "TL",
  "Umum",
  "SIP",
  "Humas",
  "Bank",
] as const;

/** "Bank" hanya untuk bunga dan biaya bank, tanpa pegawai dan iuran. */
export const UNIT_PEGAWAI = UNIT.filter((nama) => nama !== "Bank");
