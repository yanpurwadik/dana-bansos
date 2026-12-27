import { Formulir } from "@/app/admin/pegawai/Formulir";
import type { Baris } from "@/lib/data/repo";
import { BULAN, rupiah } from "@/lib/domain/iuran";
import { hapusPenerimaan, ubahPenerimaan } from "./kelola";

export function Daftar({ baris, kini }: { baris: Baris[]; kini: string }) {
  if (!baris.length) return <p>Tidak ada catatan pada periode ini.</p>;
  return baris.map((b) => (
    <details key={String(b.id)}>
      <summary>
        {b.tanggal_terima}: {b.nama} ({b.unit}){" "}
        {b.jenis === "iuran" && `${BULAN[Number(b.bulan_iuran) - 1]} ${b.tahun_iuran}`},{" "}
        {rupiah(Number(b.nilai))}
      </summary>
      <p>Dicatat oleh {b.dibuat_oleh}.</p>
      <Formulir aksi={ubahPenerimaan} tombol="Simpan perubahan">
        <input type="hidden" name="id" value={b.id} />
        <label>
          Tanggal terima{" "}
          <input type="date" name="tanggal" defaultValue={b.tanggal_terima} max={kini} required />
        </label>{" "}
        {b.jenis === "bunga bank" && (
          <label>
            Nilai <input type="number" name="nilai" min="1" defaultValue={b.nilai} required />
          </label>
        )}{" "}
        <label>
          Keterangan <input name="keterangan" defaultValue={b.keterangan} />
        </label>
      </Formulir>
      <Formulir aksi={hapusPenerimaan} tombol="Hapus">
        <input type="hidden" name="id" value={b.id} />
        <label>
          <input type="checkbox" name="yakin" value="ya" required /> Ya, hapus catatan ini
        </label>
      </Formulir>
    </details>
  ));
}
