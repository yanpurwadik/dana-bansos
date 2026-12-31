import { Ketentuan } from "@/components/Ketentuan";
import { Formulir } from "@/app/admin/pegawai/Formulir";
import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { hariIni, rupiah } from "@/lib/domain/iuran";
import { tarifBerlaku, type Tarif } from "@/lib/domain/tarif";
import { KATEGORI } from "@/lib/domain/pegawai";
import { tabel, ubah } from "@/lib/data/repo";
import { KATEGORI_OPSI, nominalTetap } from "@/lib/domain/opsi";
import { simpanTarif } from "@/app/admin/nilai/tarif";
import { ubahNominal } from "@/app/admin/nilai/aksi";

const SEBUTAN: Record<string, string> = {
  "Eselon I": "Inspektur Jenderal (Eselon I)",
  "Eselon II": "Sekretaris Itjen dan Inspektur (Eselon II)",
  Pegawai: "Jabatan lainnya (Pegawai)",
};

export default async function NilaiBantuan() {
  const admin = (await penggunaSaatIni())?.peran === "admin";
  let tarif = await tabel("Tarif");
  // Sekali saja: tarif awal Inspektur Jenderal (Rp100.000) diganti Rp200.000.
  const lama = tarif.find(
    (t) => t.kategori === "Eselon I" && t.nominal === 100000 && t.berlaku_sejak === "2000-01-01",
  );
  if (admin && lama) {
    await ubah("Tarif", lama.id, { nominal: 200000 });
    tarif = await tabel("Tarif", { segar: true });
  }
  const bulanIni = hariIni().slice(0, 7);
  const tetap = nominalTetap(await tabel("NilaiBantuan"));
  return (
    <main>
      <h1>Kriteria</h1>
      <section className="palet">
        <h2>Nilai iuran per bulan</h2>
        <ul>
          {KATEGORI.map((k) => (
            <li key={k}>
              {SEBUTAN[k]}:{" "}
              <strong>{rupiah(tarifBerlaku(tarif as unknown as Tarif[], k, bulanIni) ?? 0)}</strong>
            </li>
          ))}
        </ul>
        {admin && (
          <>
            <h3>Ubah tarif</h3>
            {tarif.map((t) => (
              <Formulir key={String(t.id)} aksi={simpanTarif} tombol="Simpan">
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="kategori" value={t.kategori} />
                <label>
                  {SEBUTAN[String(t.kategori)]}
                  <input type="number" name="nominal" min="1" defaultValue={t.nominal} required />
                </label>
                <label>
                  Berlaku sejak
                  <input
                    type="month"
                    name="bulan"
                    defaultValue={String(t.berlaku_sejak).slice(0, 7)}
                    required
                  />
                </label>
              </Formulir>
            ))}
            <h3>Tambah tarif baru</h3>
            <Formulir aksi={simpanTarif} tombol="Tambah tarif">
              <label>
                Jabatan
                <select name="kategori">
                  {KATEGORI.map((k) => (
                    <option key={k} value={k}>
                      {SEBUTAN[k]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Nilai (Rp) <input type="number" name="nominal" min="1" required />
              </label>
              <label>
                Berlaku sejak <input type="month" name="bulan" required />
              </label>
            </Formulir>
          </>
        )}
      </section>
      <Ketentuan />
      {admin && (
        <section className="palet">
          <h2>Pengaturan nilai bantuan</h2>
          <p>Perubahan hanya berlaku untuk penyaluran baru.</p>
          {Object.entries(KATEGORI_OPSI).flatMap(([jenis, opsi]) =>
            opsi
              .filter((o) => o.nilai)
              .map((o) => (
                <Formulir key={o.kode} aksi={ubahNominal} tombol="Simpan">
                  <input type="hidden" name="kode" value={o.kode} />
                  <label>
                    {jenis}: {o.label}{" "}
                    <input
                      type="number"
                      name="nilai"
                      min="1"
                      defaultValue={tetap[o.kode]}
                      required
                    />
                  </label>
                </Formulir>
              )),
          )}
        </section>
      )}
    </main>
  );
}
