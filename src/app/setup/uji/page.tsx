export default function UjiTulis() {
  return (
    <main>
      <h1>Uji tulis data</h1>
      <p>Menambah satu baris di sheet Log, lalu membacanya kembali.</p>
      <form method="post" action="/api/uji">
        <label>
          Kata kunci penyiapan <input type="password" name="kunci" required />
        </label>{" "}
        <button type="submit">Uji</button>
      </form>
    </main>
  );
}
