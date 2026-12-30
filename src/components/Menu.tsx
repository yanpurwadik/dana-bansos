import Link from "next/link";
import { bolehBuka } from "@/lib/auth/inti";
import { penggunaSaatIni } from "@/lib/auth/pengguna";

export async function Menu() {
  const p = await penggunaSaatIni();
  return (
    <nav>
      <Link href="/">Beranda</Link>
      <Link href="/rincian">Rincian</Link>
      {p && bolehBuka(p.peran, p.unit, "penerimaan") && <Link href="/penerimaan">Penerimaan</Link>}
      {p && bolehBuka(p.peran, p.unit, "penyaluran") && <Link href="/penyaluran">Penyaluran</Link>}
      {p && bolehBuka(p.peran, p.unit, "admin") && <Link href="/admin/pegawai">Data pegawai</Link>}
      {p && bolehBuka(p.peran, p.unit, "admin") && <Link href="/admin/impor">Data lama</Link>}
      {p && bolehBuka(p.peran, p.unit, "admin") && <Link href="/admin/nilai">Nominal</Link>}
      {p && bolehBuka(p.peran, p.unit, "admin") && <Link href="/admin/akun">Akun</Link>}
      {p && bolehBuka(p.peran, p.unit, "admin") && <Link href="/admin/log">Log</Link>}
      {p ? (
        <form method="post" action="/api/logout">
          <span>{p.nama}</span> <button type="submit">Keluar</button>
        </form>
      ) : (
        <Link href="/login">Masuk petugas</Link>
      )}
    </nav>
  );
}
