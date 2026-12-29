import type { Empire, ListDef, LookupItem } from '../types';
import {
  dataset,
  formatArea,
  formatDuration,
  formatPop,
  formatSpan,
  formatYear,
  getOverlapYears,
} from './db';

export interface FaqItem {
  q: string;
  a: string;
}

export function getEmpireFaqs(empire: Empire): FaqItem[] {
  const leaderNames = empire.leaders.slice(0, 4).map((l) => l.leader_name).join(', ');
  const landmarkNames = empire.landmarks.slice(0, 4).map((m) => m.landmark_name).join(', ');
  return [
    {
      q: `When did the ${empire.name} exist and when was its peak?`,
      a: `Historians generally date the ${empire.name} from ${formatYear(empire.start_year)} to ${formatYear(empire.end_year)}, a span of approximately ${formatDuration(empire.duration_years)} (ranking #${empire.duration_rank} in longevity among the 100 empires in this atlas). Its territorial or institutional zenith is commonly anchored around ${formatYear(empire.peak_year)} during the ${empire.era_name} era.`,
    },
    {
      q: `How large was the ${empire.name} at its greatest extent?`,
      a: `At its peak, the ${empire.name} encompassed roughly ${formatArea(empire.peak_area_m_km2)}, representing about ${empire.world_land_pct.toFixed(2)}% of Earth’s habitable land area (~148.94M km²). That ranks #${empire.area_rank} out of ${dataset.counts.empires} profiled empires in Empire Index.`,
    },
    {
      q: `What was the population and capital of the ${empire.name}?`,
      a: `Estimates place the empire’s peak population near ${formatPop(empire.peak_pop_millions)} inhabitants (#${empire.pop_rank} overall). Its primary political capital used for atlas mapping is ${empire.capital_name}, located in the ${empire.region_name} region.`,
    },
    {
      q: `How was the ${empire.name} governed and what ideology shaped it?`,
      a: `Classified as a ${empire.governance_type_name}, the empire operated within a framework shaped by ${empire.religion_or_ideology}. ${empire.governance_note}`,
    },
    {
      q: `Why did the ${empire.name} collapse or transform?`,
      a: `In our normalized taxonomy, the primary end-state category is ${empire.collapse_cause_name}. While empires rarely end for a single reason, the transition around ${formatYear(empire.end_year)} reflected structural pressures affecting frontier defense, succession, fiscal stability, or regional rivals.`,
    },
    {
      q: `Which leaders and monuments connect to the ${empire.name}?`,
      a:
        empire.total_links > 0
          ? `Empire Index tracks ${empire.leader_count} verified Leader Index profiles${leaderNames ? ` (including ${leaderNames})` : ''} and ${empire.landmark_count} verified Landmark Index monuments${landmarkNames ? ` (such as ${landmarkNames})` : ''} connected to the ${empire.name}.`
          : `Cross-index curation for the ${empire.name} is ongoing; its historical legacy continues to connect regional statecraft, law, and urban traditions documented across the mainindex.fun network.`,
    },
  ];
}

export function getEmpireEditorial(empire: Empire): {
  paragraphs: string[];
  contemporaries: Empire[];
  regionalPeers: Empire[];
} {
  const contemporaries = dataset.empires
    .filter((e) => e.id !== empire.id && getOverlapYears(empire, e) >= 10)
    .sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2)
    .slice(0, 6);

  const regionalPeers = dataset.empires
    .filter((e) => e.id !== empire.id && e.region_id === empire.region_id)
    .sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2)
    .slice(0, 6);

  const compNames = contemporaries.slice(0, 3).map((e) => e.name).join(', ');
  const scaleComparison =
    empire.peak_area_m_km2 >= 10
      ? `Its immense geographic reach placed it in the rarefied tier of continental or transoceanic superpowers spanning more than ten million square kilometers.`
      : empire.peak_area_m_km2 >= 3
        ? `Occupying a multi-regional footprint comparable to modern subcontinents or major federations, it commanded vital overland corridors, fertile river basins, or maritime choke points.`
        : `Even where its nominal borders were more compact than steppe or colonial titans, its concentrated urban density, commercial leverage, or military precision enabled outsized geopolitical influence.`;

  const paragraphs = [
    `Spanning ${formatSpan(empire.start_year, empire.end_year)}, the ${empire.name} stands as one of the defining political formations of the ${empire.era_name} period in ${empire.region_name}. Anchored at ${empire.capital_name}, the empire mobilized agrarian surplus, long-distance commerce, and military discipline to sustain authority across roughly ${formatArea(empire.peak_area_m_km2)} and an estimated ${formatPop(empire.peak_pop_millions)} subjects at its peak around ${formatYear(empire.peak_year)}. ${scaleComparison}`,
    `Institutional endurance mattered just as deeply as battlefield triumph. Classified under the ${empire.governance_type_name} model and oriented around ${empire.religion_or_ideology}, the state solved the perennial imperial problem of distance—converting local loyalty, tribute, or taxation into durable frontier defense and predictable succession. ${empire.governance_note}`,
    `Empires never existed in isolation. Across its ${formatDuration(empire.duration_years)} arc, the ${empire.name} shared the world stage with major contemporaries${compNames ? ` including the ${compNames}` : ''}, competing over trade arteries, diplomatic prestige, technology transfers, and ideological legitimacy. Comparing its peak territorial share (${empire.world_land_pct.toFixed(2)}% of Earth’s land mass) alongside peers illustrates how climate, geography, cavalry mobility, and maritime shipping continually reshaped the limits of sovereign reach.`,
    `The ultimate transition of the ${empire.name} around ${formatYear(empire.end_year)}—categorized here primarily under ${empire.collapse_cause_name}—did not erase its cultural footprint. ${empire.legacy_note} Today, modern borders, legal statutes, architectural horizons, and literary archives across ${empire.region_name} and beyond continue to preserve the unmistakable imprint of this imperial heritage.`,
  ];

  return { paragraphs, contemporaries, regionalPeers };
}

export function getGroupEditorial(
  kindLabel: string,
  item: LookupItem,
  members: Empire[]
): { paragraphs: string[]; faqs: FaqItem[] } {
  const totalArea = members.reduce((acc, e) => acc + e.peak_area_m_km2, 0);
  const largest = [...members].sort((a, b) => b.peak_area_m_km2 - a.peak_area_m_km2)[0];
  const longest = [...members].sort((a, b) => b.duration_years - a.duration_years)[0];
  const linkedLeaders = members.reduce((acc, e) => acc + e.leader_count, 0);
  const linkedLandmarks = members.reduce((acc, e) => acc + e.landmark_count, 0);
  const avgDuration = Math.round(
    members.reduce((acc, e) => acc + e.duration_years, 0) / Math.max(1, members.length)
  );

  const paragraphs = [
    `${item.description} Across Empire Index’s normalized dataset of ${dataset.counts.empires} global polities, ${members.length} empires fall under the ${kindLabel.toLowerCase()} classification “${item.name}.” Taken together, these states span diverse administrative scales, cultural zones, and chronological horizons—offering a comparative lens into how geography, fiscal design, and strategic rivalry shape imperial trajectories.`,
    `Within this cohort, average recorded duration stands at roughly ${formatDuration(avgDuration)}. The most expansive state is the ${largest?.name ?? '—'} (${largest ? formatArea(largest.peak_area_m_km2) : '—'} at peak around ${largest ? formatYear(largest.peak_year) : '—'}), while the longest-lived is the ${longest?.name ?? '—'} (${longest ? formatDuration(longest.duration_years) : '—'}). Summed without geographic deduplication, their historical peak extents total ${totalArea.toFixed(1)} million km², illustrating recurring cycles of consolidation and renewal.`,
    `Every entry in this collection connects back to our cross-index historical graph. The ${members.length} empires gathered here currently carry ${linkedLeaders} verified Leader Index connections and ${linkedLandmarks} verified Landmark Index monument links, allowing readers to jump seamlessly from macro-level state trajectories to the rulers, generals, thinkers, palaces, and engineering marvels that anchored imperial authority.`,
  ];

  const faqs: FaqItem[] = [
    {
      q: `How many empires are classified under ${item.name}?`,
      a: `Empire Index profiles ${members.length} major empires in the ${item.name} ${kindLabel.toLowerCase()} group, each mapped with capital coordinates, peak territorial estimates, population benchmarks, and collapse classification.`,
    },
    {
      q: `Which empire in ${item.name} reached the largest peak area?`,
      a: largest
        ? `The ${largest.name} holds the largest peak area in this group at approximately ${formatArea(largest.peak_area_m_km2)} (${largest.world_land_pct.toFixed(2)}% of Earth’s land mass).`
        : 'No entries are currently assigned to this category.',
    },
    {
      q: `Which empire in ${item.name} endured the longest?`,
      a: longest
        ? `The ${longest.name} persisted for roughly ${formatDuration(longest.duration_years)}, spanning ${formatSpan(longest.start_year, longest.end_year)}.`
        : 'No entries are currently assigned to this category.',
    },
  ];

  return { paragraphs, faqs };
}

export function getListEditorial(listDef: ListDef, items: Empire[]): string[] {
  const names = items.slice(0, 4).map((e) => e.name).join(', ');
  const regions = new Set(items.map((e) => e.region_name)).size;
  const eras = new Set(items.map((e) => e.era_name)).size;
  return [
    `${listDef.subtitle} This curated ranking draws directly from Empire Index’s verified SQLite dataset of ${dataset.counts.empires} world empires, spotlighting leading entries including ${names}.`,
    `Across these ten selections, ${regions} distinct geographic regions and ${eras} historical eras are represented. Rather than treating imperial power as a single dimension, each row pairs quantitative scale—area, duration, population, or verified cross-index connectivity—with governance typology and end-state classification so students and historians can evaluate trade-offs objectively.`,
    `Explore individual profile pages to examine each empire’s true-scale territorial comparison against global benchmarks, pinpoint capital geography on the Natural Earth atlas, check contemporaneous rivals along the 4,500-year timeline, and follow verified links into Leader Index and Landmark Index.`,
  ];
}

export const HOME_EDITORIAL = {
  heading: 'Understanding Four and a Half Millennia of Imperial History',
  paragraphs: [
    'From the river-valley consolidation of Old Kingdom Egypt and the Akkadian Empire to the transoceanic reach of the British Empire and the industrial scale of the Soviet Union, empires have functioned as history’s largest engines of law, commerce, warfare, migration, and cultural synthesis. Empire Index brings 100 landmark states together in a single normalized, open-data atlas designed for side-by-side comparison across time and space.',
    'Because imperial borders expanded, contracted, and overlapped continuously across 4,500 years, static lists rarely capture how power worked in practice. Our interactive timeline scrubber lets you jump to any year between 2350 BCE and 1991 CE to observe which empires coexisted, while the Natural Earth capital map and true-scale territory comparer anchor abstract statistics against familiar geographic benchmarks.',
    'Every empire in this database is also wired directly into the broader mainindex.fun knowledge network. Programmatically validated cross-links connect imperial profiles to hundreds of historical rulers, generals, and scholars in Leader Index as well as palaces, citadels, temples, tombs, and civic monuments in Landmark Index—making it easy to trace how ideas, institutions, and stone outlived the crowns that commissioned them.',
  ],
  faqs: [
    {
      q: 'How are peak territory estimates standardized across empires?',
      a: 'Peak areas are expressed in millions of square kilometers (and square miles) based on widely cited historical atlas consensus, then compared against Earth’s approximate total land area of 148.94 million km² for consistent land-percentage figures.',
    },
    {
      q: 'How are cross-links to Leader Index and Landmark Index verified?',
      a: 'During every database build (scripts/build-db.mjs), every leader_id and landmark_id in db/seed/empire_leaders.csv and empire_landmarks.csv is validated against the sibling JSON datasets from Leader Index and Landmark Index, preventing broken links.',
    },
    {
      q: 'Why does the timeline span 2350 BCE to 1991 CE?',
      a: 'That window spans the emergence of history’s earliest multi-ethnic territorial empires—such as Sargon’s Akkadian Empire—through the dissolution of the Soviet Union, capturing every major imperial transition documented in our dataset.',
    },
  ],
};

export const COMPARE_EDITORIAL = {
  paragraphs: [
    'Comparing empires side by side reveals patterns hidden inside isolated national histories. A maritime thalassocracy like the Republic of Venice endured over a millennium on less than a tenth of a million square kilometers, while the First French Empire reshaped continental law across two million square kilometers in barely eleven years.',
    'Use the selectors above to pair any two of our 100 profiled empires. The comparison highlights peak land area, percentage of Earth’s land mass, duration, peak population, capital geography, contemporaneous overlap years, governance models, and verified cross-index connectivity across Leader Index and Landmark Index.',
    'Remember that ancient and medieval demographic figures remain scholarly estimates with wider uncertainty margins than modern censuses, and territorial area counts vastly different climates—from fertile Mediterranean basins to Arctic tundra or desert steppe corridors.',
  ],
};

export const DIRECTORY_EDITORIAL = {
  paragraphs: [
    'This complete directory indexes all 100 major world empires curated in Empire Index, spanning seven global regions, five chronological eras, six governance types, and six primary collapse or transition causes. Every record is compiled from normalized CSV seed tables into SQLite with strict foreign-key and range constraints.',
    'Use the search box and dropdown filters to isolate steppe khanates, maritime trade empires, Bronze Age palace states, or modern industrial powers, then sort by peak area, longevity, population, chronological founding, or cross-link density.',
    'Each empire opens onto a dedicated analytical dossier featuring a Natural Earth capital map, true-scale area bar comparison, structured FAQ schema, contemporaneous peer discovery, and verified outgoing links to historical figures and surviving world monuments.',
  ],
};

export const CONNECTIONS_EDITORIAL = {
  paragraphs: [
    'Empires endure in memory through the individuals who governed, defended, or challenged them—and through the physical monuments raised to project sovereignty across generations. This cross-index archive surfaces every programmatically verified link connecting Empire Index with Leader Index and Landmark Index.',
    'Toggle between Empires ↔ Leaders and Empires ↔ Landmarks to inspect founders, peak rulers, reformers, commanders, scholars, palaces, fortifications, religious sanctuaries, tombs, and engineering marvels. Every link ID is audited directly against sibling repository JSON exports at build time so zero dead references enter production.',
    'All outbound archive links open rich full profiles on the mainindex.fun network, allowing researchers, educators, and enthusiasts to jump directly from imperial macro-history to individual biographies or architectural specifications.',
  ],
};
