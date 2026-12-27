import Link from "next/link";
import { UNIT_PEGAWAI } from "@/lib/domain/unit";

const ANGKA = ["Saldo awal", "Penerimaan", "Pengeluaran", "Saldo akhir"];

export default function Beranda() {
  return (
    <main>
      <p>
        <Link href="/login">Masuk petugas</Link>
      </p>
      <h1>Dana Bansos</h1>
      <p>Iuran dan penyaluran bantuan sosial pegawai. Data keuangan belum tersambung.</p>

      <dl>
        {ANGKA.map((label) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>Belum ada data</dd>
          </div>
        ))}
      </dl>

      <h2>Unit/Timja peserta iuran</h2>
      <ul>
        {UNIT_PEGAWAI.map((nama) => (
          <li key={nama}>{nama}</li>
        ))}
      </ul>
      <footer>
        <Link href="/privasi">Kebijakan Privasi</Link>
      </footer>
    </main>
  );
}
