"use client";

import { startTransition, useActionState } from "react";
import { imporLama } from "./aksi";

export function FormImpor() {
  const [hasil, kirim, sibuk] = useActionState(imporLama, { pesan: "" });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const tombol = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement;
        const data = new FormData(e.currentTarget, tombol);
        startTransition(() => kirim(data));
      }}
    >
      <select name="sasaran" aria-label="Jenis data">
        <option value="Penerimaan">Penerimaan lama</option>
        <option value="Pengeluaran">Pengeluaran lama</option>
      </select>{" "}
      <input type="file" name="berkas" accept=".csv" required />
      <p>
        <label>
          <input type="checkbox" name="lewati" value="ya" /> Simpan baris yang benar saja, lewati
          yang salah
        </label>
      </p>
      <p>
        <button name="mode" value="pratinjau" disabled={sibuk}>
          Pratinjau
        </button>{" "}
        <button name="mode" value="simpan" disabled={sibuk}>
          Simpan
        </button>
      </p>
      <p role="status">{sibuk ? "Memproses…" : hasil.pesan}</p>
      <ol>
        {hasil.rincian?.slice(0, 100).map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
    </form>
  );
}
