import styles from "./LineChart.module.css";

export interface Series {
  name: string;
  color: string;
  /** x en formato YYYY-MM-DD. */
  points: { x: string; y: number }[];
}

function shortDate(d: string): string {
  return new Date(d + "T00:00:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

/** Gráfica de líneas SVG sin librerías (estilo Savia). */
export default function LineChart({
  series,
  unit = "",
  height = 180,
  min,
  max,
}: {
  series: Series[];
  unit?: string;
  height?: number;
  min?: number;
  max?: number;
}) {
  const all = series.flatMap((s) => s.points);
  if (all.length < 2) {
    return <div className={styles.empty}>Completa al menos 2 días de práctica para ver tu tendencia.</div>;
  }

  const W = 640;
  const H = height;
  const pad = { l: 8, r: 8, t: 14, b: 22 };
  const xs = [...new Set(all.map((p) => p.x))].sort();
  const t = (d: string) => new Date(d + "T00:00:00Z").getTime();
  const x0 = t(xs[0]);
  const x1 = t(xs[xs.length - 1]);
  const ys = all.map((p) => p.y);
  let lo = min ?? Math.min(...ys);
  let hi = max ?? Math.max(...ys);
  if (hi - lo < 1) {
    lo -= 0.5;
    hi += 0.5;
  }
  const sx = (d: string) => pad.l + ((t(d) - x0) / (x1 - x0 || 1)) * (W - pad.l - pad.r);
  const sy = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-label={series.map((s) => s.name).join(", ")}>
        {[0, 1, 2, 3].map((i) => {
          const y = pad.t + (i / 3) * (H - pad.t - pad.b);
          return <line key={i} x1={pad.l} x2={W - pad.r} y1={y} y2={y} className={styles.grid} />;
        })}
        {series.map((s) => {
          const pts = [...s.points].sort((a, b) => a.x.localeCompare(b.x));
          const d = pts.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
          return (
            <g key={s.name}>
              <path d={d} fill="none" style={{ stroke: s.color }} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              {pts.map((p) => (
                <circle key={p.x} cx={sx(p.x)} cy={sy(p.y)} r={3.5} style={{ stroke: s.color, fill: "var(--color-surface)" }} strokeWidth={2}>
                  <title>{`${s.name}: ${Math.round(p.y)}${unit} · ${shortDate(p.x)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
        <text x={pad.l} y={H - 4} className={styles.axis}>
          {shortDate(xs[0])}
        </text>
        <text x={W - pad.r} y={H - 4} textAnchor="end" className={styles.axis}>
          {shortDate(xs[xs.length - 1])}
        </text>
      </svg>
      <div className={styles.legend}>
        {series.map((s) => {
          const last = [...s.points].sort((a, b) => a.x.localeCompare(b.x)).at(-1);
          return (
            <span key={s.name} className={styles.legendItem}>
              <i style={{ background: s.color }} />
              {s.name}
              {last && (
                <b>
                  {Math.round(last.y)}
                  {unit}
                </b>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
