import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatArea,
  formatDuration,
  formatPop,
  formatSpan,
  formatYear,
  getOverlapYears,
} from '../data/db';
import type { Empire } from '../types';
import { ResponsiveTable } from './ResponsiveTable';

export function EmpireComparer({
  empires,
  initialA = 'roman-empire',
  initialB = 'mongol-empire',
}: {
  empires: Empire[];
  initialA?: string;
  initialB?: string;
}) {
  const sorted = useMemo(() => [...empires].sort((a, b) => a.name.localeCompare(b.name)), [empires]);
  const [idA, setIdA] = useState(initialA);
  const [idB, setIdB] = useState(initialB);

  const empA = empires.find((e) => e.id === idA) ?? empires[0];
  const empB = empires.find((e) => e.id === idB) ?? empires[1] ?? empires[0];
  const overlap = getOverlapYears(empA, empB);
  const maxArea = Math.max(empA.peak_area_m_km2, empB.peak_area_m_km2);
  const maxDur = Math.max(empA.duration_years, empB.duration_years);
  const maxPop = Math.max(empA.peak_pop_millions, empB.peak_pop_millions);

  return (
    <div className="comparer-wrap">
      <div className="comparer-controls">
        <label className="field-group">
          <span className="field-label">Empire A</span>
          <select value={empA.id} onChange={(e) => setIdA(e.target.value)} className="select-control">
            {sorted.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({formatYear(e.peak_year)})
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="chip-btn swap-btn"
          onClick={() => {
            setIdA(empB.id);
            setIdB(empA.id);
          }}
        >
          ⇄ Swap
        </button>

        <label className="field-group">
          <span className="field-label">Empire B</span>
          <select value={empB.id} onChange={(e) => setIdB(e.target.value)} className="select-control">
            {sorted.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({formatYear(e.peak_year)})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overlap-banner">
        <strong>Chronological Overlap:</strong>{' '}
        {overlap > 0 ? (
          <span className="gold-text mono">
            {formatDuration(overlap)} simultaneous coexistence
          </span>
        ) : (
          <span className="muted">Non-overlapping historical eras</span>
        )}
      </div>

      <div className="compare-bars-grid panel">
        <div className="compare-bar-row">
          <div className="compare-bar-labels">
            <strong>Peak Area</strong>
            <span className="mono muted">
              {empA.peak_area_m_km2}M vs {empB.peak_area_m_km2}M km²
            </span>
          </div>
          <div className="dual-bar">
            <div className="bar-a" style={{ inlineSize: `${Math.max(4, (empA.peak_area_m_km2 / maxArea) * 100)}%` }} />
            <div className="bar-b" style={{ inlineSize: `${Math.max(4, (empB.peak_area_m_km2 / maxArea) * 100)}%` }} />
          </div>
        </div>

        <div className="compare-bar-row">
          <div className="compare-bar-labels">
            <strong>Duration</strong>
            <span className="mono muted">
              {formatDuration(empA.duration_years)} vs {formatDuration(empB.duration_years)}
            </span>
          </div>
          <div className="dual-bar">
            <div className="bar-a" style={{ inlineSize: `${Math.max(4, (empA.duration_years / maxDur) * 100)}%` }} />
            <div className="bar-b" style={{ inlineSize: `${Math.max(4, (empB.duration_years / maxDur) * 100)}%` }} />
          </div>
        </div>

        <div className="compare-bar-row">
          <div className="compare-bar-labels">
            <strong>Peak Population</strong>
            <span className="mono muted">
              {formatPop(empA.peak_pop_millions)} vs {formatPop(empB.peak_pop_millions)}
            </span>
          </div>
          <div className="dual-bar">
            <div className="bar-a" style={{ inlineSize: `${Math.max(4, (empA.peak_pop_millions / maxPop) * 100)}%` }} />
            <div className="bar-b" style={{ inlineSize: `${Math.max(4, (empB.peak_pop_millions / maxPop) * 100)}%` }} />
          </div>
        </div>

        <div className="compare-legend">
          <span>
            <span className="swatch swatch-a" /> {empA.name}
          </span>
          <span>
            <span className="swatch swatch-b" /> {empB.name}
          </span>
        </div>
      </div>

      <ResponsiveTable
        caption={`Side-by-side comparison: ${empA.name} vs ${empB.name}`}
        headers={['Metric', empA.name, empB.name]}
        rows={[
          {
            key: 'profile',
            header: 'Full Profile',
            cells: [
              <Link key="a" to={`/empires/${empA.id}/`}>View {empA.name} &rarr;</Link>,
              <Link key="b" to={`/empires/${empB.id}/`}>View {empB.name} &rarr;</Link>,
            ],
          },
          {
            key: 'span',
            header: 'Time Span',
            cells: [
              <span key="a" className="mono">{formatSpan(empA.start_year, empA.end_year)}</span>,
              <span key="b" className="mono">{formatSpan(empB.start_year, empB.end_year)}</span>,
            ],
          },
          {
            key: 'peak',
            header: 'Peak Year',
            cells: [
              <span key="a" className="mono">{formatYear(empA.peak_year)}</span>,
              <span key="b" className="mono">{formatYear(empB.peak_year)}</span>,
            ],
          },
          {
            key: 'area',
            header: 'Peak Area',
            cells: [
              <span key="a" className="mono">{`${formatArea(empA.peak_area_m_km2)} (#${empA.area_rank})`}</span>,
              <span key="b" className="mono">{`${formatArea(empB.peak_area_m_km2)} (#${empB.area_rank})`}</span>,
            ],
          },
          {
            key: 'land-pct',
            header: 'Share of Earth Land',
            cells: [
              <span key="a" className="mono">{`${empA.world_land_pct.toFixed(2)}%`}</span>,
              <span key="b" className="mono">{`${empB.world_land_pct.toFixed(2)}%`}</span>,
            ],
          },
          {
            key: 'pop',
            header: 'Peak Population',
            cells: [
              <span key="a" className="mono">{`${formatPop(empA.peak_pop_millions)} (#${empA.pop_rank})`}</span>,
              <span key="b" className="mono">{`${formatPop(empB.peak_pop_millions)} (#${empB.pop_rank})`}</span>,
            ],
          },
          {
            key: 'region',
            header: 'Region',
            cells: [empA.region_name, empB.region_name],
          },
          {
            key: 'era',
            header: 'Era',
            cells: [empA.era_name, empB.era_name],
          },
          {
            key: 'capital',
            header: 'Primary Capital',
            cells: [empA.capital_name, empB.capital_name],
          },
          {
            key: 'gov',
            header: 'Governance',
            cells: [empA.governance_type_name, empB.governance_type_name],
          },
          {
            key: 'ideology',
            header: 'Religion / Ideology',
            cells: [empA.religion_or_ideology, empB.religion_or_ideology],
          },
          {
            key: 'collapse',
            header: 'Collapse / Transition',
            cells: [empA.collapse_cause_name, empB.collapse_cause_name],
          },
          {
            key: 'links-leaders',
            header: 'Linked Leaders',
            cells: [
              <span key="a" className="mono">{empA.leader_count}</span>,
              <span key="b" className="mono">{empB.leader_count}</span>,
            ],
          },
          {
            key: 'links-landmarks',
            header: 'Linked Landmarks',
            cells: [
              <span key="a" className="mono">{empA.landmark_count}</span>,
              <span key="b" className="mono">{empB.landmark_count}</span>,
            ],
          },
        ]}
      />
    </div>
  );
}
