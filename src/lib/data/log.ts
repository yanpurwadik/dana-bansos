import { tambah } from "./repo";

export const catat = (
  pengguna: string,
  aksi: string,
  sheet: string,
  lama: unknown,
  baru: unknown,
) =>
  tambah("Log", [
    {
      waktu: new Date().toISOString(),
      pengguna,
      aksi,
      sheet,
      nilai_lama: lama ? JSON.stringify(lama).slice(0, 40000) : "",
      nilai_baru: JSON.stringify(baru).slice(0, 40000),
    },
  ]);
