export default function PenyiapanGoogle() {
  return (
    <main>
      <h1>Penyiapan Google</h1>
      <p>Masukkan kata kunci penyiapan, lalu login dengan akun Google khusus aplikasi.</p>
      <form method="post" action="/api/google/start">
        <label>
          Kata kunci penyiapan <input type="password" name="kunci" required />
        </label>{" "}
        <button type="submit">Hubungkan Google</button>
      </form>
    </main>
  );
}
