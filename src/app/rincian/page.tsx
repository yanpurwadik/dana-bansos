import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { dataRincian } from "@/lib/data/rincian";
import { tabel } from "@/lib/data/repo";
import { BULAN, hariIni, rupiah } from "@/lib/domain/iuran";
import { cariNama, tabelIuran } from "@/lib/domain/rekap";
import { susunRincian } from "@/lib/domain/rincian";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";

const UKURAN = ["10", "20", "50", "100", "semua"];
type Q = Record<string, string | undefined>;

function potong<T>(baris: T[], q: Q, awalan: string) {
  const ukuran = UKURAN.includes(q[`${awalan}n`] ?? "") ? q[`${awalan}n`]! : "10";
  const per = ukuran === "semua" ? Math.max(1, baris.length) : Number(ukuran);
  const jumlah = Math.max(1, Math.ceil(baris.length / per));
  const hal = Math.min(jumlah, Math.max(1, Math.trunc(Number(q[`${awalan}h`])) || 1));
  return { ukuran, jumlah, hal, isi: baris.slice((hal - 1) * per, hal * per) };
}

function Kendali({ q, awalan, h }: { q: Q; awalan: string; h: ReturnType<typeof potong> }) {
  const tautan = (n: number) =>
    `/rincian?${new URLSearchParams({ ...(q as Record<string, string>), [`${awalan}h`]: String(n) })}`;
  const lain = Object.entries(q).filter(([k]) => k !== `${awalan}n` && k !== `${awalan}h`);
  return (
    <div className="kendali">
      <form>
        {lain.map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <label>
          Tampilkan
          <select name={`${awalan}n`} defaultValue={h.ukuran}>
            {UKURAN.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <button type="submit">Terapkan</button>
      </form>
      <span>
        Halaman {h.hal} dari {h.jumlah} {h.hal > 1 && <a href={tautan(h.hal - 1)}>Sebelumnya</a>}{" "}
        {h.hal < h.jumlah && <a href={tautan(h.hal + 1)}>Berikutnya</a>}
      </span>
    </div>
  );
}

export default async function Rincian({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const tahun = q.tahun || hariIni().slice(0, 4);
  const unit = q.unit ?? "";
  const lengkap = Boolean(await penggunaSaatIni());
  const salur = susunRincian("pengeluaran", await dataRincian("pengeluaran"), {
    tahun,
    unit,
    lengkap,
  });
  const nama = q.nama ?? "";
  const terima = cariNama(
    tabelIuran(tahun, await dataRincian("penerimaan")).filter((b) => !unit || b.unit === unit),
    nama,
  );
  const s = potong(salur.baris, q, "s");
  const t = potong(terima, q, "t");
  const kolomNilai = salur.judul.indexOf("Nilai");
  const lampiran = lengkap ? await tabel("Lampiran") : [];
  const unduh = (data: string) =>
    lengkap && (
      <p>
        <a href={`/api/ekspor?${new URLSearchParams({ data, tahun, unit })}`}>
          Unduh untuk Excel (CSV)
        </a>
      </p>
    );

  return (
    <main>
      <h1>Rincian transaksi</h1>
      <section className="palet">
        <form>
          <label>
            Tahun <input type="number" name="tahun" defaultValue={tahun} />
          </label>
          <label>
            Unit/Timja
            <select name="unit" defaultValue={unit}>
              <option value="">Semua unit</option>
              {UNIT_PEGAWAI.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
          <button type="submit">Tampilkan</button>
        </form>
      </section>

      <section className="palet">
        <h2>Penyaluran {tahun}</h2>
        <p>
          {salur.baris.length} catatan, total{" "}
          <strong>{rupiah(salur.baris.reduce((n, b) => n + Number(b.sel[kolomNilai]), 0))}</strong>
        </p>
        {unduh("pengeluaran")}
        <Kendali q={q} awalan="s" h={s} />
        <div className="gulir uang">
          <table>
            <thead>
              <tr>
                {salur.judul.map((j) => (
                  <th key={j}>{j}</th>
                ))}
                {lengkap && <th>Lampiran</th>}
              </tr>
            </thead>
            <tbody>
              {s.isi.map((b) => (
                <tr key={b.id}>
                  {b.sel.map((v, i) => (
                    <td key={i} className={i === kolomNilai ? "angka" : undefined}>
                      {i === kolomNilai ? Number(v).toLocaleString("id-ID") : v}
                    </td>
                  ))}
                  {lengkap && (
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
      </section>

      <section className="palet">
        <h2>Penerimaan iuran {tahun}</h2>
        <p id="cari">
          Nilai menurut bulan iuran yang dibayar. {terima.length} pegawai ditampilkan.
        </p>
        <form action="#cari">
          {Object.entries(q)
            .filter(([k]) => k !== "nama" && k !== "th")
            .map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
          <label>
            Cari nama pegawai <input type="search" name="nama" defaultValue={nama} />
          </label>
          <button type="submit">Cari</button>
        </form>
        {unduh("penerimaan")}
        <Kendali q={q} awalan="t" h={t} />
        <div className="gulir uang">
          <table>
            <thead>
              <tr>
                <th>Unit/Timja</th>
                <th>Nama pegawai</th>
                {BULAN.map((b) => (
                  <th key={b}>{b.slice(0, 3)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.isi.map((b) => (
                <tr key={`${b.unit}|${b.nama}`}>
                  <td>{b.unit}</td>
                  <td>{b.nama}</td>
                  {b.bulan.map((n, i) => (
                    <td key={i} className="angka">
                      {n ? n.toLocaleString("id-ID") : "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
