import Image from "next/image";

export default async function Masuk({
  searchParams,
}: {
  searchParams: Promise<{ gagal?: string }>;
}) {
  const { gagal } = await searchParams;
  return (
    <main className="login">
      <div className="login-kartu">
        <div className="login-kepala">
          <Image src="/logo-kkp.png" alt="Logo KKP" width={90} height={80} priority />
          <h1>Bansos Itjen KKP</h1>
          <p>Masuk sebagai petugas</p>
        </div>
        <form method="post" action="/api/login">
          {gagal && <p role="alert">Nama pengguna atau kata sandi salah.</p>}
          <label>
            Nama pengguna <input name="username" autoComplete="username" required autoFocus />
          </label>
          <label>
            Kata sandi{" "}
            <input type="password" name="sandi" autoComplete="current-password" required />
          </label>
          <button type="submit">Masuk</button>
        </form>
        <p className="login-catatan">Lupa kata sandi? Hubungi Administrator.</p>
      </div>
    </main>
  );
}
