import { panggil } from "./client";
import { ISI_AWAL, SKEMA } from "./skema";

const sel = (v: string | number) => ({
  userEnteredValue: typeof v === "number" ? { numberValue: v } : { stringValue: v },
});

export async function siapkanPenyimpanan(token: string) {
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const folder = await panggil<{ id: string }>("https://www.googleapis.com/drive/v3/files", {
    method: "POST",
    headers,
    body: JSON.stringify({ name: "Dana Bansos", mimeType: "application/vnd.google-apps.folder" }),
  });
  const sheets = Object.entries(SKEMA).map(([title, kolom]) => ({
    properties: { title, gridProperties: { frozenRowCount: 1 } },
    data: [{ rowData: [kolom, ...(ISI_AWAL[title] ?? [])].map((b) => ({ values: b.map(sel) })) }],
  }));
  const berkas = await panggil<{ spreadsheetId: string }>(
    "https://sheets.googleapis.com/v4/spreadsheets",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        properties: { title: "Data Dana Bansos", timeZone: "Asia/Jakarta" },
        sheets,
      }),
    },
  );
  await panggil(
    `https://www.googleapis.com/drive/v3/files/${berkas.spreadsheetId}?addParents=${folder.id}&removeParents=root`,
    { method: "PATCH", headers, body: "{}" },
  );
  return { SPREADSHEET_ID: berkas.spreadsheetId, DRIVE_FOLDER_ID: folder.id };
}
