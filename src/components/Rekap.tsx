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

export function RekapBulanan({ kas }: { kas: Kas }) {
  const semua = {
    unit: "Jumlah",
    masuk: jumlahBulan(kas, "masuk"),
    keluar: jumlahBulan(kas, "keluar"),
  };
  return (
    <div className="gulir">
      <table>
        <thead>
          <tr>
            <th>Unit/Timja</th>
            <th>Kas</th>
            {BULAN.map((b) => (
              <th key={b}>{b.slice(0, 3)}</th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {[...kas, semua].flatMap((k) =>
            (["masuk", "keluar"] as const).map((arah) => (
              <tr key={`${k.unit}-${arah}`}>
                <td>{k.unit}</td>
                <td>{arah === "masuk" ? "Masuk" : "Keluar"}</td>
                {k[arah].map((n, i) => (
                  <td key={i} className="angka">
                    {angka(n)}
                  </td>
                ))}
                <td className="angka">{angka(total(k[arah]))}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  );
}
