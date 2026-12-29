import { Link } from 'react-router-dom';
import { formatAreaShort, formatDuration, formatPop, formatSpan } from '../data/db';
import type { Empire } from '../types';

export function EmpireCard({ empire, rankLabel }: { empire: Empire; rankLabel?: string }) {
  return (
    <Link to={`/empires/${empire.id}/`} className="empire-card">
      <div className="empire-card-top">
        <span className="pill pill-gold">{rankLabel ?? `#${empire.area_rank} Area`}</span>
        <span className="pill pill-violet">{empire.era_name}</span>
      </div>
      <h3>{empire.name}</h3>
      <p className="empire-card-span mono muted">
        {formatSpan(empire.start_year, empire.end_year)} &middot; {empire.capital_name}
      </p>
      <p className="empire-card-summary muted">{empire.summary}</p>
      <div className="empire-card-metrics">
        <div>
          <span className="metric-label">Peak Area</span>
          <strong className="mono">{formatAreaShort(empire.peak_area_m_km2)}</strong>
        </div>
        <div>
          <span className="metric-label">Duration</span>
          <strong className="mono">{formatDuration(empire.duration_years)}</strong>
        </div>
        <div>
          <span className="metric-label">Peak Pop</span>
          <strong className="mono">{formatPop(empire.peak_pop_millions)}</strong>
        </div>
      </div>
      {empire.total_links > 0 && (
        <div className="empire-card-footer muted">
          <span>{empire.leader_count} leaders</span>
          <span>&middot;</span>
          <span>{empire.landmark_count} landmarks</span>
          <span className="empire-card-arrow" aria-hidden="true">
            &rarr;
          </span>
        </div>
      )}
    </Link>
  );
}
