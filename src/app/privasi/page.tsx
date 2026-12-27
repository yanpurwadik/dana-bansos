import Link from "next/link";

export const metadata = { title: "Kebijakan Privasi · Dana Bansos" };

export default function Privasi() {
  return (
    <main>
      <h1>Kebijakan Privasi</h1>
      <p>
        Dana Bansos adalah aplikasi internal untuk mencatat iuran dan penyaluran bantuan sosial
        pegawai.
      </p>

      <h2>Akses ke akun Google</h2>
      <p>
        Aplikasi terhubung ke satu akun Google milik pengelola dengan izin drive.file, sehingga
        hanya dapat mengakses berkas dan folder yang dibuat oleh aplikasi ini. Akses dipakai untuk
        menyimpan dan membaca data keuangan serta lampiran transaksi. Aplikasi tidak meminta akses
        ke akun Google pegawai atau pengunjung.
      </p>

      <h2>Data yang dicatat</h2>
      <p>
        Nama pegawai, unit/Timja, iuran, penyaluran beserta jenis bantuan, lampiran, serta akun dan
        aktivitas petugas. Nama, unit, jenis bantuan, tanggal, dan nilai dapat dilihat tanpa login.
        Lampiran dan jejak petugas hanya untuk petugas yang login.
      </p>

      <h2>Penyimpanan dan pembagian</h2>
      <p>
        Data disimpan di Google Drive pengelola dan diproses melalui hosting Vercel. Data dari akun
        Google tidak dijual dan tidak dipakai untuk iklan.
      </p>

      <h2>Koreksi atau penghapusan</h2>
      <p>Hubungi Administrator aplikasi. Akses Google dapat dicabut kapan saja oleh pengelola.</p>
      <p>
        <Link href="/">Kembali ke beranda</Link>
      </p>
    </main>
  );
}
