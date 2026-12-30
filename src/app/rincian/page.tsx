import Link from "next/link";
import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { dataRincian } from "@/lib/data/rincian";
import { tabel } from "@/lib/data/repo";
import { hariIni, rupiah } from "@/lib/domain/iuran";
import { susunRincian } from "@/lib/domain/rincian";
import { UNIT } from "@/lib/domain/unit";

const PER_HALAMAN = 100;

export default async function Rincian({
  searchParams,
}: {
  searchParams: Promise<{ data?: string; tahun?: string; unit?: string; hal?: string }>;
}) {
  const q = await searchParams;
  const sumber = q.data === "pengeluaran" ? "pengeluaran" : "penerimaan";
  const tahun = q.tahun || hariIni().slice(0, 4);
  const unit = q.unit ?? "";
  const lengkap = Boolean(await penggunaSaatIni());
  const r = susunRincian(sumber, await dataRincian(sumber), { tahun, unit, lengkap });
  const kolomNilai = r.judul.indexOf("Nilai");
  const jumlah = r.baris.reduce((t, b) => t + Number(b.sel[kolomNilai]), 0);
  const jumlahHalaman = Math.max(1, Math.ceil(r.baris.length / PER_HALAMAN));
  const hal = Math.min(jumlahHalaman, Math.max(1, Math.trunc(Number(q.hal)) || 1));
  const lampiran = lengkap && sumber === "pengeluaran" ? await tabel("Lampiran") : [];
  const tautan = (n: number) =>
    `/rincian?${new URLSearchParams({ data: sumber, tahun, unit, hal: String(n) })}`;

  return (
    <main className="lebar">
      <h1>Rincian transaksi</h1>
      <form>
        <select name="data" aria-label="Data" defaultValue={sumber}>
          <option value="penerimaan">Penerimaan</option>
          <option value="pengeluaran">Pengeluaran</option>
        </select>{" "}
        <input type="number" name="tahun" aria-label="Tahun" defaultValue={tahun} />{" "}
        <select name="unit" aria-label="Unit" defaultValue={unit}>
          <option value="">Semua unit</option>
          {UNIT.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </select>{" "}
        <button type="submit">Tampilkan</button>
      </form>
      <p>
        {r.baris.length} catatan, total <strong>{rupiah(jumlah)}</strong>
      </p>
      {lengkap && (
        <p>
          <a href={`/api/ekspor?${new URLSearchParams({ data: sumber, tahun, unit })}`}>
            Unduh untuk Excel (CSV)
          </a>
        </p>
      )}
      <div className="gulir">
        <table>
          <thead>
            <tr>
              {r.judul.map((j) => (
                <th key={j}>{j}</th>
              ))}
              {lampiran.length > 0 && <th>Lampiran</th>}
            </tr>
          </thead>
          <tbody>
            {r.baris.slice((hal - 1) * PER_HALAMAN, hal * PER_HALAMAN).map((b) => (
              <tr key={b.id}>
                {b.sel.map((v, i) => (
                  <td key={i} className={i === kolomNilai ? "angka" : undefined}>
                    {i === kolomNilai ? Number(v).toLocaleString("id-ID") : v}
                  </td>
                ))}
                {lampiran.length > 0 && (
                  <td>
                    {lampiran
                      .filter((l) => l.pengeluaran_id === b.id)
                      .map((l) => (
                        <a key={String(l.id)} href={`/api/lampiran/${l.id}`} target="_blank">
                          {l.nama_file}{" "}
                        </a>
                      ))}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Halaman {hal} dari {jumlahHalaman}{" "}
        {hal > 1 && <Link href={tautan(hal - 1)}>Sebelumnya</Link>}{" "}
        {hal < jumlahHalaman && <Link href={tautan(hal + 1)}>Berikutnya</Link>}
      </p>
    </main>
  );
}
