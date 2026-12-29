import { Formulir } from "@/app/admin/pegawai/Formulir";
import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel } from "@/lib/data/repo";
import { saldoKini } from "@/lib/data/saldo";
import { daftarOrang } from "@/lib/data/orang";
import { hariIni, rupiah } from "@/lib/domain/iuran";
import { JENIS_BANTUAN, jenisDiizinkan } from "@/lib/domain/saldo";
import { Unggah } from "./Unggah";
import { catatPenyaluran, hapusPenyaluran, ubahPenyaluran } from "./aksi";

export default async function Penyaluran({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string }>;
}) {
  const p = await wajibAkses("penyaluran");
  const kini = hariIni();
  const { tahun = kini.slice(0, 4) } = await searchParams;
  const jenis = jenisDiizinkan(p);
  const bantuan = jenis.includes(JENIS_BANTUAN[0]);
  const saldo = await saldoKini(false);
  const pegawai = (await daftarOrang()).sort((a, b) => a.nama.localeCompare(b.nama));
  const daftar = (await tabel("Pengeluaran"))
    .filter((b) => jenis.includes(String(b.jenis)) && String(b.tanggal).startsWith(tahun))
    .sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));

  const lampiran = await tabel("Lampiran");

  return (
    <main>
      <h1>Penyaluran</h1>
      <p>
        Saldo saat ini: <strong>{rupiah(saldo)}</strong>
      </p>
      {saldo < 0 && <p role="alert">Perhatian: saldo minus. Periksa catatan terakhir.</p>}

      <Formulir aksi={catatPenyaluran} tombol="Simpan penyaluran">
        <p>
          <label>
            Jenis{" "}
            <select name="jenis" required>
              {jenis.map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </label>
        </p>
        {bantuan && (
          <p>
            <label>
              Penerima (kosongkan untuk biaya bank){" "}
              <select name="pegawai_id">
                <option value="">Pilih pegawai</option>
                {pegawai.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.nama} ({x.riwayat.at(-1)?.unit})
                  </option>
                ))}
              </select>
            </label>
          </p>
        )}
        <p>
          <label>
            Tanggal <input type="date" name="tanggal" defaultValue={kini} max={kini} required />
          </label>{" "}
          <label>
            Nilai <input type="number" name="nilai" min="1" required />
          </label>
        </p>
        <label>
          Keterangan <input name="keterangan" />
        </label>
      </Formulir>

      <h2>Daftar tahun {tahun}</h2>
      <form>
        <input type="number" name="tahun" aria-label="Tahun" defaultValue={tahun} />{" "}
        <button type="submit">Tampilkan</button>
      </form>
      <p>
        {daftar.length} catatan, total{" "}
        <strong>{rupiah(daftar.reduce((t, b) => t + Number(b.nilai), 0))}</strong>
      </p>
      {daftar.map((b) => (
        <details key={String(b.id)}>
          <summary>
            {b.tanggal}: {b.nama_penerima} ({b.unit}), {b.jenis}, {rupiah(Number(b.nilai))}
          </summary>
          <p>Dicatat oleh {b.dibuat_oleh}.</p>
          <ul>
            {lampiran
              .filter((l) => l.pengeluaran_id === b.id)
              .map((l) => (
                <li key={String(l.id)}>
                  <a href={`/api/lampiran/${l.id}`} target="_blank">
                    {l.nama_file}
                  </a>
                </li>
              ))}
          </ul>
          <Unggah id={String(b.id)} />
          <Formulir aksi={ubahPenyaluran} tombol="Simpan perubahan">
            <input type="hidden" name="id" value={b.id} />
            <input type="date" name="tanggal" aria-label="Tanggal" defaultValue={b.tanggal} />{" "}
            <input type="number" name="nilai" aria-label="Nilai" min="1" defaultValue={b.nilai} />{" "}
            <input name="keterangan" aria-label="Keterangan" defaultValue={b.keterangan} />
          </Formulir>
          <Formulir aksi={hapusPenyaluran} tombol="Hapus">
            <input type="hidden" name="id" value={b.id} />
            <label>
              <input type="checkbox" name="yakin" value="ya" required /> Ya, hapus catatan ini
            </label>
          </Formulir>
        </details>
      ))}
    </main>
  );
}
