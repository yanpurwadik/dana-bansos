import { Ketentuan } from "@/components/Ketentuan";
import { Formulir } from "@/app/admin/pegawai/Formulir";
import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel } from "@/lib/data/repo";
import { KATEGORI_OPSI, nominalTetap } from "@/lib/domain/opsi";
import { ubahNominal } from "./aksi";

export default async function NilaiBantuan() {
  await wajibAkses("admin");
  const tetap = nominalTetap(await tabel("NilaiBantuan"));
  return (
    <main>
      <h1>Kriteria</h1>
      <Ketentuan />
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
                  <input type="number" name="nilai" min="1" defaultValue={tetap[o.kode]} required />
                </label>
              </Formulir>
            )),
        )}
      </section>
    </main>
  );
}
