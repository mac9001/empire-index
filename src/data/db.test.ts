import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  collapseMap,
  dataset,
  empiresMap,
  erasMap,
  formatArea,
  formatCoords,
  formatDuration,
  formatPop,
  formatSpan,
  formatYear,
  getOverlapYears,
  governanceMap,
  LIST_DEFS,
  regionsMap,
} from './db';

const REQUIRED_EMPIRES = [
  'roman-empire',
  'british-empire',
  'mongol-empire',
  'ottoman-empire',
  'achaemenid-empire',
  'han-dynasty',
  'tang-dynasty',
  'qing-dynasty',
  'ming-dynasty',
  'song-dynasty',
  'qin-dynasty',
  'yuan-dynasty',
  'byzantine-empire',
  'macedonian-empire',
  'spanish-empire',
  'portuguese-empire',
  'french-colonial-empire',
  'first-french-empire',
  'russian-empire',
  'soviet-union',
  'austro-hungarian-empire',
  'holy-roman-empire',
  'german-empire',
  'mughal-empire',
  'maurya-empire',
  'gupta-empire',
  'chola-empire',
  'vijayanagara-empire',
  'maratha-empire',
  'delhi-sultanate',
  'umayyad-caliphate',
  'abbasid-caliphate',
  'rashidun-caliphate',
  'fatimid-caliphate',
  'mamluk-sultanate',
  'safavid-empire',
  'sasanian-empire',
  'parthian-empire',
  'seleucid-empire',
  'ptolemaic-kingdom',
  'new-kingdom-egypt',
  'middle-kingdom-egypt',
  'old-kingdom-egypt',
  'akkadian-empire',
  'neo-assyrian-empire',
  'neo-babylonian-empire',
  'hittite-empire',
  'carthaginian-empire',
  'kingdom-of-aksum',
  'mali-empire',
  'songhai-empire',
  'ghana-empire',
  'kanem-bornu-empire',
  'kingdom-of-benin',
  'ethiopian-empire',
  'zulu-kingdom',
  'inca-empire',
  'aztec-empire',
  'maya-classic-period',
  'teotihuacan',
  'tiwanaku-empire',
  'wari-empire',
  'khmer-empire',
  'majapahit',
  'srivijaya',
  'ayutthaya-kingdom',
  'pagan-kingdom',
  'empire-of-japan',
  'joseon-dynasty',
  'goguryeo',
  'silla',
  'tibetan-empire',
  'first-turkic-khaganate',
  'xiongnu',
  'timurid-empire',
  'golden-horde',
  'ilkhanate',
  'chagatai-khanate',
  'seljuk-empire',
  'ghaznavid-empire',
  'kushan-empire',
  'nabataean-kingdom',
  'palmyrene-empire',
  'republic-of-venice',
  'republic-of-genoa',
  'dutch-colonial-empire',
  'belgian-colonial-empire',
  'swedish-empire',
  'polish-lithuanian-commonwealth',
  'north-sea-empire',
  'carolingian-empire',
  'frankish-empire',
  'angevin-empire',
  'first-bulgarian-empire',
  'serbian-empire',
  'kievan-rus',
  'grand-duchy-of-lithuania',
  'empire-of-brazil',
  'first-mexican-empire',
  'neo-sumerian-empire',
];

describe('Empire Index normalized dataset', () => {
  it('contains exactly 100 unique empires ranked 1..100', () => {
    expect(dataset.empires).toHaveLength(100);
    expect(dataset.counts.empires).toBe(100);
    const ids = new Set(dataset.empires.map((e) => e.id));
    expect(ids.size).toBe(100);
    const ranks = dataset.empires.map((e) => e.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all 100 required empires', () => {
    for (const id of REQUIRED_EMPIRES) {
      expect(empiresMap.has(id), `Missing empire: ${id}`).toBe(true);
    }
  });

  it('uses all 7 regions, 5 eras, 6 governance types, and 6 collapse causes with zero unused rows', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.eras).toHaveLength(5);
    expect(dataset.governanceTypes).toHaveLength(6);
    expect(dataset.collapseCauses).toHaveLength(6);

    expect(new Set(dataset.empires.map((e) => e.region_id)).size).toBe(7);
    expect(new Set(dataset.empires.map((e) => e.era_id)).size).toBe(5);
    expect(new Set(dataset.empires.map((e) => e.governance_type_id)).size).toBe(6);
    expect(new Set(dataset.empires.map((e) => e.collapse_cause_id)).size).toBe(6);
  });

  it('enforces valid foreign keys, chronology, coordinates, and positive metrics', () => {
    for (const e of dataset.empires) {
      expect(regionsMap.has(e.region_id)).toBe(true);
      expect(erasMap.has(e.era_id)).toBe(true);
      expect(governanceMap.has(e.governance_type_id)).toBe(true);
      expect(collapseMap.has(e.collapse_cause_id)).toBe(true);
      expect(e.end_year).toBeGreaterThan(e.start_year);
      expect(e.duration_years).toBe(e.end_year - e.start_year);
      expect(e.peak_area_m_km2).toBeGreaterThan(0);
      expect(e.world_land_pct).toBeGreaterThan(0);
      expect(e.world_land_pct).toBeLessThanOrEqual(100);
      expect(e.peak_pop_millions).toBeGreaterThan(0);
      expect(e.lat).toBeGreaterThanOrEqual(-90);
      expect(e.lat).toBeLessThanOrEqual(90);
      expect(e.lon).toBeGreaterThanOrEqual(-180);
      expect(e.lon).toBeLessThanOrEqual(180);
      expect(e.wikipedia_slug.length).toBeGreaterThan(0);
    }
  });

  it('maintains >= 180 verified Leader links and >= 180 verified Landmark links including flagship Roman links', () => {
    expect(dataset.counts.empireLeaders).toBeGreaterThanOrEqual(180);
    expect(dataset.counts.empireLandmarks).toBeGreaterThanOrEqual(180);

    const rome = empiresMap.get('roman-empire');
    expect(rome).toBeDefined();
    expect(rome!.leaders.some((l) => l.leader_id === 'augustus')).toBe(true);
    expect(rome!.landmarks.some((m) => m.landmark_id === 'colosseum')).toBe(true);

    const parentDir = path.resolve(process.cwd(), '..');
    const leaderJsonPath = path.join(parentDir, 'Leader-Index', 'src', 'data', 'leaders.json');
    const leaderImgDir = path.join(parentDir, 'Leader-Index', 'public', 'images', 'leaders');
    if (fs.existsSync(leaderJsonPath)) {
      const validLeaderIds = new Set(
        JSON.parse(fs.readFileSync(leaderJsonPath, 'utf8')).leaders.map((l: { id: string }) => l.id)
      );
      for (const emp of dataset.empires) {
        for (const l of emp.leaders) {
          expect(validLeaderIds.has(l.leader_id), `Bad leader_id: ${emp.id}->${l.leader_id}`).toBe(true);
          if (fs.existsSync(leaderImgDir)) {
            const exists = fs.existsSync(path.join(leaderImgDir, `${l.leader_id}.jpg`));
            expect(l.has_image, `has_image mismatch for ${l.leader_id}`).toBe(exists);
          }
        }
      }
    }

    const landmarkJsonPath = path.join(parentDir, 'Landmark-Index', 'src', 'data', 'landmarks.json');
    const landmarkImgDir = path.join(parentDir, 'Landmark-Index', 'public', 'images', 'landmarks');
    if (fs.existsSync(landmarkJsonPath)) {
      const validLandmarkIds = new Set(
        JSON.parse(fs.readFileSync(landmarkJsonPath, 'utf8')).landmarks.map((m: { id: string }) => m.id)
      );
      for (const emp of dataset.empires) {
        for (const m of emp.landmarks) {
          expect(validLandmarkIds.has(m.landmark_id), `Bad landmark_id: ${emp.id}->${m.landmark_id}`).toBe(true);
          if (fs.existsSync(landmarkImgDir)) {
            const exists = fs.existsSync(path.join(landmarkImgDir, `${m.landmark_id}.jpg`));
            expect(m.has_image, `has_image mismatch for ${m.landmark_id}`).toBe(exists);
          }
        }
      }
    }
  });

  it('produces 8 Top 10 lists with 10 unique entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.empires);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      expect(new Set(items.map((x) => x.id)).size, `List ${def.id} unique`).toBe(10);
    }
  });

  it('formats dates, areas, population, coordinates, and overlap accurately', () => {
    expect(formatYear(-27)).toBe('27 BCE');
    expect(formatYear(117)).toBe('117 CE');
    expect(formatSpan(-27, 476)).toBe('27 BCE – 476 CE');
    expect(formatDuration(503)).toBe('503 yrs');
    expect(formatArea(5.0)).toContain('5.0M km²');
    expect(formatPop(56.8)).toBe('56.8M');
    expect(formatPop(0.2)).toBe('200k');
    expect(formatCoords(41.8902, 12.4922)).toBe('41.890° N, 12.492° E');
    expect(getOverlapYears(empiresMap.get('roman-empire')!, empiresMap.get('han-dynasty')!)).toBe(247);
  });
});
