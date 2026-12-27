import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel, type Baris } from "@/lib/data/repo";
import { JUDUL_CSV, KATEGORI } from "@/lib/domain/pegawai";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";
import { impor, simpan, tambahTarif } from "./aksi";
import { Formulir } from "./Formulir";

function Isian({ p }: { p?: Baris }) {
  return (
    <>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <input
        name="nama"
        aria-label="Nama"
        placeholder="Nama"
        defaultValue={p?.nama}
        required
      />{" "}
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
  const semua = await tabel("Pegawai");
  const daftar = semua
    .filter((p) => p.unit === unit)
    .sort((a, b) => String(a.nama).localeCompare(String(b.nama)));
  const tarif = await tabel("Tarif");
  const contoh = `data:text/csv;charset=utf-8,${encodeURIComponent(`${JUDUL_CSV}\nContoh Nama;HO;Pegawai;2027-01;\n`)}`;

  return (
    <main>
      <h1>Data pegawai</h1>
      <p>Total {semua.length} pegawai.</p>

      <h2>Impor dari CSV</h2>
      <p>
        <a href={contoh} download="templat-pegawai.csv">
          Unduh templat
        </a>
      </p>
      <Formulir aksi={impor} tombol="Impor">
        <input type="file" name="berkas" accept=".csv" required />
      </Formulir>

      <h2>Tambah satu pegawai</h2>
      <Formulir aksi={simpan} tombol="Tambah">
        <Isian />
      </Formulir>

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
      {daftar.map((p) => (
        <details key={String(p.id)}>
          <summary>
            {p.nama} ({p.kategori})
          </summary>
          <Formulir aksi={simpan} tombol="Simpan">
            <Isian p={p} />
          </Formulir>
        </details>
      ))}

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
    </main>
  );
}
