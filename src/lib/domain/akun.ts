import { UNIT_PEGAWAI } from "./unit";

export const PERAN = ["operator", "bendahara", "admin"];

export function periksaAkun(a: { username: string; nama: string; peran: string; unit: string }) {
  const username = a.username.trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    return { alasan: "Nama pengguna 3 sampai 40 karakter: huruf, angka, titik, atau strip." };
  }
  if (!a.nama.trim()) return { alasan: "Nama wajib diisi." };
  if (!PERAN.includes(a.peran)) return { alasan: "Peran tidak dikenal." };
  if (a.peran === "operator" && !(UNIT_PEGAWAI as readonly string[]).includes(a.unit)) {
    return { alasan: "Operator wajib memiliki unit." };
  }
  const unit = a.peran === "operator" ? a.unit : "";
  return { data: { username, nama: a.nama.trim(), peran: a.peran, unit } };
}
