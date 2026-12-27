import { wajibAkses } from "@/lib/auth/pengguna";

export default async function Halaman() {
  const p = await wajibAkses("admin");
  return (
    <main>
      <h1>Administrasi</h1>
      <p>Masuk sebagai {p.nama}. Isian halaman ini dibuat pada tugas T5.</p>
      <form method="post" action="/api/logout">
        <button type="submit">Keluar</button>
      </form>
    </main>
  );
}
