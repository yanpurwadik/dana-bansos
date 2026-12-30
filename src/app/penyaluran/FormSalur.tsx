"use client";

import { startTransition, useActionState, useState } from "react";
import { rupiah } from "@/lib/domain/iuran";
import { KATEGORI_OPSI, type Nominal } from "@/lib/domain/opsi";
import { BIAYA_BANK } from "@/lib/domain/saldo";
import { catatPenyaluran } from "./aksi";

type Props = {
  jenis: string[];
  tetap: Nominal;
  pegawai: { id: string; label: string; aktif: boolean }[];
  kini: string;
};

function Isian({ jenis, tetap, pegawai, kini }: Props) {
  const [pilih, setPilih] = useState(jenis[0]);
  const [kode, setKode] = useState<string[]>([]);
  const [semua, setSemua] = useState(false);
  const opsi = KATEGORI_OPSI[pilih];

  const centang = (k: string, ya: boolean) => {
    const satu = opsi.find((o) => o.kode === k)?.satu;
    setKode((lama) => [
      ...lama.filter(
        (x) => x !== k && !(ya && satu && opsi.find((o) => o.kode === x)?.satu === satu),
      ),
      ...(ya ? [k] : []),
    ]);
  };

  return (
    <>
      <p>
        <label>
          Jenis{" "}
          <select
            name="jenis"
            value={pilih}
            onChange={(e) => {
              setPilih(e.target.value);
              setKode([]);
            }}
          >
            {jenis.map((j) => (
              <option key={j}>{j}</option>
            ))}
          </select>
        </label>
      </p>
      {!BIAYA_BANK.includes(pilih) && (
        <p>
          <label>
            Penerima{" "}
            <select name="pegawai_id" required>
              <option value="">Pilih pegawai</option>
              {pegawai
                .filter((x) => semua || x.aktif)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
            </select>
          </label>{" "}
          <label>
            <input type="checkbox" checked={semua} onChange={(e) => setSemua(e.target.checked)} />{" "}
            Tampilkan juga yang sudah keluar (purna bakti, pegawai meninggal)
          </label>
        </p>
      )}
      <fieldset>
        <legend>Keterangan (tampil untuk umum)</legend>
        {opsi.map((o) => (
          <p key={o.kode}>
            <label>
              <input
                type="checkbox"
                name="opsi"
                value={o.kode}
                checked={kode.includes(o.kode)}
                onChange={(e) => centang(o.kode, e.target.checked)}
              />{" "}
              {o.label}
              {o.nilai ? `: ${rupiah(tetap[o.kode])}` : ""}
            </label>{" "}
            {kode.includes(o.kode) && o.ketik && (
              <input
                name={`teks-${o.kode}`}
                aria-label="Keterangan"
                placeholder="Ketik keterangan"
                maxLength={200}
                required
              />
            )}{" "}
            {kode.includes(o.kode) && !o.nilai && (
              <input
                type="number"
                name={`nilai-${o.kode}`}
                aria-label={`Nilai ${o.label}`}
                placeholder="Nilai (Rp)"
                min="1"
                required
              />
            )}
          </p>
        ))}
      </fieldset>
      <p>
        <label>
          Tanggal <input type="date" name="tanggal" defaultValue={kini} max={kini} required />
        </label>
      </p>
    </>
  );
}

export function FormSalur(props: Props) {
  const [hasil, kirim, sibuk] = useActionState(catatPenyaluran, { pesan: "", nomor: 0 });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => kirim(data));
      }}
    >
      {/* key berganti setelah berhasil sehingga isian dikosongkan */}
      <Isian key={hasil.nomor} {...props} />
      <button type="submit" disabled={sibuk}>
        {sibuk ? "Menyimpan…" : "Simpan penyaluran"}
      </button>
      <p role="status">{hasil.pesan}</p>
    </form>
  );
}
