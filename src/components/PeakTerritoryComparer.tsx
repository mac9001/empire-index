import { EARTH_LAND_AREA_M_KM2, formatAreaShort, TERRITORY_BENCHMARKS } from '../data/db';
import type { Empire } from '../types';

export function PeakTerritoryComparer({ empire }: { empire: Empire }) {
  const rows = [
    {
      id: `active-${empire.id}`,
      label: `${empire.name} (peak)`,
      area: empire.peak_area_m_km2,
      pct: (empire.peak_area_m_km2 / EARTH_LAND_AREA_M_KM2) * 100,
      isCurrent: true,
      color: '#eab308',
    },
    ...TERRITORY_BENCHMARKS.map((b) => ({
      id: b.id,
      label: b.label,
      area: b.area,
      pct: (b.area / EARTH_LAND_AREA_M_KM2) * 100,
      isCurrent: false,
      color: b.color,
    })),
  ];

  const maxArea = Math.max(...rows.map((r) => r.area));
  const rowH = 38;
  const labelW = 215;
  const barMaxW = 390;
  const rightPad = 125;
  const W = labelW + barMaxW + rightPad;
  const H = rows.length * rowH + 24;

  return (
    <div className="panel territory-panel">
      <div className="panel-head-inline">
        <div>
          <span className="pill pill-gold">True-Scale Comparison</span>
          <h3>Peak Territory vs. Global Benchmarks</h3>
        </div>
        <span className="mono muted">Earth land area ≈ {EARTH_LAND_AREA_M_KM2}M km²</span>
      </div>

      <div className="svg-scroll">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="territory-svg"
          role="img"
          aria-label={`True-scale bar chart comparing ${empire.name} (${formatAreaShort(empire.peak_area_m_km2)}, ${empire.world_land_pct.toFixed(2)}% of Earth land) against the British Empire, Mongol Empire, United States, Roman Empire, and European Union`}
        >
          {rows.map((r, i) => {
            const y = 12 + i * rowH;
            const bw = Math.max(4, (r.area / maxArea) * barMaxW);
            return (
              <g key={r.id} transform={`translate(0, ${y})`}>
                <text
                  x={labelW - 12}
                  y={21}
                  textAnchor="end"
                  className={r.isCurrent ? 'svg-label-active' : 'svg-label'}
                >
                  {r.label}
                </text>
                <rect
                  x={labelW}
                  y={7}
                  width={barMaxW}
                  height={18}
                  rx={5}
                  fill="rgba(192, 132, 252, 0.08)"
                />
                <rect
                  x={labelW}
                  y={7}
                  width={bw}
                  height={18}
                  rx={5}
                  fill={r.isCurrent ? '#eab308' : r.color}
                  fillOpacity={r.isCurrent ? 1 : 0.72}
                />
                <text
                  x={labelW + barMaxW + 10}
                  y={21}
                  className={r.isCurrent ? 'svg-value-active' : 'svg-value'}
                >
                  {`${formatAreaShort(r.area)} · ${r.pct.toFixed(1)}%`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
