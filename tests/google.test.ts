import { describe, expect, it, vi } from "vitest";
import { siapkanPenyimpanan } from "@/lib/google/setup";
import { SKEMA } from "@/lib/google/skema";
import { buatState, stateSah } from "@/lib/google/state";

describe("state OAuth", () => {
  it("hanya sah dengan kunci yang sama", () => {
    const state = buatState("kunci-rahasia-panjang");
    expect(stateSah(state, "kunci-rahasia-panjang")).toBe(true);
    expect(stateSah(state, "kunci-lain-yang-panjang")).toBe(false);
    expect(stateSah("asal", "kunci-rahasia-panjang")).toBe(false);
  });
});

describe("penyiapan penyimpanan", () => {
  it("membuat folder, spreadsheet, lalu memindahkannya", async () => {
    const palsu = vi.fn(async (url: string, init?: RequestInit) => {
      void init;
      return Response.json(url.includes("sheets") ? { spreadsheetId: "S" } : { id: "F" });
    });
    vi.stubGlobal("fetch", palsu);
    expect(await siapkanPenyimpanan("t")).toEqual({ SPREADSHEET_ID: "S", DRIVE_FOLDER_ID: "F" });
    const badan = JSON.parse(String(palsu.mock.calls[1][1]?.body));
    expect(badan.sheets).toHaveLength(Object.keys(SKEMA).length);
    expect(palsu.mock.calls[2][0]).toContain("addParents=F");
    vi.unstubAllGlobals();
  });
});
