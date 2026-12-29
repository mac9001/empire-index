import { Link, useParams } from 'react-router-dom';
import { EmpireCard } from '../components/EmpireCard';
import { EmpireMap } from '../components/EmpireMap';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  formatAreaShort,
  formatDuration,
  formatPop,
  formatSpan,
  LIST_DEFS,
  listsMap,
} from '../data/db';
import { getListEditorial } from '../data/prose';
import { NotFoundPage } from './StaticPages';

export function ListsPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Top 10 Lists</span>
      </nav>

      <header className="page-hero">
        <span className="pill pill-gold">Curated Collections</span>
        <h1>Eight Top 10 World Empire Lists</h1>
        <p className="muted page-lead">
          Comparative rankings derived directly from our normalized SQLite database of{' '}
          {dataset.counts.empires} empires spanning 2350 BCE to 1991 CE.
        </p>
      </header>

      <div className="taxonomy-grid">
        {LIST_DEFS.map((list) => {
          const top = list.filterSort(dataset.empires);
          return (
            <Link key={list.id} to={`/lists/${list.id}/`} className="tax-card">
              <span className="pill pill-violet">{list.metricLabel}</span>
              <h2>{list.title}</h2>
              <p className="muted">{list.subtitle}</p>
              <p className="mono gold-text tax-card-leader">
                #1: {top[0]?.name} ({top[0] ? list.getMetric(top[0]) : ''})
              </p>
            </Link>
          );
        })}
      </div>

      <section className="editorial-card">
        <h2>Why Multiple Rankings Matter</h2>
        <p>
          Measuring empires exclusively by land area privileges sparsely populated steppe expanses
          and transoceanic territories over dense agrarian cores or long-lived commercial republics.
          By pairing territorial scale with longevity, peak population, antiquity, maritime power,
          nomadic mobility, regional representation across the Americas and Africa, and verified
          cross-index connectivity, these eight lists expose fundamentally different pathways to
          imperial greatness.
        </p>
        <p>
          Each collection updates automatically whenever seed data or cross-index link counts
          change in the underlying SQLite build pipeline, guaranteeing that every ranking table,
          capital map, and spotlight statistic remains strictly synchronized.
        </p>
      </section>
    </div>
  );
}

export function ListDetailPage() {
  const { listId } = useParams();
  const listDef = listId ? listsMap.get(listId) : undefined;
  if (!listDef) return <NotFoundPage />;

  const items = listDef.filterSort(dataset.empires);
  const prose = getListEditorial(listDef, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{listDef.shortTitle}</span>
      </nav>

      <header className="page-hero">
        <span className="pill pill-gold">Top 10 Ranking &middot; {listDef.metricLabel}</span>
        <h1>{listDef.title}</h1>
        <p className="muted page-lead">{listDef.subtitle}</p>
      </header>

      <EmpireMap empires={items} height={380} defaultZoom />

      <ResponsiveTable
        caption={`${listDef.title} ranked comparison`}
        headers={['Rank & Empire', listDef.metricLabel, 'Span', 'Peak Area', 'Duration', 'Pop', 'Region']}
        rows={items.map((e, idx) => ({
          key: e.id,
          header: (
            <Link to={`/empires/${e.id}/`}>
              #{idx + 1} {e.name}
            </Link>
          ),
          numericIndices: [3, 4, 5],
          cells: [
            <span key="metric" className="mono gold-text">{listDef.getMetric(e)}</span>,
            <span key="span" className="mono">{formatSpan(e.start_year, e.end_year)}</span>,
            <span key="area" className="mono">{formatAreaShort(e.peak_area_m_km2)}</span>,
            <span key="dur" className="mono">{formatDuration(e.duration_years)}</span>,
            <span key="pop" className="mono">{formatPop(e.peak_pop_millions)}</span>,
            e.region_name,
          ],
        }))}
      />

      <div className="card-grid">
        {items.map((e, idx) => (
          <EmpireCard key={e.id} empire={e} rankLabel={`#${idx + 1}`} />
        ))}
      </div>

      <section className="editorial-card">
        <h2>Historical Takeaway</h2>
        {prose.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </div>
  );
}
