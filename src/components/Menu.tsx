import Image from "next/image";
import Link from "next/link";
import { bolehBuka, type Area } from "@/lib/auth/inti";
import { penggunaSaatIni } from "@/lib/auth/pengguna";
import { Tautan } from "./Tautan";

const MENU: [string, string, Area?][] = [
  ["/", "Beranda"],
  ["/rincian", "Rincian"],
  ["/penerimaan", "Penerimaan", "penerimaan"],
  ["/penyaluran", "Penyaluran", "penyaluran"],
  ["/admin/pegawai", "Data Pegawai", "admin"],
  ["/admin/impor", "Data Lama", "admin"],
  ["/admin/nilai", "Kriteria", "admin"],
  ["/admin/akun", "Akun", "admin"],
  ["/admin/log", "Log", "admin"],
  ["/tentang", "Tentang"],
];

export async function Menu() {
  const p = await penggunaSaatIni();
  return (
    <header className="atas">
      <Link href="/" className="merek">
        <Image src="/logo-kkp.png" alt="Logo KKP" width={54} height={48} priority />
        <span>Bansos Itjen KKP</span>
      </Link>
      <nav aria-label="Menu utama">
        {MENU.filter(([, , area]) => !area || (p && bolehBuka(p.peran, p.unit, area))).map(
          ([href, label]) => (
            <Tautan key={href} href={href}>
              {label}
            </Tautan>
          ),
        )}
        {p && p.peran !== "admin" && <Tautan href="/akun">Akun</Tautan>}
      </nav>
      {p ? (
        <form method="post" action="/api/logout">
          <span>{p.nama}</span> <button type="submit">Keluar</button>
        </form>
      ) : (
        <Link href="/login" className="masuk">
          Masuk Petugas
        </Link>
      )}
    </header>
  );
}
