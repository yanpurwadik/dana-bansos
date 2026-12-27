export default async function Masuk({
  searchParams,
}: {
  searchParams: Promise<{ gagal?: string }>;
}) {
  const { gagal } = await searchParams;
  return (
    <main>
      <h1>Masuk</h1>
      {gagal && <p role="alert">Nama pengguna atau kata sandi salah.</p>}
      <form method="post" action="/api/login">
        <p>
          <label>
            Nama pengguna <input name="username" autoComplete="username" required />
          </label>
        </p>
        <p>
          <label>
            Kata sandi{" "}
            <input type="password" name="sandi" autoComplete="current-password" required />
          </label>
        </p>
        <button type="submit">Masuk</button>
      </form>
    </main>
  );
}
