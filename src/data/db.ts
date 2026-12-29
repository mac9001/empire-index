import rawData from './empires.json';
import type {
  Empire,
  EmpireDataset,
  LandmarkRelationType,
  LeaderRelationType,
  ListDef,
} from '../types';

export const dataset = rawData as EmpireDataset;

export const LEADER_SITE_URL = (
  import.meta.env.VITE_LEADER_SITE_URL || 'https://leaderindex.mainindex.fun'
).replace(/\/$/, '');

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL || 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const EARTH_LAND_AREA_M_KM2 = 148.94;

export const empiresMap = new Map<string, Empire>(dataset.empires.map((e) => [e.id, e]));
export const regionsMap = new Map(dataset.regions.map((r) => [r.id, r]));
export const erasMap = new Map(dataset.eras.map((e) => [e.id, e]));
export const governanceMap = new Map(dataset.governanceTypes.map((g) => [g.id, g]));
export const collapseMap = new Map(dataset.collapseCauses.map((c) => [c.id, c]));

export function getLeaderProfileUrl(leaderId: string): string {
  return `${LEADER_SITE_URL}/leaders/${leaderId}/`;
}

export function getLandmarkProfileUrl(landmarkId: string): string {
  return `${LANDMARK_SITE_URL}/landmarks/${landmarkId}/`;
}

export function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year).toLocaleString('en-US')} BCE`;
  return `${year.toLocaleString('en-US')} CE`;
}

export function formatSpan(start: number, end: number): string {
  return `${formatYear(start)} – ${formatYear(end)}`;
}

export function formatDuration(years: number): string {
  return `${years.toLocaleString('en-US')} yr${years === 1 ? '' : 's'}`;
}

export function formatArea(mKm2: number): string {
  const mMi2 = mKm2 * 0.386102;
  const kmStr =
    mKm2 < 1
      ? mKm2.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : mKm2.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  const miStr =
    mMi2 < 1
      ? mMi2.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : mMi2.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  return `${kmStr}M km² (${miStr}M mi²)`;
}

export function formatAreaShort(mKm2: number): string {
  return mKm2 < 1
    ? `${mKm2.toFixed(2)}M km²`
    : `${mKm2.toLocaleString('en-US', { maximumFractionDigits: 2 })}M km²`;
}

export function formatPop(millions: number): string {
  if (millions < 1) {
    return `${Math.round(millions * 1000).toLocaleString('en-US')}k`;
  }
  return `${millions.toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export const LEADER_RELATION_LABELS: Record<LeaderRelationType, string> = {
  founder: 'Founder',
  'peak-ruler': 'Peak Ruler',
  reformer: 'Reformer',
  general: 'General / Commander',
  'philosopher-scholar': 'Scholar & Thinker',
  'final-ruler': 'Final Ruler / Transition',
};

export const LANDMARK_RELATION_LABELS: Record<LandmarkRelationType, string> = {
  'capital-monument': 'Capital Monument',
  'imperial-palace': 'Imperial Palace',
  fortification: 'Fortification',
  'religious-center': 'Religious Center',
  'tomb-memorial': 'Tomb / Memorial',
  'engineering-wonder': 'Engineering Wonder',
};

export function formatLeaderRelation(rel: LeaderRelationType): string {
  return LEADER_RELATION_LABELS[rel];
}

export function formatLandmarkRelation(rel: LandmarkRelationType): string {
  return LANDMARK_RELATION_LABELS[rel];
}

export function getOverlapYears(a: Empire, b: Empire): number {
  const start = Math.max(a.start_year, b.start_year);
  const end = Math.min(a.end_year, b.end_year);
  return end > start ? end - start : 0;
}

export const TERRITORY_BENCHMARKS = [
  { id: 'british', label: 'British Empire (1920)', area: 35.5, color: '#eab308' },
  { id: 'mongol', label: 'Mongol Empire (1279)', area: 24.0, color: '#a855f7' },
  { id: 'usa', label: 'United States (modern)', area: 9.8, color: '#64748b' },
  { id: 'roman', label: 'Roman Empire (117 CE)', area: 5.0, color: '#f59e0b' },
  { id: 'eu', label: 'European Union (modern)', area: 4.2, color: '#475569' },
] as const;

export const LIST_DEFS: ListDef[] = [
  {
    id: 'largest-territory',
    title: 'Largest Empires by Peak Territory',
    shortTitle: 'Largest Territory',
    subtitle: 'The ten most expansive imperial realms in history ranked by maximum contiguous or maritime land area.',
    metricLabel: 'Peak Area',
    getMetric: (e) => `${formatAreaShort(e.peak_area_m_km2)} (${e.world_land_pct.toFixed(1)}%)`,
    filterSort: (all) =>
      [...all].sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'longest-lived',
    title: 'Longest-Lived Empires & Dynasties',
    shortTitle: 'Longest-Lived',
    subtitle: 'Enduring imperial polities whose core dynastic or institutional continuity spanned the most centuries.',
    metricLabel: 'Duration',
    getMetric: (e) => formatDuration(e.duration_years),
    filterSort: (all) =>
      [...all].sort((a, b) => b.duration_years - a.duration_years || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'highest-population',
    title: 'Highest Peak Population',
    shortTitle: 'Highest Population',
    subtitle: 'The ten empires ruling the largest estimated human populations at their demographic zenith.',
    metricLabel: 'Peak Population',
    getMetric: (e) => formatPop(e.peak_pop_millions),
    filterSort: (all) =>
      [...all].sort((a, b) => b.peak_pop_millions - a.peak_pop_millions || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'ancient-powers',
    title: 'Ancient & Bronze/Iron Age Powers',
    shortTitle: 'Ancient Powers',
    subtitle: 'The earliest river-valley kingdoms, palace empires, and Bronze/Iron Age superpowers by founding date.',
    metricLabel: 'Founded',
    getMetric: (e) => formatYear(e.start_year),
    filterSort: (all) =>
      all
        .filter((e) => e.era_id === 'bronze-iron-age' || e.start_year < -350)
        .sort((a, b) => a.start_year - b.start_year || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'maritime-colonial',
    title: 'Great Maritime & Colonial Empires',
    shortTitle: 'Maritime & Colonial',
    subtitle: 'Oceanic thalassocracies and global colonial empires built on fleets, ports, and intercontinental trade.',
    metricLabel: 'Peak Area',
    getMetric: (e) => formatAreaShort(e.peak_area_m_km2),
    filterSort: (all) =>
      all
        .filter(
          (e) =>
            e.governance_type_id === 'maritime-thalassocracy' ||
            e.governance_type_id === 'constitutional-colonial'
        )
        .sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'steppe-khanates',
    title: 'Steppe & Nomadic Khanates',
    shortTitle: 'Steppe Khanates',
    subtitle: 'Cavalry confederations and successor khanates commanding the Silk Road and Eurasian steppe belt.',
    metricLabel: 'Peak Area',
    getMetric: (e) => formatAreaShort(e.peak_area_m_km2),
    filterSort: (all) =>
      all
        .filter((e) => e.governance_type_id === 'nomadic-khanate')
        .sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'americas-and-africa',
    title: 'Empires of the Americas & Africa',
    shortTitle: 'Americas & Africa',
    subtitle: 'Largest indigenous and post-colonial imperial states across the Western Hemisphere and Sub-Saharan Africa.',
    metricLabel: 'Peak Area',
    getMetric: (e) => `${formatAreaShort(e.peak_area_m_km2)} · ${e.region_name}`,
    filterSort: (all) =>
      all
        .filter((e) => e.region_id === 'americas' || e.region_id === 'sub-saharan-africa')
        .sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'most-cross-linked',
    title: 'Most Cross-Linked Empires',
    shortTitle: 'Most Cross-Linked',
    subtitle: 'Empires with the highest combined count of verified historical figures and monuments across our sibling indexes.',
    metricLabel: 'Verified Links',
    getMetric: (e) => `${e.total_links} (${e.leader_count} leaders · ${e.landmark_count} sites)`,
    filterSort: (all) =>
      [...all]
        .sort(
          (a, b) =>
            b.total_links - a.total_links || b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank
        )
        .slice(0, 10),
  },
];

export const listsMap = new Map(LIST_DEFS.map((l) => [l.id, l]));
