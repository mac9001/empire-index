import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://empireindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'empires.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtYear(year) {
  return year < 0 ? `${Math.abs(year).toLocaleString('en-US')} BCE` : `${year.toLocaleString('en-US')} CE`;
}

function fmtArea(mKm2) {
  const mMi2 = mKm2 * 0.386102;
  return `${mKm2.toLocaleString('en-US', { maximumFractionDigits: 2 })}M km² (${mMi2.toLocaleString('en-US', { maximumFractionDigits: 2 })}M mi²)`;
}

function fmtPop(m) {
  return m < 1 ? `${Math.round(m * 1000)}k` : `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const LIST_ROUTES = [
  ['largest-territory', 'Largest Empires by Peak Territory — Top 10'],
  ['longest-lived', 'Longest-Lived Empires & Dynasties — Top 10'],
  ['highest-population', 'Highest Peak Population — Top 10 Empires'],
  ['ancient-powers', 'Ancient & Bronze/Iron Age Powers — Top 10'],
  ['maritime-colonial', 'Great Maritime & Colonial Empires — Top 10'],
  ['steppe-khanates', 'Steppe & Nomadic Khanates — Top 10'],
  ['americas-and-africa', 'Empires of the Americas & Africa — Top 10'],
  ['most-cross-linked', 'Most Cross-Linked Empires — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Empire Index — Atlas of 100 Major World Empires (2350 BCE–1991 CE)',
    description: `Explore ${data.counts.empires} major world empires spanning 4,500+ years with a timeline scrubber, Natural Earth capital map, true-scale area comparer, and ${data.counts.totalCrossLinks} verified cross-index links.`,
  },
  {
    path: '/empires/',
    title: 'All 100 World Empires — Empire Index Directory',
    description: `Filter and sort ${data.counts.empires} historical empires by region, era, governance model, collapse cause, peak area, longevity, population, and verified cross-links.`,
  },
  {
    path: '/connections/',
    title: 'Cross-Index Connections — Empires, Leaders & Landmarks | Empire Index',
    description: `Search ${data.counts.empireLeaders} verified Leader Index links and ${data.counts.empireLandmarks} verified Landmark Index monument links connected to world empires.`,
  },
  {
    path: '/compare/',
    title: 'Compare World Empires — Side-by-Side Analyzer | Empire Index',
    description: 'Compare any two of 100 world empires across peak area, duration, peak population, chronological overlap, governance type, and cross-index links.',
  },
  {
    path: '/lists/',
    title: 'Top 10 World Empire Lists — Empire Index',
    description: 'Eight curated Top 10 rankings covering largest territory, longest duration, highest population, ancient powers, maritime empires, steppe khanates, Americas & Africa, and cross-links.',
  },
  {
    path: '/about/',
    title: 'About Empire Index — Methodology & Open Data',
    description: 'How Empire Index compiles its normalized SQLite atlas of 100 world empires and programmatically verifies cross-links with Leader Index and Landmark Index.',
  },
  {
    path: '/contact/',
    title: 'Contact Empire Index — Corrections & Submissions',
    description: 'Submit historical corrections, territorial estimate sources, or cross-link suggestions for Empire Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Empire Index',
    description: 'Privacy Policy for Empire Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Empire Index',
    description: 'Terms of Use for Empire Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Empire Index`,
    description: `Explore the ${title} ranking derived from Empire Index’s verified database of ${data.counts.empires} major world empires.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Empires — Empire Index`,
    description: r.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Empires — Empire Index`,
    description: e.description,
  });
}

for (const g of data.governanceTypes) {
  routes.push({
    path: `/governance-types/${g.id}/`,
    title: `${g.name} — Governance Type | Empire Index`,
    description: g.description,
  });
}

for (const c of data.collapseCauses) {
  routes.push({
    path: `/collapse-causes/${c.id}/`,
    title: `${c.name} — Collapse Cause | Empire Index`,
    description: c.description,
  });
}

for (const e of data.empires) {
  const leaderNames = e.leaders.slice(0, 4).map((l) => l.leader_name).join(', ');
  const landmarkNames = e.landmarks.slice(0, 4).map((m) => m.landmark_name).join(', ');

  const faqEntities = [
    {
      '@type': 'Question',
      name: `When did the ${e.name} exist and when was its peak?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `The ${e.name} spanned ${fmtYear(e.start_year)} to ${fmtYear(e.end_year)} (${e.duration_years} years, #${e.duration_rank} in longevity), peaking around ${fmtYear(e.peak_year)} during the ${e.era_name} era.`,
      },
    },
    {
      '@type': 'Question',
      name: `How large was the ${e.name} at its greatest extent?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `At its peak, the ${e.name} covered roughly ${fmtArea(e.peak_area_m_km2)}, about ${e.world_land_pct.toFixed(2)}% of Earth’s land mass (#${e.area_rank} of ${data.counts.empires}).`,
      },
    },
    {
      '@type': 'Question',
      name: `What was the population and capital of the ${e.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Estimated peak population reached roughly ${fmtPop(e.peak_pop_millions)} (#${e.pop_rank}). Primary mapped capital: ${e.capital_name} (${e.region_name}).`,
      },
    },
    {
      '@type': 'Question',
      name: `How was the ${e.name} governed and what ideology shaped it?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Classified as a ${e.governance_type_name} influenced by ${e.religion_or_ideology}. ${e.governance_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `Why did the ${e.name} collapse or transform?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Primary end-state classification: ${e.collapse_cause_name} around ${fmtYear(e.end_year)}.`,
      },
    },
    {
      '@type': 'Question',
      name: `Which leaders and monuments connect to the ${e.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text:
          e.total_links > 0
            ? `Linked to ${e.leader_count} Leader Index profiles${leaderNames ? ` (${leaderNames})` : ''} and ${e.landmark_count} Landmark Index monuments${landmarkNames ? ` (${landmarkNames})` : ''}.`
            : `Cross-index curation for the ${e.name} is ongoing within the mainindex.fun network.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Empire Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: e.region_name, item: `${SITE_URL}/regions/${e.region_id}/` },
    { '@type': 'ListItem', position: 3, name: e.name, item: `${SITE_URL}/empires/${e.id}/` },
  ];

  routes.push({
    path: `/empires/${e.id}/`,
    title: `${e.name} (${fmtYear(e.start_year)}–${fmtYear(e.end_year)}) — Territory, Map & Legacy | Empire Index`,
    description: `${e.name}: ${fmtArea(e.peak_area_m_km2)} peak area (#${e.area_rank}), ${e.duration_years} yrs, capital ${e.capital_name}. ${e.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: `${e.name} — Territory, Chronology, Governance & Legacy`,
            description: e.summary,
            url: `${SITE_URL}/empires/${e.id}/`,
            mainEntityOfPage: `${SITE_URL}/empires/${e.id}/`,
            about: {
              '@type': 'Thing',
              name: e.name,
              sameAs: e.wikipedia_slug ? `https://en.wikipedia.org/wiki/${e.wikipedia_slug}` : undefined,
            },
            publisher: {
              '@type': 'Organization',
              name: 'Empire Index',
              url: `${SITE_URL}/`,
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(
  path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  'utf8'
);
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
