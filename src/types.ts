export type LeaderRelationType =
  | 'founder'
  | 'peak-ruler'
  | 'reformer'
  | 'general'
  | 'philosopher-scholar'
  | 'final-ruler';

export type LandmarkRelationType =
  | 'capital-monument'
  | 'imperial-palace'
  | 'fortification'
  | 'religious-center'
  | 'tomb-memorial'
  | 'engineering-wonder';

export interface LookupItem {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface EmpireLeaderLink {
  leader_id: string;
  leader_name: string;
  relation_type: LeaderRelationType;
  note: string;
  has_image: boolean;
}

export interface EmpireLandmarkLink {
  landmark_id: string;
  landmark_name: string;
  city: string;
  relation_type: LandmarkRelationType;
  note: string;
  has_image: boolean;
}

export interface Empire {
  rank: number;
  id: string;
  name: string;
  region_id: string;
  region_name: string;
  era_id: string;
  era_name: string;
  governance_type_id: string;
  governance_type_name: string;
  collapse_cause_id: string;
  collapse_cause_name: string;
  start_year: number;
  end_year: number;
  duration_years: number;
  peak_year: number;
  peak_area_m_km2: number;
  world_land_pct: number;
  peak_pop_millions: number;
  capital_name: string;
  lat: number;
  lon: number;
  religion_or_ideology: string;
  wikipedia_slug: string;
  summary: string;
  governance_note: string;
  legacy_note: string;
  area_rank: number;
  duration_rank: number;
  pop_rank: number;
  links_rank: number;
  leader_count: number;
  landmark_count: number;
  total_links: number;
  leaders: EmpireLeaderLink[];
  landmarks: EmpireLandmarkLink[];
}

export interface EmpireDataset {
  generatedAt: string;
  counts: {
    empires: number;
    regions: number;
    eras: number;
    governanceTypes: number;
    collapseCauses: number;
    empireLeaders: number;
    empireLandmarks: number;
    totalCrossLinks: number;
    uniqueLinkedLeaders: number;
    uniqueLinkedLandmarks: number;
  };
  regions: LookupItem[];
  eras: LookupItem[];
  governanceTypes: LookupItem[];
  collapseCauses: LookupItem[];
  empires: Empire[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  metricLabel: string;
  getMetric: (empire: Empire) => string;
  filterSort: (empires: Empire[]) => Empire[];
}
