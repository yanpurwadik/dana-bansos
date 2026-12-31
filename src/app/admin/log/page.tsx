import { Formulir } from "@/app/admin/pegawai/Formulir";
import { wajibAkses } from "@/lib/auth/pengguna";
import { daftarOrang } from "@/lib/data/orang";
import { tabel, type Baris } from "@/lib/data/repo";
import { rupiah } from "@/lib/domain/iuran";
import { pulihkan } from "./aksi";

const wib = (iso: unknown) =>
  new Date(String(iso)).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });

export default async function Log() {
  await wajibAkses("admin");
  const nama = new Map((await daftarOrang()).map((o) => [o.id, o.nama]));
  const terhapus: [string, Baris][] = [];
  for (const sheet of ["Penerimaan", "Pengeluaran", "Penempatan"]) {
    const semua = await tabel(sheet, { termasukDihapus: true });
    semua.filter((b) => b.dihapus_pada).forEach((b) => terhapus.push([sheet, b]));
  }
  terhapus.sort((a, b) => String(b[1].dihapus_pada).localeCompare(String(a[1].dihapus_pada)));
  const log = (await tabel("Log")).slice(-200).reverse();

  return (
    <main>
      <h1>Log dan pemulihan</h1>
      <section className="palet">
        <h2>Data terhapus ({terhapus.length})</h2>
        <div className="daftar">
          {terhapus.slice(0, 50).map(([sheet, b]) => (
            <div key={String(b.id)}>
              <p>
                {sheet}: {b.nama || b.nama_penerima || nama.get(String(b.pegawai_id))},{" "}
                {b.jenis || `${b.unit} ${b.bulan_mulai}`} {b.nilai ? rupiah(Number(b.nilai)) : ""}{" "}
                (dihapus {wib(b.dihapus_pada)})
              </p>
              <Formulir aksi={pulihkan} tombol="Pulihkan">
                <input type="hidden" name="sheet" value={sheet} />
                <input type="hidden" name="id" value={b.id} />
              </Formulir>
            </div>
          ))}
        </div>
      </section>
      <section className="palet">
        <h2>200 aktivitas terakhir</h2>
        <div className="daftar">
          {log.map((l, i) => (
            <details key={i}>
              <summary>
                {wib(l.waktu)}: {l.pengguna}, {l.aksi} {l.sheet}
              </summary>
              <pre className="gulir">
                {l.nilai_lama ? `Lama: ${l.nilai_lama}\n` : ""}Baru: {l.nilai_baru}
              </pre>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
