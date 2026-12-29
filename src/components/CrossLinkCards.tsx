import {
  formatLandmarkRelation,
  formatLeaderRelation,
  getLandmarkProfileUrl,
  getLeaderProfileUrl,
} from '../data/db';
import type { EmpireLandmarkLink, EmpireLeaderLink } from '../types';

export function LeaderLinkCard({
  link,
  empireName,
}: {
  link: EmpireLeaderLink;
  empireName?: string;
}) {
  return (
    <a
      href={getLeaderProfileUrl(link.leader_id)}
      target="_blank"
      rel="noreferrer"
      className="cross-card"
    >
      <div className="cross-card-top">
        <span className="pill pill-gold">{formatLeaderRelation(link.relation_type)}</span>
        <span className="pill pill-subtle">Leader Index &nearr;</span>
      </div>
      <h3>{link.leader_name}</h3>
      {empireName && <p className="cross-meta muted">{empireName}</p>}
      <p className="muted cross-note">{link.note}</p>
    </a>
  );
}

export function LandmarkLinkCard({
  link,
  empireName,
}: {
  link: EmpireLandmarkLink;
  empireName?: string;
}) {
  return (
    <a
      href={getLandmarkProfileUrl(link.landmark_id)}
      target="_blank"
      rel="noreferrer"
      className="cross-card"
    >
      <div className="cross-card-top">
        <span className="pill pill-violet">{formatLandmarkRelation(link.relation_type)}</span>
        <span className="pill pill-subtle">Landmark Index &nearr;</span>
      </div>
      <h3>{link.landmark_name}</h3>
      <p className="cross-meta mono muted">
        {link.city}
        {empireName ? ` · ${empireName}` : ''}
      </p>
      <p className="muted cross-note">{link.note}</p>
    </a>
  );
}
