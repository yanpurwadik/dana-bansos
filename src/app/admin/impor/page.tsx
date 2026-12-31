import { Formulir } from "@/app/admin/pegawai/Formulir";
import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel } from "@/lib/data/repo";
import { hariIni } from "@/lib/domain/iuran";
import { JUDUL_IMPOR } from "@/lib/domain/impor";
import { simpanSaldoAwal } from "./aksi";
import { FormImpor } from "./FormImpor";

export default async function DataLama() {
  await wajibAkses("admin");
  const awal = (await tabel("SaldoAwal"))[0];
  return (
    <main>
      <h1>Saldo awal dan data lama</h1>
      <section className="palet">
        <h2>1. Saldo awal</h2>
        <p>Uang kas pada tanggal mulai, sebelum semua transaksi yang dicatat di aplikasi.</p>
        <Formulir aksi={simpanSaldoAwal} tombol="Simpan saldo awal">
          <label>
            Tanggal{" "}
            <input
              type="date"
              name="tanggal"
              defaultValue={awal?.tanggal}
              max={hariIni()}
              required
            />
          </label>{" "}
          <label>
            Nilai <input name="nilai" inputMode="numeric" defaultValue={awal?.nilai} required />
          </label>{" "}
          <label>
            Keterangan <input name="keterangan" defaultValue={awal?.keterangan} />
          </label>
        </Formulir>
      </section>
      <section className="palet">
        <h2>2. Data lama</h2>
        <ul className="unduh">
          {Object.entries(JUDUL_IMPOR).map(([nama, judul]) => (
            <li key={nama}>
              <a
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(`${judul}\n`)}`}
                download={`templat-${nama.toLowerCase()}.csv`}
              >
                Unduh templat {nama.toLowerCase()}
              </a>
            </li>
          ))}
        </ul>
        <FormImpor />
      </section>
    </main>
  );
}
