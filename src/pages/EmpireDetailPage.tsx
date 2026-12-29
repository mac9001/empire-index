import { Link, useParams } from 'react-router-dom';
import { LandmarkLinkCard, LeaderLinkCard } from '../components/CrossLinkCards';
import { EmpireCard } from '../components/EmpireCard';
import { EmpireMap } from '../components/EmpireMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { PeakTerritoryComparer } from '../components/PeakTerritoryComparer';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  empiresMap,
  formatArea,
  formatCoords,
  formatDuration,
  formatPop,
  formatSpan,
  formatYear,
} from '../data/db';
import { getEmpireEditorial, getEmpireFaqs } from '../data/prose';
import { NotFoundPage } from './StaticPages';

export function EmpireDetailPage() {
  const { slug } = useParams();
  const empire = slug ? empiresMap.get(slug) : undefined;
  if (!empire) return <NotFoundPage />;

  const { paragraphs, contemporaries, regionalPeers } = getEmpireEditorial(empire);
  const faqs = getEmpireFaqs(empire);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${empire.region_id}/`}>{empire.region_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{empire.name}</span>
      </nav>

      <header className="detail-hero panel">
        <div className="pill-row">
          <Link to={`/regions/${empire.region_id}/`} className="pill pill-gold">
            {empire.region_name}
          </Link>
          <Link to={`/eras/${empire.era_id}/`} className="pill pill-violet">
            {empire.era_name}
          </Link>
          <Link to={`/governance-types/${empire.governance_type_id}/`} className="pill pill-subtle">
            {empire.governance_type_name}
          </Link>
        </div>
        <h1>{empire.name}</h1>
        <p className="detail-span mono gold-text">
          {formatSpan(empire.start_year, empire.end_year)} &middot; Peak c. {formatYear(empire.peak_year)} &middot; Capital: {empire.capital_name}
        </p>
        <p className="detail-summary">{empire.summary}</p>

        <dl className="kpi-strip detail-kpis">
          <div className="kpi-card">
            <dt>Peak Territory (#{empire.area_rank})</dt>
            <dd className="mono gold-text">{formatArea(empire.peak_area_m_km2)}</dd>
          </div>
          <div className="kpi-card">
            <dt>Earth Land Share</dt>
            <dd className="mono">{empire.world_land_pct.toFixed(2)}%</dd>
          </div>
          <div className="kpi-card">
            <dt>Duration (#{empire.duration_rank})</dt>
            <dd className="mono">{formatDuration(empire.duration_years)}</dd>
          </div>
          <div className="kpi-card">
            <dt>Peak Population (#{empire.pop_rank})</dt>
            <dd className="mono violet-text">{formatPop(empire.peak_pop_millions)}</dd>
          </div>
        </dl>
      </header>

      <PeakTerritoryComparer empire={empire} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <span className="pill pill-gold">Imperial Geography</span>
            <h2>Capital Location &amp; Global Context</h2>
          </div>
          <Link to={`/compare/?a=${empire.id}&b=${empire.id === 'roman-empire' ? 'mongol-empire' : 'roman-empire'}`}>
            Compare with peers &rarr;
          </Link>
        </div>
        <EmpireMap
          empires={dataset.empires}
          focusEmpire={empire}
          height={420}
          defaultZoom
          showLocalityStrip
        />
      </section>

      {empire.leaders.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <span className="pill pill-gold">Cross-Index Archive &middot; Leader Index</span>
              <h2>Key Rulers, Generals &amp; Thinkers ({empire.leaders.length})</h2>
            </div>
            <Link to="/connections/">All cross-links &rarr;</Link>
          </div>
          <div className="cross-grid">
            {empire.leaders.map((link) => (
              <LeaderLinkCard key={link.leader_id} link={link} />
            ))}
          </div>
        </section>
      )}

      {empire.landmarks.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <span className="pill pill-violet">Cross-Index Archive &middot; Landmark Index</span>
              <h2>Monuments, Palaces &amp; Engineering Wonders ({empire.landmarks.length})</h2>
            </div>
            <Link to="/connections/">All cross-links &rarr;</Link>
          </div>
          <div className="cross-grid">
            {empire.landmarks.map((link) => (
              <LandmarkLinkCard key={link.landmark_id} link={link} />
            ))}
          </div>
        </section>
      )}

      <ResponsiveTable
        caption={`${empire.name} quick-reference dossier`}
        headers={['Field', 'Record']}
        rows={[
          { key: 'era', header: 'Historical Era', cells: [<Link key="v" to={`/eras/${empire.era_id}/`}>{empire.era_name}</Link>] },
          { key: 'region', header: 'Region', cells: [<Link key="v" to={`/regions/${empire.region_id}/`}>{empire.region_name}</Link>] },
          { key: 'span', header: 'Chronology', cells: [<span key="v" className="mono">{formatSpan(empire.start_year, empire.end_year)} ({formatDuration(empire.duration_years)})</span>] },
          { key: 'peak', header: 'Peak Year', cells: [<span key="v" className="mono">{formatYear(empire.peak_year)}</span>] },
          { key: 'area', header: 'Peak Area', cells: [<span key="v" className="mono">{`${formatArea(empire.peak_area_m_km2)} — #${empire.area_rank} of 100`}</span>] },
          { key: 'land', header: 'Share of Earth Land', cells: [<span key="v" className="mono">{`${empire.world_land_pct.toFixed(2)}%`}</span>] },
          { key: 'pop', header: 'Peak Population', cells: [<span key="v" className="mono">{`${formatPop(empire.peak_pop_millions)} — #${empire.pop_rank} of 100`}</span>] },
          { key: 'capital', header: 'Primary Capital', cells: [`${empire.capital_name} (${formatCoords(empire.lat, empire.lon)})`] },
          { key: 'gov', header: 'Governance Model', cells: [<Link key="v" to={`/governance-types/${empire.governance_type_id}/`}>{empire.governance_type_name}</Link>] },
          { key: 'ideology', header: 'Religion / Ideology', cells: [empire.religion_or_ideology] },
          { key: 'collapse', header: 'Primary Collapse / Transition', cells: [<Link key="v" to={`/collapse-causes/${empire.collapse_cause_id}/`}>{empire.collapse_cause_name}</Link>] },
          { key: 'links', header: 'Cross-Index Links', cells: [`${empire.leader_count} leaders · ${empire.landmark_count} landmarks`] },
          {
            key: 'wiki',
            header: 'External Reference',
            cells: [
              <a
                key="v"
                href={`https://en.wikipedia.org/wiki/${empire.wikipedia_slug}`}
                target="_blank"
                rel="noreferrer"
              >
                Wikipedia: {empire.name} &nearr;
              </a>,
            ],
          },
        ]}
      />

      <section className="editorial-card">
        <h2>Historical Analysis: {empire.name}</h2>
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <h3>Governance &amp; Institutions</h3>
        <p>{empire.governance_note}</p>
        <h3>Enduring Legacy</h3>
        <p>{empire.legacy_note}</p>
      </section>

      {contemporaries.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <span className="pill pill-gold">Timeline Overlap</span>
              <h2>Major Contemporaneous Empires</h2>
            </div>
          </div>
          <div className="card-grid">
            {contemporaries.map((peer) => (
              <EmpireCard key={peer.id} empire={peer} />
            ))}
          </div>
        </section>
      )}

      {regionalPeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <span className="pill pill-violet">{empire.region_name}</span>
              <h2>Regional Peers &amp; Successors</h2>
            </div>
            <Link to={`/regions/${empire.region_id}/`}>All {empire.region_name} &rarr;</Link>
          </div>
          <div className="card-grid">
            {regionalPeers.map((peer) => (
              <EmpireCard key={peer.id} empire={peer} />
            ))}
          </div>
        </section>
      )}

      <FaqAccordion items={faqs} />
    </div>
  );
}
