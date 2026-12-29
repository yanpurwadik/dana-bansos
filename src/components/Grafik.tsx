import { BULAN, rupiah } from "@/lib/domain/iuran";

export function Batang({ data }: { data: (readonly [string, number])[] }) {
  const maks = Math.max(1, ...data.map(([, n]) => n));
  if (!data.some(([, n]) => n)) return <p>Belum ada data.</p>;
  return (
    <div className="batang">
      {data.map(([label, n]) => (
        <div key={label}>
          <span>{label}</span>
          <span className="jalur">
            <span style={{ width: `${(n / maks) * 100}%` }} />
          </span>
          <span className="angka">{rupiah(n)}</span>
        </div>
      ))}
    </div>
  );
}

export function Garis({ data }: { data: number[] }) {
  const maks = Math.max(1, ...data);
  const titik = data.map((n, i) => [30 + i * 50, 150 - (n / maks) * 130] as const);
  return (
    <svg viewBox="0 0 610 175" role="img" aria-label="Pengeluaran per bulan" width="100%">
      <line x1="20" y1="150" x2="600" y2="150" stroke="var(--garis)" />
      <text x="20" y="12" fontSize="11" fill="currentColor">
        {rupiah(Math.max(...data))}
      </text>
      <polyline points={titik.join(" ")} fill="none" stroke="var(--aksen)" strokeWidth="2.5" />
      {titik.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="var(--aksen)">
            <title>{`${BULAN[i]}: ${rupiah(data[i])}`}</title>
          </circle>
          <text x={x} y="168" fontSize="11" textAnchor="middle" fill="currentColor">
            {BULAN[i].slice(0, 3)}
          </text>
        </g>
      ))}
    </svg>
  );
}
