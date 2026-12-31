import Link from "next/link";
import { VERSI } from "@/lib/versi";

export default function Tentang() {
  return (
    <main>
      <h1>Tentang Bansos Itjen KKP</h1>
      <section className="palet tentang">
        <svg viewBox="0 0 120 120" role="img" aria-label="Tunas tumbuh di atas tumpukan koin">
          {[104, 92, 80].map((y) => (
            <ellipse key={y} cx="60" cy={y} rx="38" ry="9" fill="#d9a514" stroke="#8a6608" />
          ))}
          <path d="M60 78 C60 60 58 48 62 34" stroke="#5f7d14" strokeWidth="5" fill="none" />
          <path d="M60 56 C38 58 28 44 30 34 C50 32 60 44 60 56Z" fill="#7a9a2a" />
          <path d="M62 40 C62 22 76 12 94 14 C94 32 80 42 62 40Z" fill="#5f7d14" />
        </svg>
        <div>
          <p>
            <strong>Bansos Itjen KKP</strong> merupakan bantuan keuangan dari dan untuk pegawai
            Itjen KKP yang bersumber dari iuran bulanan pegawai, dengan nilai dan kriteria yang
            telah disepakati bersama sebagaimana tercantum di halaman{" "}
            <Link href="/kriteria">Kriteria</Link>.
          </p>
          <p>Bansos Itjen KKP dikelola oleh Tim Pengelola Dana Sosial (TPDS) Itjen KKP.</p>
          <p>Informasi lebih lanjut: hubungi admin Bansos pada unit/timja masing-masing.</p>
          <p>Versi aplikasi: {VERSI}</p>
        </div>
      </section>
    </main>
  );
}
