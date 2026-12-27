import { beforeEach, describe, expect, it, vi } from "vitest";
import { hapusLunak, kosongkanCache, tabel, tambah } from "@/lib/data/repo";
import { sheets } from "@/lib/data/sheets";
import { SKEMA } from "@/lib/google/skema";

const nama = Object.keys(SKEMA);
let penulisan: { url: string; badan: { values: unknown[][] } }[] = [];
let gagal = 0;
let jumlahBaca = 0;

const palsu = vi.fn(async (url: string, init: RequestInit) => {
  if (url.includes("oauth2")) return Response.json({ access_token: "t" });
  if (gagal > 0) {
    gagal--;
    return Response.json({ error: { message: "kuota" } }, { status: 429 });
  }
  if (url.includes("batchGet")) {
    jumlahBaca++;
    return Response.json({
      valueRanges: nama.map((n) => ({
        values: n === "Penerimaan" ? [SKEMA[n], ["a", "iuran"], [], ["b", "iuran"]] : [SKEMA[n]],
      })),
    });
  }
  penulisan.push({ url, badan: JSON.parse(String(init.body)) });
  return Response.json({});
});

beforeEach(() => {
  for (const k of ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN"]) {
    vi.stubEnv(k, "x");
  }
  vi.stubEnv("SPREADSHEET_ID", "S");
  vi.stubGlobal("fetch", palsu);
  kosongkanCache();
  penulisan = [];
  gagal = 0;
  jumlahBaca = 0;
});

describe("lapisan data", () => {
  it("melewati baris kosong dan memakai cache", async () => {
    expect((await tabel("Penerimaan")).map((b) => b.id)).toEqual(["a", "b"]);
    await tabel("Unit");
    expect(jumlahBaca).toBe(1);
  });

  it("memberi ID saat menambah dan menyegarkan cache", async () => {
    const [baru] = await tambah("Penerimaan", [{ jenis: "iuran", nama: "=1+1" }]);
    expect(baru.id).toBeTruthy();
    expect(penulisan[0].url).toContain("valueInputOption=RAW");
    await tabel("Penerimaan");
    expect(jumlahBaca).toBe(2);
  });

  it("menghapus lunak pada nomor baris yang benar", async () => {
    await hapusLunak("Penerimaan", "b");
    expect(penulisan[0].url).toContain("Penerimaan!A4");
    const kolomHapus = SKEMA.Penerimaan.indexOf("dihapus_pada");
    expect(penulisan[0].badan.values[0][kolomHapus]).toBeTruthy();
  });

  it("mencoba ulang saat kena batas kuota", async () => {
    gagal = 2;
    await expect(sheets("/values:batchGet", {}, 1)).resolves.toHaveProperty("valueRanges");
  });
});
