// Builds db/empires.sqlite (foreign keys, CHECK constraints, and cross-index verification enforced)
// and src/data/empires.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const parentDir = path.resolve(root, '..');

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(path.join(root, 'db', 'seed', `${name}.csv`), 'utf8'));
const dbPath = path.join(root, 'db', 'empires.sqlite');
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE governance_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE collapse_causes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE empires (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  region_id TEXT NOT NULL REFERENCES regions(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  governance_type_id TEXT NOT NULL REFERENCES governance_types(id),
  collapse_cause_id TEXT NOT NULL REFERENCES collapse_causes(id),
  start_year INTEGER NOT NULL,
  end_year INTEGER NOT NULL,
  duration_years INTEGER NOT NULL CHECK (duration_years > 0),
  peak_year INTEGER NOT NULL,
  peak_area_m_km2 REAL NOT NULL CHECK (peak_area_m_km2 > 0),
  world_land_pct REAL NOT NULL CHECK (world_land_pct > 0 AND world_land_pct <= 100),
  peak_pop_millions REAL NOT NULL CHECK (peak_pop_millions > 0),
  capital_name TEXT NOT NULL,
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  religion_or_ideology TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  governance_note TEXT NOT NULL,
  legacy_note TEXT NOT NULL,
  CHECK (end_year > start_year)
);
CREATE TABLE empire_leaders (
  empire_id TEXT NOT NULL REFERENCES empires(id),
  leader_id TEXT NOT NULL,
  leader_name TEXT NOT NULL,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('founder', 'peak-ruler', 'reformer', 'general', 'philosopher-scholar', 'final-ruler')),
  note TEXT NOT NULL,
  has_image INTEGER NOT NULL CHECK (has_image IN (0, 1)),
  PRIMARY KEY (empire_id, leader_id)
);
CREATE TABLE empire_landmarks (
  empire_id TEXT NOT NULL REFERENCES empires(id),
  landmark_id TEXT NOT NULL,
  landmark_name TEXT NOT NULL,
  city TEXT NOT NULL,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('capital-monument', 'imperial-palace', 'fortification', 'religious-center', 'tomb-memorial', 'engineering-wonder')),
  note TEXT NOT NULL,
  has_image INTEGER NOT NULL CHECK (has_image IN (0, 1)),
  PRIMARY KEY (empire_id, landmark_id)
);
`);

const tables = [
  'regions',
  'eras',
  'governance_types',
  'collapse_causes',
  'empires',
  'empire_leaders',
  'empire_landmarks',
];

db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(
    `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`
  );
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const governanceTypes = all('SELECT * FROM governance_types ORDER BY sort_order');
const collapseCauses = all('SELECT * FROM collapse_causes ORDER BY sort_order');
const empireRows = all('SELECT * FROM empires ORDER BY rank');
const leaderLinkRows = all(
  'SELECT * FROM empire_leaders ORDER BY empire_id, relation_type, leader_name'
);
const landmarkLinkRows = all(
  'SELECT * FROM empire_landmarks ORDER BY empire_id, relation_type, landmark_name'
);

// Cross-index verification against sibling repos when present on disk
const leaderJsonPath = path.join(parentDir, 'Leader-Index', 'src', 'data', 'leaders.json');
const leaderImgDir = path.join(parentDir, 'Leader-Index', 'public', 'images', 'leaders');
let verifiedLeaders = false;
if (existsSync(leaderJsonPath)) {
  const leaderData = JSON.parse(readFileSync(leaderJsonPath, 'utf8'));
  const leaderIds = new Set((leaderData.leaders ?? []).map((l) => l.id));
  const badLeaders = leaderLinkRows.filter((row) => !leaderIds.has(row.leader_id));
  if (badLeaders.length > 0) {
    throw new Error(
      `Invalid leader_id cross-links not found in Leader-Index: ${badLeaders.map((b) => `${b.empire_id}->${b.leader_id}`).join(', ')}`
    );
  }
  if (existsSync(leaderImgDir)) {
    for (const row of leaderLinkRows) {
      const actualHasImg = existsSync(path.join(leaderImgDir, `${row.leader_id}.jpg`)) ? 1 : 0;
      if (row.has_image !== actualHasImg) {
        throw new Error(
          `has_image mismatch for leader ${row.leader_id} (${row.empire_id}): csv=${row.has_image}, disk=${actualHasImg}`
        );
      }
    }
  }
  verifiedLeaders = true;
}

const landmarkJsonPath = path.join(parentDir, 'Landmark-Index', 'src', 'data', 'landmarks.json');
const landmarkImgDir = path.join(parentDir, 'Landmark-Index', 'public', 'images', 'landmarks');
let verifiedLandmarks = false;
if (existsSync(landmarkJsonPath)) {
  const landmarkData = JSON.parse(readFileSync(landmarkJsonPath, 'utf8'));
  const landmarkIds = new Set((landmarkData.landmarks ?? []).map((l) => l.id));
  const badLandmarks = landmarkLinkRows.filter((row) => !landmarkIds.has(row.landmark_id));
  if (badLandmarks.length > 0) {
    throw new Error(
      `Invalid landmark_id cross-links not found in Landmark-Index: ${badLandmarks.map((b) => `${b.empire_id}->${b.landmark_id}`).join(', ')}`
    );
  }
  if (existsSync(landmarkImgDir)) {
    for (const row of landmarkLinkRows) {
      const actualHasImg = existsSync(path.join(landmarkImgDir, `${row.landmark_id}.jpg`)) ? 1 : 0;
      if (row.has_image !== actualHasImg) {
        throw new Error(
          `has_image mismatch for landmark ${row.landmark_id} (${row.empire_id}): csv=${row.has_image}, disk=${actualHasImg}`
        );
      }
    }
  }
  verifiedLandmarks = true;
}

// Verify zero unused rows in every lookup table
const checkUnused = (label, lookupRows, usedSet) => {
  const unused = lookupRows.filter((x) => !usedSet.has(x.id)).map((x) => x.id);
  if (unused.length > 0) {
    throw new Error(`Unused rows in ${label}.csv: ${unused.join(', ')}`);
  }
};
checkUnused('regions', regions, new Set(empireRows.map((e) => e.region_id)));
checkUnused('eras', eras, new Set(empireRows.map((e) => e.era_id)));
checkUnused('governance_types', governanceTypes, new Set(empireRows.map((e) => e.governance_type_id)));
checkUnused('collapse_causes', collapseCauses, new Set(empireRows.map((e) => e.collapse_cause_id)));

const regionById = new Map(regions.map((r) => [r.id, r]));
const eraById = new Map(eras.map((e) => [e.id, e]));
const govById = new Map(governanceTypes.map((g) => [g.id, g]));
const collapseById = new Map(collapseCauses.map((c) => [c.id, c]));

const leadersByEmpire = new Map();
for (const row of leaderLinkRows) {
  const list = leadersByEmpire.get(row.empire_id) ?? [];
  list.push({
    leader_id: row.leader_id,
    leader_name: row.leader_name,
    relation_type: row.relation_type,
    note: row.note,
    has_image: Boolean(row.has_image),
  });
  leadersByEmpire.set(row.empire_id, list);
}

const landmarksByEmpire = new Map();
for (const row of landmarkLinkRows) {
  const list = landmarksByEmpire.get(row.empire_id) ?? [];
  list.push({
    landmark_id: row.landmark_id,
    landmark_name: row.landmark_name,
    city: row.city,
    relation_type: row.relation_type,
    note: row.note,
    has_image: Boolean(row.has_image),
  });
  landmarksByEmpire.set(row.empire_id, list);
}

// Rankings
const byArea = [...empireRows].sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank);
const areaRank = new Map(byArea.map((e, i) => [e.id, i + 1]));
const byDuration = [...empireRows].sort((a, b) => b.duration_years - a.duration_years || a.rank - b.rank);
const durationRank = new Map(byDuration.map((e, i) => [e.id, i + 1]));
const byPop = [...empireRows].sort((a, b) => b.peak_pop_millions - a.peak_pop_millions || a.rank - b.rank);
const popRank = new Map(byPop.map((e, i) => [e.id, i + 1]));
const byLinks = [...empireRows].sort((a, b) => {
  const la = (leadersByEmpire.get(a.id)?.length ?? 0) + (landmarksByEmpire.get(a.id)?.length ?? 0);
  const lb = (leadersByEmpire.get(b.id)?.length ?? 0) + (landmarksByEmpire.get(b.id)?.length ?? 0);
  return lb - la || b.peak_area_m_km2 - a.peak_area_m_km2 || a.rank - b.rank;
});
const linksRank = new Map(byLinks.map((e, i) => [e.id, i + 1]));

const empires = empireRows.map((e) => {
  const lds = leadersByEmpire.get(e.id) ?? [];
  const lms = landmarksByEmpire.get(e.id) ?? [];
  return {
    ...e,
    region_name: regionById.get(e.region_id)?.name ?? e.region_id,
    era_name: eraById.get(e.era_id)?.name ?? e.era_id,
    governance_type_name: govById.get(e.governance_type_id)?.name ?? e.governance_type_id,
    collapse_cause_name: collapseById.get(e.collapse_cause_id)?.name ?? e.collapse_cause_id,
    area_rank: areaRank.get(e.id),
    duration_rank: durationRank.get(e.id),
    pop_rank: popRank.get(e.id),
    links_rank: linksRank.get(e.id),
    leader_count: lds.length,
    landmark_count: lms.length,
    total_links: lds.length + lms.length,
    leaders: lds,
    landmarks: lms,
  };
});

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    empires: empires.length,
    regions: regions.length,
    eras: eras.length,
    governanceTypes: governanceTypes.length,
    collapseCauses: collapseCauses.length,
    empireLeaders: leaderLinkRows.length,
    empireLandmarks: landmarkLinkRows.length,
    totalCrossLinks: leaderLinkRows.length + landmarkLinkRows.length,
    uniqueLinkedLeaders: new Set(leaderLinkRows.map((x) => x.leader_id)).size,
    uniqueLinkedLandmarks: new Set(landmarkLinkRows.map((x) => x.landmark_id)).size,
  },
  regions,
  eras,
  governanceTypes,
  collapseCauses,
  empires,
};

mkdirSync(path.join(root, 'src', 'data'), { recursive: true });
writeFileSync(path.join(root, 'src', 'data', 'empires.json'), JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/empires.sqlite and src/data/empires.json: ${empires.length} empires, ${regions.length} regions, ${eras.length} eras, ${governanceTypes.length} governance types, ${collapseCauses.length} collapse causes, ${leaderLinkRows.length} leader links (verified=${verifiedLeaders}), ${landmarkLinkRows.length} landmark links (verified=${verifiedLandmarks}).`
);
