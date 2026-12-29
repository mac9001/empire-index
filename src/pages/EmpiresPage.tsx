import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmpireCard } from '../components/EmpireCard';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  formatAreaShort,
  formatPop,
  formatSpan,
} from '../data/db';
import { DIRECTORY_EDITORIAL } from '../data/prose';

type SortKey = 'area' | 'duration' | 'pop' | 'start' | 'links' | 'name';

export function EmpiresPage() {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [era, setEra] = useState('all');
  const [gov, setGov] = useState('all');
  const [collapse, setCollapse] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('area');
  const [view, setView] = useState<'cards' | 'table'>('cards');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = dataset.empires.filter((e) => {
      if (region !== 'all' && e.region_id !== region) return false;
      if (era !== 'all' && e.era_id !== era) return false;
      if (gov !== 'all' && e.governance_type_id !== gov) return false;
      if (collapse !== 'all' && e.collapse_cause_id !== collapse) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.capital_name.toLowerCase().includes(q) ||
        e.religion_or_ideology.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q)
      );
    });
    return out.sort((a, b) => {
      switch (sortBy) {
        case 'area':
          return b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank;
        case 'duration':
          return b.duration_years - a.duration_years || a.rank - b.rank;
        case 'pop':
          return b.peak_pop_millions - a.peak_pop_millions || a.rank - b.rank;
        case 'start':
          return a.start_year - b.start_year || a.rank - b.rank;
        case 'links':
          return b.total_links - a.total_links || b.peak_area_m_km2 - a.peak_area_m_km2;
        case 'name':
          return a.name.localeCompare(b.name);
      }
    });
  }, [query, region, era, gov, collapse, sortBy]);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">All Empires</span>
      </nav>

      <header className="page-hero">
        <span className="pill pill-gold">Complete Directory</span>
        <h1>All {dataset.counts.empires} World Empires</h1>
        <p className="muted page-lead">
          Filter across seven regions, five eras, six governance systems, and six collapse causes.
          Showing <strong className="gold-text">{filtered.length}</strong> of {dataset.counts.empires}{' '}
          empires.
        </p>
      </header>

      <div className="panel filters-bar">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search empire, capital, ideology…"
          aria-label="Search empires"
          className="select-control filter-search"
        />
        <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Filter by region" className="select-control">
          <option value="all">All Regions</option>
          {dataset.regions.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <select value={era} onChange={(e) => setEra(e.target.value)} aria-label="Filter by era" className="select-control">
          <option value="all">All Eras</option>
          {dataset.eras.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>
        <select value={gov} onChange={(e) => setGov(e.target.value)} aria-label="Filter by governance type" className="select-control">
          <option value="all">All Governance</option>
          {dataset.governanceTypes.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <select value={collapse} onChange={(e) => setCollapse(e.target.value)} aria-label="Filter by collapse cause" className="select-control">
          <option value="all">All Collapse Causes</option>
          {dataset.collapseCauses.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)} aria-label="Sort empires" className="select-control">
          <option value="area">Sort: Peak Area</option>
          <option value="duration">Sort: Longevity</option>
          <option value="pop">Sort: Peak Population</option>
          <option value="start">Sort: Founding Year</option>
          <option value="links">Sort: Cross-Links</option>
          <option value="name">Sort: A–Z</option>
        </select>
        <div className="view-toggle" role="group" aria-label="Display mode">
          <button type="button" className={view === 'cards' ? 'chip-btn on' : 'chip-btn'} onClick={() => setView('cards')}>
            Cards
          </button>
          <button type="button" className={view === 'table' ? 'chip-btn on' : 'chip-btn'} onClick={() => setView('table')}>
            Table
          </button>
        </div>
      </div>

      {view === 'cards' ? (
        <div className="card-grid">
          {filtered.map((emp) => (
            <EmpireCard key={emp.id} empire={emp} />
          ))}
        </div>
      ) : (
        <ResponsiveTable
          caption="Filtered world empires table"
          headers={['Empire', 'Span', 'Peak Area', 'Land %', 'Pop', 'Region', 'Governance', 'Links']}
          rows={filtered.map((e) => ({
            key: e.id,
            header: <Link to={`/empires/${e.id}/`}>{e.name}</Link>,
            numericIndices: [2, 3, 4, 7],
            cells: [
              <span key="span" className="mono">{formatSpan(e.start_year, e.end_year)}</span>,
              <span key="area" className="mono">{formatAreaShort(e.peak_area_m_km2)}</span>,
              <span key="land" className="mono">{`${e.world_land_pct.toFixed(1)}%`}</span>,
              <span key="pop" className="mono">{formatPop(e.peak_pop_millions)}</span>,
              e.region_name,
              e.governance_type_name,
              <span key="links" className="mono">{e.total_links}</span>,
            ],
          }))}
        />
      )}

      <section className="editorial-card">
        <h2>About This Imperial Directory</h2>
        {DIRECTORY_EDITORIAL.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </div>
  );
}
