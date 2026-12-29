import Link from "next/link";
import { tabel } from "@/lib/data/repo";
import { daftarOrang } from "@/lib/data/orang";
import { BULAN, hariIni, rupiah } from "@/lib/domain/iuran";
import { ikutPenempatan } from "@/lib/domain/penempatan";
import { ringkasTahun, tabelIuran } from "@/lib/domain/rekap";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";

export const dynamic = "force-dynamic";

export default async function Beranda({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string; unit?: string }>;
}) {
  const kini = hariIni().slice(0, 4);
  const { tahun = kini, unit = "" } = await searchParams;
  const masuk = await tabel("Penerimaan");
  const r = ringkasTahun(tahun, await tabel("SaldoAwal"), masuk, await tabel("Pengeluaran"));
  const iuran = tabelIuran(tahun, ikutPenempatan(masuk, await daftarOrang())).filter(
    (b) => !unit || b.unit === unit,
  );
  const daftarTahun = [
    ...new Set([kini, tahun, ...masuk.map((b) => String(b.tanggal_terima).slice(0, 4))]),
    ...masuk.map((b) => String(b.tahun_iuran)),
  ];
  const pilihan = [...new Set(daftarTahun.filter((t) => /^\d{4}$/.test(t)))].sort().reverse();
  const kartu = [
    ["Saldo awal", r.saldoAwal],
    ["Penerimaan", r.penerimaan],
    ["Pengeluaran", r.pengeluaran],
    ["Saldo akhir", r.saldoAkhir],
  ] as const;

  return (
    <main>
      <h1>Dana Bansos {tahun}</h1>
      <form>
        <select name="tahun" aria-label="Tahun" defaultValue={tahun}>
          {pilihan.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>{" "}
        <select name="unit" aria-label="Unit" defaultValue={unit}>
          <option value="">Semua unit</option>
          {UNIT_PEGAWAI.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </select>{" "}
        <button type="submit">Tampilkan</button>
      </form>

      <dl>
        {kartu.map(([label, nilai]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{rupiah(nilai)}</dd>
          </div>
        ))}
      </dl>

      <h2>Iuran pegawai menurut bulan iuran</h2>
      {iuran.length === 0 ? (
        <p>Belum ada iuran untuk pilihan ini.</p>
      ) : (
        <div className="gulir">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Unit/Timja</th>
                {BULAN.map((b) => (
                  <th key={b}>{b.slice(0, 3)}</th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {iuran.map((b) => (
                <tr key={`${b.nama}|${b.unit}`}>
                  <td>{b.nama}</td>
                  <td>{b.unit}</td>
                  {b.bulan.map((n, i) => (
                    <td key={i} className="angka">
                      {n ? n.toLocaleString("id-ID") : "-"}
                    </td>
                  ))}
                  <td className="angka">{b.total.toLocaleString("id-ID")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <footer>
        <Link href="/privasi">Kebijakan Privasi</Link>
      </footer>
    </main>
  );
}
