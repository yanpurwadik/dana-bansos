"use client";

import { startTransition, useActionState, useState } from "react";
import { BULAN, rupiah } from "@/lib/domain/iuran";
import { masihAktif, penempatanPada, type Orang } from "@/lib/domain/penempatan";
import { tarifBerlaku, type Tarif } from "@/lib/domain/tarif";
import { bayarIuran } from "./aksi";

type Props = { pegawai: Orang[]; tarif: Tarif[]; lunas: string[]; kini: string; unitSaya?: string };

export function FormIuran({ pegawai, tarif, lunas, kini, unitSaya }: Props) {
  const [semua, setSemua] = useState(false);
  const daftar = semua
    ? pegawai
    : pegawai.filter((x) => masihAktif(x.riwayat, kini.slice(0, 7), unitSaya));
  const [pesan, kirim, sibuk] = useActionState(bayarIuran, "");
  const [id, setId] = useState("");
  const [tahun, setTahun] = useState(Number(kini.slice(0, 4)));
  const [awal, setAwal] = useState(Number(kini.slice(5, 7)));
  const [akhir, setAkhir] = useState(Number(kini.slice(5, 7)));
  const p = pegawai.find((x) => x.id === id);
  const dibayar = BULAN.filter((_, i) => lunas.includes(`${id}|${tahun}|${i + 1}`));
  let total = 0;
  const unit = new Set<string>();
  for (let b = awal; p && b <= akhir; b++) {
    const bulan = `${tahun}-${String(b).padStart(2, "0")}`;
    const r = penempatanPada(p.riwayat, bulan);
    if (!r) continue;
    unit.add(`${r.unit} (${r.kategori})`);
    total += tarifBerlaku(tarif, r.kategori, bulan) ?? 0;
  }
  const pilihBulan = (nama: string, nilai: number, ubah: (n: number) => void) => (
    <select name={nama} value={nilai} onChange={(e) => ubah(Number(e.target.value))}>
      {BULAN.map((b, i) => (
        <option key={b} value={i + 1}>
          {b}
        </option>
      ))}
    </select>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => kirim(data));
      }}
    >
      <p>
        <label>
          Pegawai{" "}
          <select name="pegawai_id" value={id} onChange={(e) => setId(e.target.value)} required>
            <option value="">Pilih pegawai</option>
            {daftar.map((x) => (
              <option key={x.id} value={x.id}>
                {x.nama} ({x.riwayat.at(-1)?.unit})
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          <input type="checkbox" checked={semua} onChange={(e) => setSemua(e.target.checked)} />{" "}
          Tampilkan juga yang sudah keluar atau pindah (untuk tunggakan)
        </label>
      </p>
      {p && (
        <p>
          {[...unit].join(", ") || "Di luar masa iuran"}. Sudah dibayar {tahun}:{" "}
          {dibayar.join(", ") || "belum ada"}.
        </p>
      )}
      <p>
        <label>
          Tahun iuran{" "}
          <input
            type="number"
            name="tahun"
            min="2000"
            max="2100"
            value={tahun}
            onChange={(e) => setTahun(Number(e.target.value))}
          />
        </label>{" "}
        <label>Dari {pilihBulan("awal", awal, setAwal)}</label>{" "}
        <label>Sampai {pilihBulan("akhir", akhir, setAkhir)}</label>
      </p>
      <p>
        <label>
          Tanggal terima{" "}
          <input type="date" name="tanggal" defaultValue={kini} max={kini} required />
        </label>
      </p>
      <p>
        Total: <strong>{rupiah(total)}</strong>
      </p>
      <button type="submit" disabled={sibuk}>
        {sibuk ? "Menyimpan…" : "Simpan iuran"}
      </button>
      <p role="status">{pesan}</p>
    </form>
  );
}
