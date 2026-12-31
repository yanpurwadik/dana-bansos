const UKURAN = ["10", "20", "30", "50", "100", "semua"];
export type Q = Record<string, string | undefined>;

/** Memotong baris menurut parameter "<awalan>n" (jumlah) dan "<awalan>h" (halaman). */
export function potong<T>(baris: T[], q: Q, awalan: string) {
  const ukuran = UKURAN.includes(q[`${awalan}n`] ?? "") ? q[`${awalan}n`]! : "10";
  const per = ukuran === "semua" ? Math.max(1, baris.length) : Number(ukuran);
  const jumlah = Math.max(1, Math.ceil(baris.length / per));
  const hal = Math.min(jumlah, Math.max(1, Math.trunc(Number(q[`${awalan}h`])) || 1));
  return { ukuran, jumlah, hal, isi: baris.slice((hal - 1) * per, hal * per) };
}

type Props = {
  q: Q;
  awalan: string;
  h: { ukuran: string; jumlah: number; hal: number };
  dasar: string;
  jangkar?: string;
};

export function Kendali({ q, awalan, h, dasar, jangkar = "" }: Props) {
  const isi = Object.entries(q).filter((x): x is [string, string] => x[1] !== undefined);
  const tautan = (n: number) =>
    `${dasar}?${new URLSearchParams({ ...Object.fromEntries(isi), [`${awalan}h`]: String(n) })}${jangkar}`;
  return (
    <div className="kendali">
      <form action={`${dasar}${jangkar}`}>
        {isi
          .filter(([k]) => k !== `${awalan}n` && k !== `${awalan}h`)
          .map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
        <label>
          Tampilkan
          <select name={`${awalan}n`} defaultValue={h.ukuran}>
            {UKURAN.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <button type="submit">Terapkan</button>
      </form>
      <span>
        Halaman {h.hal} dari {h.jumlah} {h.hal > 1 && <a href={tautan(h.hal - 1)}>Sebelumnya</a>}{" "}
        {h.hal < h.jumlah && <a href={tautan(h.hal + 1)}>Berikutnya</a>}
      </span>
    </div>
  );
}
