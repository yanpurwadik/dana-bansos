export default function BuatAkun() {
  return (
    <main>
      <h1>Buat akun awal</h1>
      <p>Hanya bisa dipakai saat belum ada akun. Klik satu kali saja.</p>
      <form method="post" action="/api/akun">
        <label>
          Kata kunci penyiapan <input type="password" name="kunci" required />
        </label>{" "}
        <button type="submit">Buat akun</button>
      </form>
    </main>
  );
}
