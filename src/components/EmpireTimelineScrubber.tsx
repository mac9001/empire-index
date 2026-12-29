import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatAreaShort, formatSpan, formatYear } from '../data/db';
import type { Empire } from '../types';

const MIN_YEAR = -2350;
const MAX_YEAR = 1991;

const ERA_JUMPS = [
  { label: '2250 BCE (Akkad)', year: -2250 },
  { label: '480 BCE (Persia)', year: -480 },
  { label: '117 CE (Rome Peak)', year: 117 },
  { label: '800 CE (Abbasid / Tang)', year: 800 },
  { label: '1279 CE (Mongol Peak)', year: 1279 },
  { label: '1683 CE (Ottoman / Qing)', year: 1683 },
  { label: '1920 CE (British Peak)', year: 1920 },
  { label: '1945 CE (USSR)', year: 1945 },
];

export function EmpireTimelineScrubber({ empires }: { empires: Empire[] }) {
  const [year, setYear] = useState(117);
  const inputId = useId();
  const headingId = useId();

  const active = useMemo(
    () =>
      empires
        .filter((e) => e.start_year <= year && e.end_year >= year)
        .sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank),
    [empires, year]
  );

  const largest = active[0];
  const pct = ((year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;

  return (
    <section className="panel scrubber-panel" aria-labelledby={headingId}>
      <div className="scrubber-head">
        <div>
          <span className="pill pill-violet">Interactive 4,500-Year Timeline</span>
          <h2 id={headingId}>World Empires Coexisting in {formatYear(year)}</h2>
        </div>
        <div className="scrubber-callout">
          <div className="callout-stat">
            <span className="metric-label">Active Empires</span>
            <strong className="mono gold-text">{active.length}</strong>
          </div>
          {largest && (
            <div className="callout-stat">
              <span className="metric-label">Largest Active</span>
              <Link to={`/empires/${largest.id}/`} className="callout-link">
                {largest.name} ({formatAreaShort(largest.peak_area_m_km2)})
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="scrubber-control">
        <label htmlFor={inputId} className="visually-hidden">
          Select historical year between 2350 BCE and 1991 CE
        </label>
        <div className="scrubber-ends mono muted">
          <span>2,350 BCE</span>
          <span className="gold-text">{formatYear(year)}</span>
          <span>1,991 CE</span>
        </div>
        <input
          id={inputId}
          type="range"
          min={MIN_YEAR}
          max={MAX_YEAR}
          step={1}
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="timeline-slider"
          aria-valuetext={formatYear(year)}
        />
        <div className="scrubber-track-hint" aria-hidden="true">
          <span className="scrubber-dot" style={{ insetInlineStart: `${pct}%` }} />
        </div>
      </div>

      <div className="era-jumps" role="group" aria-label="Jump to landmark years">
        {ERA_JUMPS.map((jump) => (
          <button
            key={jump.year}
            type="button"
            className={year === jump.year ? 'chip-btn on' : 'chip-btn'}
            onClick={() => setYear(jump.year)}
          >
            {jump.label}
          </button>
        ))}
      </div>

      {active.length === 0 ? (
        <p className="muted">No empires in the catalog are marked active in {formatYear(year)}.</p>
      ) : (
        <div className="scrubber-grid">
          {active.map((e) => {
            const relWidth = largest
              ? Math.max(8, Math.round((e.peak_area_m_km2 / largest.peak_area_m_km2) * 100))
              : 10;
            return (
              <Link key={e.id} to={`/empires/${e.id}/`} className="scrubber-item">
                <div className="scrubber-item-head">
                  <strong>{e.name}</strong>
                  <span className="mono gold-text">{formatAreaShort(e.peak_area_m_km2)}</span>
                </div>
                <div className="scrubber-item-meta muted">
                  <span>{formatSpan(e.start_year, e.end_year)}</span>
                  <span>{e.region_name}</span>
                </div>
                <div className="mini-bar-track" aria-hidden="true">
                  <div className="mini-bar-fill" style={{ inlineSize: `${relWidth}%` }} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
