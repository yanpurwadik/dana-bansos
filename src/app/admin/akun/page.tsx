import { GantiSandi } from "@/app/akun/GantiSandi";
import { Formulir } from "@/app/admin/pegawai/Formulir";
import { wajibAkses } from "@/lib/auth/pengguna";
import { tabel } from "@/lib/data/repo";
import { PERAN } from "@/lib/domain/akun";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";
import { buatAkun, kelolaAkun } from "./aksi";

export default async function Akun() {
  await wajibAkses("admin");
  const akun = await tabel("Pengguna");
  return (
    <main>
      <h1>Akun</h1>
      <GantiSandi />
      <section className="palet">
        <h2>Akun baru</h2>
        <Formulir aksi={buatAkun} tombol="Buat akun">
          <input name="username" aria-label="Nama pengguna" placeholder="Nama pengguna" required />{" "}
          <input name="nama" aria-label="Nama" placeholder="Nama" required />{" "}
          <select name="peran" aria-label="Peran">
            {PERAN.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>{" "}
          <select name="unit" aria-label="Unit (untuk operator)">
            {UNIT_PEGAWAI.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </Formulir>
      </section>
      <section className="palet">
        <h2>Daftar akun</h2>
        <div className="daftar">
          {akun.map((a) => (
            <details key={String(a.id)}>
              <summary>
                {a.username} ({a.peran}
                {a.unit ? `, ${a.unit}` : ""}){a.aktif === "ya" ? "" : ", nonaktif"}
              </summary>
              <Formulir aksi={kelolaAkun} tombol="Reset kata sandi">
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="tindakan" value="sandi" />
              </Formulir>
              <Formulir aksi={kelolaAkun} tombol={a.aktif === "ya" ? "Nonaktifkan" : "Aktifkan"}>
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="tindakan" value="status" />
              </Formulir>
              <Formulir aksi={kelolaAkun} tombol="Hapus">
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="tindakan" value="hapus" />
                <label>
                  <input type="checkbox" name="yakin" value="ya" required /> Ya, hapus permanen
                </label>
              </Formulir>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
