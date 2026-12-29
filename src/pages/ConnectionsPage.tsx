import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  formatLandmarkRelation,
  formatLeaderRelation,
  getLandmarkProfileUrl,
  getLeaderProfileUrl,
  LANDMARK_RELATION_LABELS,
  LEADER_RELATION_LABELS,
} from '../data/db';
import { CONNECTIONS_EDITORIAL } from '../data/prose';
import type { LandmarkRelationType, LeaderRelationType } from '../types';

type Tab = 'leaders' | 'landmarks';

export function ConnectionsPage() {
  const [tab, setTab] = useState<Tab>('leaders');
  const [query, setQuery] = useState('');
  const [leaderRel, setLeaderRel] = useState<'all' | LeaderRelationType>('all');
  const [landmarkRel, setLandmarkRel] = useState<'all' | LandmarkRelationType>('all');

  const leaderPairs = useMemo(() => {
    const out = [];
    for (const emp of dataset.empires) {
      for (const link of emp.leaders) {
        out.push({ empire: emp, link });
      }
    }
    return out;
  }, []);

  const landmarkPairs = useMemo(() => {
    const out = [];
    for (const emp of dataset.empires) {
      for (const link of emp.landmarks) {
        out.push({ empire: emp, link });
      }
    }
    return out;
  }, []);

  const filteredLeaders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leaderPairs.filter(({ empire, link }) => {
      if (leaderRel !== 'all' && link.relation_type !== leaderRel) return false;
      if (!q) return true;
      return (
        empire.name.toLowerCase().includes(q) ||
        link.leader_name.toLowerCase().includes(q) ||
        link.note.toLowerCase().includes(q) ||
        empire.region_name.toLowerCase().includes(q)
      );
    });
  }, [leaderPairs, query, leaderRel]);

  const filteredLandmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return landmarkPairs.filter(({ empire, link }) => {
      if (landmarkRel !== 'all' && link.relation_type !== landmarkRel) return false;
      if (!q) return true;
      return (
        empire.name.toLowerCase().includes(q) ||
        link.landmark_name.toLowerCase().includes(q) ||
        link.city.toLowerCase().includes(q) ||
        link.note.toLowerCase().includes(q) ||
        empire.region_name.toLowerCase().includes(q)
      );
    });
  }, [landmarkPairs, query, landmarkRel]);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Cross-Index Connections</span>
      </nav>

      <header className="page-hero">
        <span className="pill pill-violet">Verified Cross-Index Archive</span>
        <h1>Empires, Leaders &amp; World Landmarks</h1>
        <p className="muted page-lead">
          Browse <strong className="gold-text">{dataset.counts.empireLeaders}</strong> verified
          Leader Index links ({dataset.counts.uniqueLinkedLeaders} unique figures) and{' '}
          <strong className="violet-text">{dataset.counts.empireLandmarks}</strong> verified
          Landmark Index links ({dataset.counts.uniqueLinkedLandmarks} unique monuments) connected
          to our 100 empires.
        </p>

        <div className="tab-row" role="tablist" aria-label="Cross-index link categories">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'leaders'}
            className={tab === 'leaders' ? 'tab-btn on' : 'tab-btn'}
            onClick={() => setTab('leaders')}
          >
            Empires &harr; Leaders ({leaderPairs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'landmarks'}
            className={tab === 'landmarks' ? 'tab-btn on' : 'tab-btn'}
            onClick={() => setTab('landmarks')}
          >
            Empires &harr; Landmarks ({landmarkPairs.length})
          </button>
        </div>

        <div className="panel filters-bar">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              tab === 'leaders'
                ? 'Filter by empire, leader, or note…'
                : 'Filter by empire, monument, city, or note…'
            }
            aria-label="Filter cross-index connections"
            className="select-control filter-search"
          />

          {tab === 'leaders' ? (
            <select
              value={leaderRel}
              onChange={(e) => setLeaderRel(e.target.value as 'all' | LeaderRelationType)}
              aria-label="Filter by leader role"
              className="select-control"
            >
              <option value="all">All leader roles ({leaderPairs.length})</option>
              {(Object.keys(LEADER_RELATION_LABELS) as LeaderRelationType[]).map((k) => (
                <option key={k} value={k}>
                  {LEADER_RELATION_LABELS[k]}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={landmarkRel}
              onChange={(e) => setLandmarkRel(e.target.value as 'all' | LandmarkRelationType)}
              aria-label="Filter by landmark role"
              className="select-control"
            >
              <option value="all">All monument types ({landmarkPairs.length})</option>
              {(Object.keys(LANDMARK_RELATION_LABELS) as LandmarkRelationType[]).map((k) => (
                <option key={k} value={k}>
                  {LANDMARK_RELATION_LABELS[k]}
                </option>
              ))}
            </select>
          )}

          <span className="mono muted filter-count">
            {tab === 'leaders' ? filteredLeaders.length : filteredLandmarks.length} shown
          </span>
        </div>
      </header>

      {tab === 'leaders' ? (
        <div className="cross-grid">
          {filteredLeaders.map(({ empire, link }) => (
            <article key={`${empire.id}-${link.leader_id}`} className="cross-card cross-card-archive">
              <div className="cross-card-top">
                <span className="pill pill-gold">{formatLeaderRelation(link.relation_type)}</span>
                <span className="pill pill-subtle">
                  {link.has_image ? 'Portrait on Leader Index' : 'Text Profile'}
                </span>
              </div>
              <h2>
                <a href={getLeaderProfileUrl(link.leader_id)} target="_blank" rel="noreferrer">
                  {link.leader_name} &nearr;
                </a>
              </h2>
              <p className="cross-meta">
                <Link to={`/empires/${empire.id}/`}>{empire.name}</Link>
                <span className="muted"> &middot; {empire.region_name}</span>
              </p>
              <p className="muted cross-note">{link.note}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="cross-grid">
          {filteredLandmarks.map(({ empire, link }) => (
            <article key={`${empire.id}-${link.landmark_id}`} className="cross-card cross-card-archive">
              <div className="cross-card-top">
                <span className="pill pill-violet">{formatLandmarkRelation(link.relation_type)}</span>
                <span className="pill pill-subtle">Landmark Index</span>
              </div>
              <h2>
                <a href={getLandmarkProfileUrl(link.landmark_id)} target="_blank" rel="noreferrer">
                  {link.landmark_name} &nearr;
                </a>
              </h2>
              <p className="cross-meta">
                <Link to={`/empires/${empire.id}/`}>{empire.name}</Link>
                <span className="muted"> &middot; {link.city}</span>
              </p>
              <p className="muted cross-note">{link.note}</p>
            </article>
          ))}
        </div>
      )}

      <section className="editorial-card">
        <h2>About the Cross-Index Network</h2>
        {CONNECTIONS_EDITORIAL.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </div>
  );
}
