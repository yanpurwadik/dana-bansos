export function env(nama: string): string {
  const nilai = process.env[nama]?.trim();
  if (!nilai) throw new Error(`Variabel ${nama} belum diisi`);
  return nilai;
}

export class GalatGoogle extends Error {
  constructor(
    readonly status: number,
    pesan: string,
  ) {
    super(`Google menolak (${status}): ${pesan}`);
  }
}

export async function panggil<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store" });
  const data = await res.json();
  if (!res.ok) {
    const pesan = data.error_description ?? data.error?.message ?? data.error;
    throw new GalatGoogle(res.status, pesan);
  }
  return data as T;
}

export function mintaToken(isian: Record<string, string>) {
  return panggil<{ access_token: string; refresh_token?: string }>(
    "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      body: new URLSearchParams({
        client_id: env("GOOGLE_CLIENT_ID"),
        client_secret: env("GOOGLE_CLIENT_SECRET"),
        ...isian,
      }),
    },
  );
}
