import { env, GalatGoogle, mintaToken, panggil } from "@/lib/google/client";

let token: { nilai: string; habis: number } | null = null;

export async function aksesToken() {
  if (!token || Date.now() > token.habis) {
    const t = await mintaToken({
      grant_type: "refresh_token",
      refresh_token: env("GOOGLE_REFRESH_TOKEN"),
    });
    token = { nilai: t.access_token, habis: Date.now() + 50 * 60_000 };
  }
  return token.nilai;
}

/**
 * Coba ulang dengan jeda. Penulisan hanya diulang saat 429 (pasti ditolak),
 * supaya baris tidak tercatat dua kali.
 */
export async function sheets<T>(path: string, init: RequestInit = {}, jeda = 1000): Promise<T> {
  const baca = !init.method || init.method === "GET";
  for (let ke = 0; ; ke++) {
    try {
      return await panggil<T>(
        `https://sheets.googleapis.com/v4/spreadsheets/${env("SPREADSHEET_ID")}${path}`,
        {
          ...init,
          headers: {
            Authorization: `Bearer ${await aksesToken()}`,
            "Content-Type": "application/json",
          },
        },
      );
    } catch (e) {
      const ulang = e instanceof GalatGoogle && (e.status === 429 || (baca && e.status >= 500));
      if (!ulang || ke >= 3) throw e;
      await new Promise((r) => setTimeout(r, jeda * 2 ** ke));
    }
  }
}
