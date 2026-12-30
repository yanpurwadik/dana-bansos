import { rupiah } from "@/lib/domain/iuran";

/** Setengah lingkaran: merah di bawah 50%, kuning sampai 80%, hijau di atasnya. */
export function Speedometer({
  unit,
  masuk,
  kapasitas,
  persen,
}: {
  unit: string;
  masuk: number;
  kapasitas: number;
  persen: number | null;
}) {
  const isi = Math.min(100, persen ?? 0);
  const warna = isi < 50 ? "var(--maroon)" : isi < 80 ? "var(--emas)" : "var(--alpukat)";
  const teks =
    persen === null
      ? "Belum ada data"
      : `${persen.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
  const busur = "M 10 60 A 50 50 0 0 1 110 60";
  return (
    <figure>
      <svg viewBox="0 0 120 72" role="img" aria-label={`${unit}: ${teks}`} width="100%">
        <path d={busur} fill="none" stroke="var(--garis)" strokeWidth="10" />
        <path
          d={busur}
          fill="none"
          stroke={warna}
          strokeWidth="10"
          pathLength="100"
          strokeDasharray={`${isi} 100`}
        />
        <line
          x1="60"
          y1="60"
          x2="22"
          y2="60"
          stroke="currentColor"
          strokeWidth="2"
          transform={`rotate(${isi * 1.8} 60 60)`}
        />
        <circle cx="60" cy="60" r="4" fill="currentColor" />
      </svg>
      <figcaption>
        <strong>{unit}</strong>
        <br />
        {teks}
        <br />
        <small>
          {rupiah(masuk)} dari {rupiah(kapasitas)}
        </small>
      </figcaption>
    </figure>
  );
}
