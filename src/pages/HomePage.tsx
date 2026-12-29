import { Link } from 'react-router-dom';
import { EmpireCard } from '../components/EmpireCard';
import { EmpireMap } from '../components/EmpireMap';
import { EmpireTimelineScrubber } from '../components/EmpireTimelineScrubber';
import { FaqAccordion } from '../components/FaqAccordion';
import { dataset, LIST_DEFS } from '../data/db';
import { HOME_EDITORIAL } from '../data/prose';

const FLAGSHIPS = [
  'roman-empire',
  'british-empire',
  'mongol-empire',
  'ottoman-empire',
  'achaemenid-empire',
  'han-dynasty',
  'inca-empire',
  'mali-empire',
];

export function HomePage() {
  const featured = FLAGSHIPS.map((id) => dataset.empires.find((e) => e.id === id)).filter(
    (e): e is NonNullable<typeof e> => Boolean(e)
  );

  return (
    <div className="container page-flow">
      <section className="hero">
        <span className="pill pill-gold">Global Historical Atlas &middot; 2350 BCE – 1991 CE</span>
        <h1>Atlas of 100 Major World Empires</h1>
        <p className="hero-lead muted">
          Trace four and a half millennia of imperial rise, governance, territorial reach, and legacy
          with an interactive coexistence timeline, Natural Earth capital map, true-scale area
          comparisons, and {dataset.counts.totalCrossLinks} verified links to Leader Index and
          Landmark Index.
        </p>
        <div className="hero-actions">
          <Link to="/empires/" className="btn btn-primary">
            Explore All 100 Empires
          </Link>
          <Link to="/connections/" className="btn btn-secondary">
            Browse Cross-Index Archive
          </Link>
          <Link to="/compare/" className="btn btn-ghost">
            Compare Two Empires
          </Link>
        </div>

        <dl className="kpi-strip">
          <div className="kpi-card">
            <dt>Profiled Empires</dt>
            <dd className="mono gold-text">{dataset.counts.empires}</dd>
          </div>
          <div className="kpi-card">
            <dt>Global Regions</dt>
            <dd className="mono">{dataset.counts.regions}</dd>
          </div>
          <div className="kpi-card">
            <dt>Verified Leaders</dt>
            <dd className="mono gold-text">{dataset.counts.empireLeaders}</dd>
          </div>
          <div className="kpi-card">
            <dt>Verified Landmarks</dt>
            <dd className="mono violet-text">{dataset.counts.empireLandmarks}</dd>
          </div>
        </dl>
      </section>

      <EmpireTimelineScrubber empires={dataset.empires} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <span className="pill pill-gold">Natural Earth Projection</span>
            <h2>Imperial Capitals Scaled by Peak Territory</h2>
          </div>
          <Link to="/empires/">View directory &rarr;</Link>
        </div>
        <EmpireMap empires={dataset.empires} height={440} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <span className="pill pill-violet">Flagship Profiles</span>
            <h2>Defining Empires Across Every Region</h2>
          </div>
          <Link to="/empires/">All 100 entries &rarr;</Link>
        </div>
        <div className="card-grid">
          {featured.map((emp) => (
            <EmpireCard key={emp.id} empire={emp} />
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <span className="pill pill-gold">Curated Rankings</span>
            <h2>Eight Top 10 Imperial Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="tax-card">
              <span className="pill pill-subtle">{list.metricLabel}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <span className="pill pill-violet">Normalized Taxonomy</span>
            <h2>Browse by Region, Era, Governance &amp; Collapse</h2>
          </div>
        </div>
        <div className="taxonomy-buckets">
          <div className="panel bucket-card">
            <h3>Regions ({dataset.regions.length})</h3>
            <ul className="chip-list">
              {dataset.regions.map((r) => (
                <li key={r.id}>
                  <Link to={`/regions/${r.id}/`}>{r.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel bucket-card">
            <h3>Eras ({dataset.eras.length})</h3>
            <ul className="chip-list">
              {dataset.eras.map((e) => (
                <li key={e.id}>
                  <Link to={`/eras/${e.id}/`}>{e.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel bucket-card">
            <h3>Governance Types ({dataset.governanceTypes.length})</h3>
            <ul className="chip-list">
              {dataset.governanceTypes.map((g) => (
                <li key={g.id}>
                  <Link to={`/governance-types/${g.id}/`}>{g.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel bucket-card">
            <h3>Collapse Causes ({dataset.collapseCauses.length})</h3>
            <ul className="chip-list">
              {dataset.collapseCauses.map((c) => (
                <li key={c.id}>
                  <Link to={`/collapse-causes/${c.id}/`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="editorial-card">
        <h2>{HOME_EDITORIAL.heading}</h2>
        {HOME_EDITORIAL.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>

      <FaqAccordion items={HOME_EDITORIAL.faqs} />
    </div>
  );
}
