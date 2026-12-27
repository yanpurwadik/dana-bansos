import { env } from "@/lib/google/client";
import { aksesToken } from "./sheets";

export async function unggah(nama: string, jenis: string, isi: Uint8Array<ArrayBuffer>) {
  const batas = `batas-${crypto.randomUUID()}`;
  const meta = JSON.stringify({ name: nama, parents: [env("DRIVE_FOLDER_ID")] });
  const badan = new Blob([
    `--${batas}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`,
    `--${batas}\r\nContent-Type: ${jenis}\r\n\r\n`,
    isi,
    `\r\n--${batas}--`,
  ]);
  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await aksesToken()}`,
      "Content-Type": `multipart/related; boundary=${batas}`,
    },
    body: badan,
  });
  if (!res.ok) throw new Error(`Unggah ke Drive gagal (${res.status})`);
  return ((await res.json()) as { id: string }).id;
}

export async function unduh(id: string) {
  return fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`, {
    headers: { Authorization: `Bearer ${await aksesToken()}` },
    cache: "no-store",
  });
}
