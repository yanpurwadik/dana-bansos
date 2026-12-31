import { wajibAkses } from "@/lib/auth/pengguna";
import { daftarOrang } from "@/lib/data/orang";
import type { Penempatan } from "@/lib/domain/penempatan";
import { tabel } from "@/lib/data/repo";
import { JUDUL_CSV, KATEGORI } from "@/lib/domain/pegawai";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";
import { hapusPenempatan, impor, simpan, tambahTarif } from "./aksi";
import { Formulir } from "./Formulir";

function Isian({ p, nama }: { p?: Penempatan; nama?: boolean }) {
  return (
    <>
      {nama && <input name="nama" aria-label="Nama" placeholder="Nama" required />}{" "}
      <select name="unit" aria-label="Unit" defaultValue={p?.unit}>
        {UNIT_PEGAWAI.map((u) => (
          <option key={u}>{u}</option>
        ))}
      </select>{" "}
      <select name="kategori" aria-label="Kategori" defaultValue={p?.kategori}>
        {KATEGORI.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>{" "}
      <label>
        Mulai <input type="month" name="bulan_mulai" defaultValue={p?.bulan_mulai} required />
      </label>{" "}
      <label>
        Berakhir <input type="month" name="bulan_berakhir" defaultValue={p?.bulan_berakhir} />
      </label>
    </>
  );
}

export default async function DataPegawai({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string }>;
}) {
  await wajibAkses("admin");
  const { unit = UNIT_PEGAWAI[0] } = await searchParams;
  const semua = await daftarOrang();
  const daftar = semua
    .filter((o) => o.riwayat.some((r) => r.unit === unit))
    .sort((a, b) => a.nama.localeCompare(b.nama));
  const tarif = await tabel("Tarif");
  const contoh = `data:text/csv;charset=utf-8,${encodeURIComponent(`${JUDUL_CSV}\nContoh Nama;HO;Pegawai;2027-01;\n`)}`;

  return (
    <main>
      <h1>Data pegawai</h1>
      <p>Total {semua.length} pegawai.</p>

      <section className="palet">
        <h2>Impor dari CSV</h2>
        <p>
          <a href={contoh} download="templat-pegawai.csv">
            Unduh templat
          </a>
        </p>
        <Formulir aksi={impor} tombol="Impor">
          <input type="file" name="berkas" accept=".csv" required />
        </Formulir>
      </section>
      <section className="palet">
        <h2>Tambah satu pegawai</h2>
        <Formulir aksi={simpan} tombol="Tambah">
          <Isian nama />
        </Formulir>
      </section>
      <section className="palet">
        <h2>Daftar per unit</h2>
        <form>
          <select name="unit" aria-label="Unit" defaultValue={unit}>
            {UNIT_PEGAWAI.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>{" "}
          <button type="submit">Tampilkan</button>
        </form>
        {daftar.length === 0 && <p>Belum ada pegawai di unit ini.</p>}
        <div className="daftar">
          {daftar.map((o) => (
            <details key={o.id}>
              <summary>
                {o.nama} (sekarang/terakhir: {o.riwayat.at(-1)?.unit})
              </summary>
              <h3>Riwayat penempatan</h3>
              {o.riwayat.map((r, i) => (
                <div key={r.id ?? i}>
                  <p>
                    {r.unit}, {r.kategori}, {r.bulan_mulai} s.d. {r.bulan_berakhir || "sekarang"}
                  </p>
                  {r.id && (
                    <>
                      <Formulir aksi={simpan} tombol="Koreksi">
                        <input type="hidden" name="pegawai_id" value={o.id} />
                        <input type="hidden" name="id" value={r.id} />
                        <Isian p={r} />
                      </Formulir>
                      {r.id !== o.id && (
                        <Formulir aksi={hapusPenempatan} tombol="Hapus penempatan">
                          <input type="hidden" name="id" value={r.id} />
                          <label>
                            <input type="checkbox" name="yakin" value="ya" required /> Ya, hapus
                          </label>
                        </Formulir>
                      )}
                    </>
                  )}
                </div>
              ))}
              <h3>Mutasi</h3>
              <Formulir aksi={simpan} tombol="Simpan mutasi">
                <input type="hidden" name="pegawai_id" value={o.id} />
                <Isian />
              </Formulir>
            </details>
          ))}
        </div>
      </section>
      <section className="palet">
        <h2>Tarif iuran</h2>
        <ul>
          {tarif.map((t) => (
            <li key={String(t.id)}>
              {t.kategori}: Rp{Number(t.nominal).toLocaleString("id-ID")} sejak {t.berlaku_sejak}
            </li>
          ))}
        </ul>
        <Formulir aksi={tambahTarif} tombol="Tambah tarif">
          <select name="kategori" aria-label="Kategori">
            {KATEGORI.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>{" "}
          <input
            type="number"
            name="nominal"
            aria-label="Nominal"
            placeholder="Rupiah"
            min="1"
            required
          />{" "}
          <label>
            Berlaku sejak <input type="month" name="bulan" required />
          </label>
        </Formulir>
      </section>
    </main>
  );
}
