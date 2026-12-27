"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAKS_LAMPIRAN } from "@/lib/domain/lampiran";

/** Foto diperkecil di browser (sisi terpanjang 1600 piksel). PDF dikirim apa adanya. */
async function kompres(berkas: File): Promise<File> {
  if (!berkas.type.startsWith("image/")) return berkas;
  const gambar = await createImageBitmap(berkas);
  const skala = Math.min(1, 1600 / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  const k = kanvas.getContext("2d")!;
  k.fillStyle = "#fff";
  k.fillRect(0, 0, kanvas.width, kanvas.height);
  k.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  const hasil = await new Promise<Blob | null>((r) => kanvas.toBlob(r, "image/jpeg", 0.8));
  if (!hasil) return berkas;
  return new File([hasil], berkas.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

export function Unggah({ id }: { id: string }) {
  const router = useRouter();
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function kirim(input: HTMLInputElement) {
    const asli = input.files?.[0];
    if (!asli) return;
    setSibuk(true);
    setPesan("Mengunggah…");
    try {
      const berkas = await kompres(asli);
      if (berkas.size > MAKS_LAMPIRAN) throw new Error("Berkas melebihi 4 MB.");
      const data = new FormData();
      data.set("pengeluaran_id", id);
      data.set("berkas", berkas);
      const res = await fetch("/api/lampiran", { method: "POST", body: data });
      setPesan((await res.json()).pesan);
      if (res.ok) router.refresh();
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal mengunggah.");
    } finally {
      setSibuk(false);
      input.value = "";
    }
  }

  return (
    <p>
      <label>
        Tambah lampiran (opsional){" "}
        <input
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          disabled={sibuk}
          onChange={(e) => kirim(e.currentTarget)}
        />
      </label>{" "}
      <span role="status">{pesan}</span>
    </p>
  );
}
