import { Ketentuan } from "@/components/Ketentuan";
import { VERSI } from "@/lib/versi";

export default function Tentang() {
  return (
    <main>
      <h1>Tentang Bansos Itjen KKP</h1>
      <section className="palet">
        <p>
          <strong>Bansos Itjen KKP</strong> merupakan bantuan keuangan dari dan untuk pegawai Itjen
          KKP yang bersumber dari iuran bulanan pegawai, dengan nilai dan kriteria yang telah
          disepakati bersama sebagaimana <a href="#iuran">berikut</a>.
        </p>
        <p>Bansos Itjen KKP dikelola oleh Tim Pengelola Dana Sosial (TPDS) Itjen KKP.</p>
        <p>Versi aplikasi: {VERSI}</p>
      </section>
      <Ketentuan />
    </main>
  );
}
