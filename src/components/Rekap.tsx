import { BULAN } from "@/lib/domain/iuran";
import { total, type rekapKas } from "@/lib/domain/rekap";

type Kas = ReturnType<typeof rekapKas>;
const angka = (n: number) => (n ? n.toLocaleString("id-ID") : "-");
const jumlahBulan = (kas: Kas, arah: "masuk" | "keluar") =>
  BULAN.map((_, i) => total(kas.map((k) => k[arah][i])));

export function RekapUnit({ kas }: { kas: Kas }) {
  const baris = [
    ...kas.map((k) => [k.unit, total(k.masuk), total(k.keluar)] as const),
    ["Jumlah", total(jumlahBulan(kas, "masuk")), total(jumlahBulan(kas, "keluar"))] as const,
  ];
  return (
    <div className="gulir">
      <table>
        <thead>
          <tr>
            <th>Unit/Timja</th>
            <th>Penerimaan</th>
            <th>Pengeluaran</th>
            <th>Selisih</th>
          </tr>
        </thead>
        <tbody>
          {baris.map(([unit, m, k]) => (
            <tr key={unit}>
              <td>{unit}</td>
              <td className="angka">{angka(m)}</td>
              <td className="angka">{angka(k)}</td>
              <td className="angka">{(m - k).toLocaleString("id-ID")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Penerimaan per unit; pengeluaran dari satu pintu sehingga hanya ditampilkan totalnya. */
export function RekapBulanan({
  kas,
  saldoAwal,
  bulanTerakhir,
}: {
  kas: Kas;
  saldoAwal: number;
  bulanTerakhir: number;
}) {
  const masuk = jumlahBulan(kas, "masuk");
  const keluar = jumlahBulan(kas, "keluar");
  const saldo = masuk.map(
    (_, i) => saldoAwal + total(masuk.slice(0, i + 1)) - total(keluar.slice(0, i + 1)),
  );
  const bawah = [
    ["Total penerimaan", masuk],
    ["Total pengeluaran", keluar],
  ] as const;

  return (
    <div className="gulir">
      <table>
        <thead>
          <tr>
            <th>Unit/Timja</th>
            {BULAN.map((b) => (
              <th key={b}>{b.slice(0, 3)}</th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {kas
            .filter((k) => k.unit !== "Tanpa unit")
            .map((k) => (
              <tr key={k.unit}>
                <td>{k.unit}</td>
                {k.masuk.map((n, i) => (
                  <td key={i} className="angka">
                    {angka(n)}
                  </td>
                ))}
                <td className="angka">{angka(total(k.masuk))}</td>
              </tr>
            ))}
        </tbody>
        <tfoot>
          {bawah.map(([label, data]) => (
            <tr key={label}>
              <th>{label}</th>
              {data.map((n, i) => (
                <td key={i} className="angka">
                  {angka(n)}
                </td>
              ))}
              <td className="angka">{angka(total(data))}</td>
            </tr>
          ))}
          <tr>
            <th>Saldo akhir bulan</th>
            {saldo.map((n, i) => (
              <td key={i} className="angka">
                {i < bulanTerakhir ? n.toLocaleString("id-ID") : "-"}
              </td>
            ))}
            <td className="angka">{(saldo[11] ?? saldoAwal).toLocaleString("id-ID")}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
