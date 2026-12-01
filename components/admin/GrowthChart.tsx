import { CHART } from "@/lib/demo-data";

export function GrowthChart() {
  const { active, sign, months } = CHART;
  const W = 560, H = 200, pad = 28, max = 1400, n = active.length;
  const x = (i: number) => pad + (i * (W - pad * 2)) / (n - 1);
  const y = (v: number) => H - pad - (v / max) * (H - pad * 1.4);
  const line = active.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const area = `${line} L${x(n - 1)} ${H - pad} L${x(0)} ${H - pad} Z`;

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#CBB084" stopOpacity=".22" />
            <stop offset="1" stopColor="#CBB084" stopOpacity="0" />
          </linearGradient>
        </defs>
        {sign.map((v, i) => (
          <rect key={i} x={x(i) - 6} y={y(v)} width="12" rx="2" height={H - pad - y(v)} fill="#6B6557" />
        ))}
        <path d={area} fill="url(#growthGradient)" />
        <path d={line} fill="none" stroke="#CBB084" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x(n - 1)} cy={y(active[n - 1])} r="4" fill="#CBB084" />
        {months.map((m, i) => (
          <text key={i} x={x(i)} y={H - 8} fontSize="10" fill="#8B8474" textAnchor="middle" fontFamily="monospace">{m}</text>
        ))}
      </svg>
    </div>
  );
}
