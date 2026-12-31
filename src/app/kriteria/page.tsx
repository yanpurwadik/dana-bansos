import { Ketentuan } from "@/components/Ketentuan";
import { Formulir } from "@/app/admin/pegawai/Formulir";
import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { hariIni, rupiah } from "@/lib/domain/iuran";
import { catat } from "@/lib/data/log";
import { KATEGORI } from "@/lib/domain/pegawai";
import { hapusBaris, tabel, ubah } from "@/lib/data/repo";
import { KATEGORI_OPSI, nominalTetap } from "@/lib/domain/opsi";
import { simpanTarif } from "@/app/admin/nilai/tarif";
import { ubahNominal } from "@/app/admin/nilai/aksi";

const SEBUTAN: Record<string, string> = {
  "Eselon I": "Inspektur Jenderal (Eselon I)",
  "Eselon II": "Sekretaris Itjen dan Inspektur (Eselon II)",
  Pegawai: "Jabatan lainnya (Pegawai)",
};

export default async function Kriteria() {
  const admin = (await penggunaSaatIni())?.peran === "admin";
  let tarif = await tabel("Tarif");
  // Membetulkan tarif Inspektur Jenderal yang salah: sisakan satu, Rp200.000.
  const irjen = tarif.filter((t) => t.kategori === "Eselon I");
  if (admin && irjen.some((t) => Number(t.nominal) === 100000 || Number(t.nominal) < 1000)) {
    await ubah("Tarif", irjen[0].id, { nominal: 200000, berlaku_sejak: "2000-01-01" });
    for (const t of irjen.slice(1)) await hapusBaris("Tarif", t.id);
    await catat("sistem", "perbaikan", "Tarif", irjen, { kategori: "Eselon I", nominal: 200000 });
    tarif = await tabel("Tarif", { segar: true });
  }
  const bulanIni = hariIni().slice(0, 7);
  // Tarif yang sedang berlaku untuk tiap jabatan.
  const berlaku = KATEGORI.map((kategori) => ({
    kategori,
    baris: tarif
      .filter((t) => t.kategori === kategori && String(t.berlaku_sejak) <= `${bulanIni}-01`)
      .sort((a, b) => String(a.berlaku_sejak).localeCompare(String(b.berlaku_sejak)))
      .at(-1),
  }));
  const tetap = nominalTetap(await tabel("NilaiBantuan"));
  return (
    <main>
      <h1>Kriteria</h1>
      <Ketentuan />
      <section className="palet">
        <h2>Nilai iuran per bulan</h2>
        {!admin && (
          <ul>
            {berlaku.map(({ kategori, baris }) => (
              <li key={kategori}>
                {SEBUTAN[kategori]}: <strong>{rupiah(Number(baris?.nominal ?? 0))}</strong>
              </li>
            ))}
          </ul>
        )}
        {admin &&
          berlaku.map(({ kategori, baris }) => (
            <Formulir key={kategori} aksi={simpanTarif} tombol="Simpan">
              <input type="hidden" name="id" value={baris?.id ?? ""} />
              <input type="hidden" name="kategori" value={kategori} />
              <label>
                {SEBUTAN[kategori]}
                <input
                  name="nominal"
                  inputMode="numeric"
                  defaultValue={Number(baris?.nominal ?? 0).toLocaleString("id-ID")}
                  required
                />
              </label>
              <label>
                Berlaku sejak
                <input
                  type="month"
                  name="bulan"
                  defaultValue={String(baris?.berlaku_sejak ?? "").slice(0, 7)}
                  required
                />
              </label>
            </Formulir>
          ))}
        {admin && (
          <details>
            <summary>Tambah tarif untuk periode baru</summary>
            <p>Hanya dipakai bila ada ketentuan tarif baru, agar tarif periode lama tetap.</p>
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
                Nilai (Rp) <input name="nominal" inputMode="numeric" required />
              </label>
              <label>
                Berlaku sejak <input type="month" name="bulan" required />
              </label>
            </Formulir>
          </details>
        )}
      </section>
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
                      inputMode="numeric"
                      name="nilai"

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
