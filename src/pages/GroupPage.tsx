import { Link, useParams } from 'react-router-dom';
import { EmpireCard } from '../components/EmpireCard';
import { EmpireMap } from '../components/EmpireMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  collapseMap,
  dataset,
  erasMap,
  formatAreaShort,
  formatDuration,
  formatPop,
  formatSpan,
  governanceMap,
  regionsMap,
} from '../data/db';
import { getGroupEditorial } from '../data/prose';
import { NotFoundPage } from './StaticPages';

type GroupKind = 'region' | 'era' | 'governance' | 'collapse';

const CONFIG: Record<
  GroupKind,
  {
    label: string;
    filterField: 'region_id' | 'era_id' | 'governance_type_id' | 'collapse_cause_id';
    lookup: Map<string, { id: string; name: string; sort_order: number; description: string }>;
  }
> = {
  region: { label: 'Region', filterField: 'region_id', lookup: regionsMap },
  era: { label: 'Era', filterField: 'era_id', lookup: erasMap },
  governance: { label: 'Governance Type', filterField: 'governance_type_id', lookup: governanceMap },
  collapse: { label: 'Collapse Cause', filterField: 'collapse_cause_id', lookup: collapseMap },
};

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();
  const cfg = CONFIG[kind];
  const item = id ? cfg.lookup.get(id) : undefined;
  if (!item) return <NotFoundPage />;

  const members = dataset.empires
    .filter((e) => e[cfg.filterField] === item.id)
    .sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank);

  const { paragraphs, faqs } = getGroupEditorial(cfg.label, item, members);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <Link to="/empires/">Empires</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{item.name}</span>
      </nav>

      <header className="page-hero">
        <span className="pill pill-gold">
          {cfg.label} &middot; {members.length} empire{members.length === 1 ? '' : 's'}
        </span>
        <h1>{item.name}</h1>
        <p className="muted page-lead">{item.description}</p>
      </header>

      <EmpireMap empires={members} height={390} defaultZoom />

      <ResponsiveTable
        caption={`${item.name} empires comparison`}
        headers={['Empire', 'Span', 'Peak Area', 'Land %', 'Duration', 'Pop', 'Capital', 'Links']}
        rows={members.map((e) => ({
          key: e.id,
          header: <Link to={`/empires/${e.id}/`}>{e.name}</Link>,
          numericIndices: [2, 3, 4, 5, 7],
          cells: [
            <span key="span" className="mono">{formatSpan(e.start_year, e.end_year)}</span>,
            <span key="area" className="mono">{formatAreaShort(e.peak_area_m_km2)}</span>,
            <span key="land" className="mono">{`${e.world_land_pct.toFixed(1)}%`}</span>,
            <span key="dur" className="mono">{formatDuration(e.duration_years)}</span>,
            <span key="pop" className="mono">{formatPop(e.peak_pop_millions)}</span>,
            e.capital_name,
            <span key="links" className="mono">{e.total_links}</span>,
          ],
        }))}
      />

      <div className="card-grid">
        {members.map((emp) => (
          <EmpireCard key={emp.id} empire={emp} />
        ))}
      </div>

      <section className="editorial-card">
        <h2>Comparative Overview: {item.name}</h2>
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>

      <FaqAccordion items={faqs} />
    </div>
  );
}
