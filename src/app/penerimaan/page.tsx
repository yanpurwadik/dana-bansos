import { Formulir } from "@/app/admin/pegawai/Formulir";
import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel } from "@/lib/data/repo";
import { daftarOrang } from "@/lib/data/orang";
import { ikutPenempatan } from "@/lib/domain/penempatan";
import { BULAN, hariIni, rupiah } from "@/lib/domain/iuran";
import { bolehKelola } from "@/lib/domain/penerimaan";
import type { Tarif } from "@/lib/domain/tarif";
import { Daftar } from "./Daftar";
import { FormIuran } from "./FormIuran";
import { catatBunga } from "./kelola";

export default async function Penerimaan({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string; bulan?: string }>;
}) {
  const p = await wajibAkses("penerimaan");
  const kini = hariIni();
  const { tahun = kini.slice(0, 4), bulan = "" } = await searchParams;
  const orang = await daftarOrang();
  const pegawai = orang
    .filter((o) => p.peran === "admin" || o.riwayat.some((r) => r.unit === p.unit))
    .sort((a, b) => a.nama.localeCompare(b.nama));
  const semuaIuran = await tabel("Penerimaan");
  const semua = ikutPenempatan(semuaIuran, orang).filter((b) => bolehKelola(p, b));
  const lunas = semuaIuran.map((b) => `${b.pegawai_id}|${b.tahun_iuran}|${b.bulan_iuran}`);
  const awalan = bulan ? `${tahun}-${bulan.padStart(2, "0")}` : tahun;
  const periode = semua
    .filter((b) => String(b.tanggal_terima).startsWith(awalan))
    .sort((a, b) => String(b.tanggal_terima).localeCompare(String(a.tanggal_terima)));

  return (
    <main>
      <h1>Penerimaan</h1>
      {p.peran !== "bendahara" && (
        <section className="palet">
          <h2>Iuran</h2>
          {pegawai.length === 0 ? (
            <p>Belum ada pegawai di unit ini. Minta Administrator menambahkannya.</p>
          ) : (
            <FormIuran
              pegawai={pegawai}
              tarif={(await tabel("Tarif")) as unknown as Tarif[]}
              lunas={lunas}
              unitSaya={p.peran === "operator" ? p.unit : undefined}
              kini={kini}
            />
          )}
        </section>
      )}
      {bolehKelola(p, { unit: "Bank" }) && (
        <section className="palet">
          <h2>Bunga bank</h2>
          <Formulir aksi={catatBunga} tombol="Simpan bunga">
            <label>
              Tanggal <input type="date" name="tanggal" defaultValue={kini} max={kini} required />
            </label>{" "}
            <label>
              Nilai <input type="number" name="nilai" min="1" required />
            </label>{" "}
            <label>
              Keterangan <input name="keterangan" />
            </label>
          </Formulir>
        </section>
      )}

      <section className="palet">
        <h2>Daftar menurut tanggal terima</h2>
        <form>
          <input type="number" name="tahun" aria-label="Tahun" defaultValue={tahun} />{" "}
          <select name="bulan" aria-label="Bulan" defaultValue={bulan}>
            <option value="">Semua bulan</option>
            {BULAN.map((b, i) => (
              <option key={b} value={i + 1}>
                {b}
              </option>
            ))}
          </select>{" "}
          <button type="submit">Tampilkan</button>
        </form>
        <p>
          {periode.length} catatan, total{" "}
          <strong>{rupiah(periode.reduce((t, b) => t + Number(b.nilai), 0))}</strong>
        </p>
        <div className="daftar">
          <Daftar baris={periode} kini={kini} />
        </div>
      </section>
    </main>
  );
}
