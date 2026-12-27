import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel } from "@/lib/data/repo";
import { BULAN, hariIni, rupiah, type Anggota } from "@/lib/domain/iuran";
import type { Tarif } from "@/lib/domain/tarif";
import { FormIuran } from "./FormIuran";

export default async function Penerimaan() {
  const p = await wajibAkses("penerimaan");
  const milik = (b: { unit?: unknown }) => p.peran === "admin" || b.unit === p.unit;
  const pegawai = ((await tabel("Pegawai")).filter(milik) as unknown as Anggota[]).sort((a, b) =>
    a.nama.localeCompare(b.nama),
  );
  const semua = (await tabel("Penerimaan")).filter(milik);
  const lunas = semua.map((b) => `${b.pegawai_id}|${b.tahun_iuran}|${b.bulan_iuran}`);

  return (
    <main>
      <h1>Penerimaan iuran</h1>
      {pegawai.length === 0 ? (
        <p>Belum ada pegawai di unit ini. Minta Administrator menambahkannya.</p>
      ) : (
        <FormIuran
          pegawai={pegawai}
          tarif={(await tabel("Tarif")) as unknown as Tarif[]}
          lunas={lunas}
          kini={hariIni()}
        />
      )}
      <h2>20 catatan terakhir</h2>
      <ul>
        {semua
          .slice(-20)
          .reverse()
          .map((b) => (
            <li key={String(b.id)}>
              {b.tanggal_terima}: {b.nama} ({b.unit}), {BULAN[Number(b.bulan_iuran) - 1]}{" "}
              {b.tahun_iuran}, {rupiah(Number(b.nilai))}
            </li>
          ))}
      </ul>
    </main>
  );
}
