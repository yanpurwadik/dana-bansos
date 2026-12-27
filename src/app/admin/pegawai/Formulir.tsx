"use client";

import { useActionState } from "react";
import type { Hasil } from "./aksi";

export function Formulir({
  aksi,
  tombol,
  children,
}: {
  aksi: (s: Hasil, f: FormData) => Promise<Hasil>;
  tombol: string;
  children: React.ReactNode;
}) {
  const [hasil, kirim, sibuk] = useActionState(aksi, { pesan: "" });
  return (
    <form action={kirim}>
      {children}{" "}
      <button type="submit" disabled={sibuk}>
        {sibuk ? "Menyimpan…" : tombol}
      </button>
      <p role="status">{hasil.pesan}</p>
      {hasil.rincian && (
        <ol>
          {hasil.rincian.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      )}
    </form>
  );
}
