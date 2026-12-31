import { BULAN, rupiah } from "@/lib/domain/iuran";

const WARNA = [
  "#1f3a8a",
  "#1499dc",
  "#5f7d14",
  "#d9a514",
  "#7f1d2d",
  "#0f766e",
  "#7c3aed",
  "#c2410c",
  "#2563eb",
  "#84a316",
  "#be185d",
  "#475569",
  "#0891b2",
  "#92400e",
];

export function Batang({ data }: { data: (readonly [string, number])[] }) {
  const maks = Math.max(1, ...data.map(([, n]) => n));
  if (!data.some(([, n]) => n)) return <p>Belum ada data.</p>;
  return (
    <div className="batang">
      {data.map(([label, n], i) => (
        <div key={label} tabIndex={0}>
          <span>{label}</span>
          <span className="jalur">
            <span style={{ width: `${(n / maks) * 100}%`, background: WARNA[i % WARNA.length] }} />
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
  // Kurva Bezier dengan garis singgung datar: lentur tanpa melewati nilai aslinya.
  const lengkung = titik
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = titik[i - 1];
      return `C${px + 25} ${py} ${x - 25} ${y} ${x} ${y}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 610 175" role="img" aria-label="Pengeluaran per bulan" width="100%">
      <line x1="20" y1="150" x2="600" y2="150" stroke="var(--garis)" />
      <path d={lengkung} fill="none" stroke="var(--aksen)" strokeWidth="2.5" />
      {titik.map(([x, y], i) => (
        <g key={i} className="titik" tabIndex={0}>
          <circle cx={x} cy={y} r="10" fill="transparent" />
          <circle cx={x} cy={y} r="4" fill="var(--aksen)" />
          <text
            className="tip"
            x={Math.min(560, Math.max(60, x))}
            y={Math.max(11, y - 9)}
            fontSize="11"
            textAnchor="middle"
            fill="currentColor"
          >
            {rupiah(data[i])}
          </text>
          <text x={x} y="168" fontSize="11" textAnchor="middle" fill="currentColor">
            {BULAN[i].slice(0, 3)}
          </text>
        </g>
      ))}
    </svg>
  );
}
