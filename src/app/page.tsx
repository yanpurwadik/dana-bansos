import Link from "next/link";
import { Kendali, potong, type Q } from "@/components/Halaman";
import { Speedometer } from "@/components/Speedometer";
import { kekuatanDonasi } from "@/lib/domain/kapasitas";
import type { Tarif } from "@/lib/domain/tarif";
import { Batang, Garis } from "@/components/Grafik";
import { RekapBulanan, RekapUnit } from "@/components/Rekap";
import { tabel } from "@/lib/data/repo";
import { daftarOrang } from "@/lib/data/orang";
import { BULAN, hariIni, rupiah } from "@/lib/domain/iuran";
import { ikutPenempatan } from "@/lib/domain/penempatan";
import {
  cariNama,
  jumlahDonatur,
  perJenis,
  rekapKas,
  ringkasTahun,
  tabelIuran,
  total,
} from "@/lib/domain/rekap";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";

export const dynamic = "force-dynamic";

export default async function Beranda({ searchParams }: { searchParams: Promise<Q> }) {
  const kini = hariIni().slice(0, 4);
  const q = await searchParams;
  const { tahun = kini, unit = "", nama = "" } = q;
  const masuk = await tabel("Penerimaan");
  const keluar = await tabel("Pengeluaran");
  const r = ringkasTahun(tahun, await tabel("SaldoAwal"), masuk, keluar);
  const orang = await daftarOrang();
  const efektif = ikutPenempatan(masuk, orang);
  const tarif = (await tabel("Tarif")) as unknown as Tarif[];
  const kekuatan = kekuatanDonasi(tahun, UNIT_PEGAWAI, orang, tarif, efektif);
  const kas = rekapKas(tahun, efektif, keluar, [...UNIT_PEGAWAI, "Bank"]);
  // Baris tanpa unit hanya berisi pengeluaran, jadi tidak perlu di tampilan penerimaan.
  const kasUnit = kas.filter((k) => k.unit !== "Tanpa unit");
  const iuran = cariNama(
    tabelIuran(tahun, efektif).filter((b) => !unit || b.unit === unit),
    nama,
  );
  const hlm = potong(iuran, q, "i");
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
        <div>
          <dt>
            Jumlah Donatur {tahun}
            {unit && ` (${unit})`}
          </dt>
          <dd>{jumlahDonatur(tahun, efektif, unit).toLocaleString("id-ID")} orang</dd>
        </div>
      </dl>

      <section className="palet">
        <h2>Kekuatan donasi {tahun}</h2>
        <p>Iuran untuk tahun {tahun} dibandingkan dengan iuran penuh seluruh pegawai unit.</p>
        <div className="speedometer">
          {kekuatan
            .filter((k) => !unit || k.unit === unit)
            .map((k) => (
              <Speedometer key={k.unit} {...k} />
            ))}
        </div>
      </section>
      <section className="palet">
        <h2>Penerimaan per unit/Timja</h2>
        <Batang data={kasUnit.map((k) => [k.unit, total(k.masuk)] as const)} />
      </section>
      <section className="palet">
        <h2>Pengeluaran per jenis</h2>
        <Batang data={perJenis(tahun, keluar)} />
      </section>
      <section className="palet">
        <h2>Pengeluaran per bulan</h2>
        <Garis data={BULAN.map((_, i) => total(kas.map((k) => k.keluar[i])))} />
      </section>
      <section className="palet">
        <h2>Neraca penerimaan dan pengeluaran</h2>
        <Batang
          data={[
            ["Penerimaan", r.penerimaan],
            ["Pengeluaran", r.pengeluaran],
          ]}
        />
      </section>
      <section className="palet">
        <h2>Rekap per unit/Timja</h2>
        <RekapUnit kas={kas} />
      </section>
      <section className="palet">
        <h2>Rekap kas per bulan</h2>
        <p>Saldo awal tahun: {rupiah(r.saldoAwal)}</p>
        <RekapBulanan
          kas={kas}
          saldoAwal={r.saldoAwal}
          bulanTerakhir={tahun < kini ? 12 : tahun > kini ? 0 : Number(hariIni().slice(5, 7))}
        />
      </section>
      <section className="palet">
        <h2 id="iuran">Iuran pegawai menurut bulan iuran</h2>
        <form action="#iuran">
          <input type="hidden" name="tahun" value={tahun} />
          <input type="hidden" name="unit" value={unit} />
          <input type="hidden" name="in" value={q.in ?? "10"} />
          <label>
            Cari nama pegawai <input type="search" name="nama" defaultValue={nama} />
          </label>
          <button type="submit">Cari</button>
        </form>
        <Kendali dasar="/" jangkar="#iuran" q={q} awalan="i" h={hlm} />
        {iuran.length === 0 ? (
          <p>Belum ada iuran untuk pilihan ini.</p>
        ) : (
          <div className="gulir uang">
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
                {hlm.isi.map((b) => (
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
      </section>
      <footer>
        <Link href="/privasi">Kebijakan Privasi</Link>
      </footer>
    </main>
  );
}
