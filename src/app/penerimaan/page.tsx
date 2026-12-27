import { wajibAkses } from "@/lib/auth/pengguna";

export default async function Halaman() {
  const p = await wajibAkses("penerimaan");
  return (
    <main>
      <h1>Penerimaan</h1>
      <p>Masuk sebagai {p.nama}. Isian halaman ini dibuat pada tugas T6.</p>
      <form method="post" action="/api/logout">
        <button type="submit">Keluar</button>
      </form>
    </main>
  );
}
