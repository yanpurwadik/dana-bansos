export const MAKS_LAMPIRAN = 4 * 1024 * 1024;

/** Jenis ditentukan dari isi berkas, bukan dari nama atau klaim browser. */
export function jenisBerkas(
  isi: Uint8Array,
): "image/jpeg" | "image/png" | "application/pdf" | null {
  const awal = (...b: number[]) => b.every((v, i) => isi[i] === v);
  if (awal(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (awal(0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (awal(0x25, 0x50, 0x44, 0x46)) return "application/pdf";
  return null;
}
