import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'contact@mainindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">About</span>
      </nav>
      <header className="page-hero">
        <span className="pill pill-gold">Methodology &amp; Open Data</span>
        <h1>About Empire Index</h1>
        <p className="muted page-lead">
          Empire Index is an open-data comparative reference mapping {dataset.counts.empires} major
          world empires across 4,500+ years, built as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> knowledge network.
        </p>
      </header>
      <section className="legal-card">
        <h2>Normalized Database Architecture</h2>
        <p>
          Every profile, map pin, comparison bar, and ranking list in Empire Index is compiled from
          structured CSV seed files into a relational SQLite database enforcing foreign-key and range
          constraints. Four lookup tables organize the atlas with zero unused categories: 7 global
          regions, 5 chronological eras, 6 governance models, and 6 primary collapse or transition
          causes.
        </p>
        <h2>Territorial &amp; Demographic Estimates</h2>
        <p>
          Historical empires rarely maintained surveyed borders or modern censuses. Peak area figures
          in millions of square kilometers (and square miles) synthesize widely cited historical
          atlas consensus and are divided by Earth’s approximate land area (148.94 million km²) to
          provide consistent percentage benchmarks. Population counts represent best-available
          scholarly estimates for each empire’s peak period and should be interpreted as comparative
          orders of magnitude rather than exact census returns.
        </p>
        <h2>Programmatically Verified Cross-Links</h2>
        <p>
          Unlike static encyclopedias, Empire Index validates every cross-index link during build
          time. Our SQLite pipeline reads the canonical JSON exports from sibling projects{' '}
          <strong>Leader Index</strong> ({dataset.counts.empireLeaders} links verified) and{' '}
          <strong>Landmark Index</strong> ({dataset.counts.empireLandmarks} links verified), ensuring
          every outgoing biography or monument link resolves to a real entry without dead URLs.
        </p>
        <h2>Future Media &amp; Accessibility Standards</h2>
        <p>
          Empire Index is designed for fast, zero-broken-asset static delivery. Prior to R2 media
          provisioning, pages use crisp inline SVG cartography, typographic archival cards, and
          true-scale data visualizations with zero placeholder or broken images. All data tables
          adapt to stacked container cards on narrow screens, and FAQ accordions use native HTML
          disclosure elements that respect reduced-motion preferences.
        </p>
        <h2>Sources &amp; Further Reading</h2>
        <ul>
          <li>Peer-reviewed historical atlases and Cambridge/Oxford world history surveys.</li>
          <li>Taagepera’s longitudinal estimates of historical empire territorial areas.</li>
          <li>Maddison Project historical population benchmarks and regional monographs.</li>
          <li>Natural Earth 1:110m vector coastlines powering the interactive <code>d3-geo</code> atlas.</li>
          <li>Wikipedia article references linked directly on every individual empire dossier.</li>
        </ul>
      </section>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Contact</span>
      </nav>
      <header className="page-hero">
        <span className="pill pill-violet">Editorial Corrections &amp; Submissions</span>
        <h1>Contact Empire Index</h1>
        <p className="muted page-lead">
          Spot a chronology discrepancy, updated territorial estimate, or missing cross-link to
          Leader Index or Landmark Index? We welcome scholarly feedback, dataset corrections, and
          archival suggestions from historians, educators, students, and readers worldwide.
        </p>
      </header>
      <section className="legal-card">
        <h2>Direct Editorial Email</h2>
        <p>
          Send historical corrections, empire nominations, citation references, media inquiries, or
          partnership questions directly to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Please include a clear subject
          line such as “Data Correction: Roman Empire” or “Cross-Link Suggestion” so messages can
          be triaged quickly.
        </p>
        <h2>Helpful Details for Data Corrections</h2>
        <p>
          Because Empire Index compiles every chart, capital pin, ranking list, and comparison table
          directly from normalized CSV seed tables into SQLite, verifiable citations speed up review
          significantly. When proposing a factual edit, please include the exact empire page URL,
          the specific field (for example, founding or end year, peak year, peak territorial area,
          population benchmark, capital coordinates, governance model, or collapse cause), and at
          least one authoritative academic or reference source supporting the revised figure.
        </p>
        <h2>Cross-Index &amp; Network Feedback</h2>
        <p>
          Empire Index shares data validation conventions with sibling reference sites across the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network, including Leader Index,
          Landmark Index, Castle Index, and Bridge Index. If you notice a renamed slug, a missing
          historical ruler or monument link, or a factual note that could be sharpened between two
          sites, please mention both repository or site names in your message so our automated build
          checks can keep all cross-references synchronized without introducing dead links.
        </p>
        <h2>Educators &amp; Open-Data Reuse</h2>
        <p>
          Teachers, museum researchers, and developers interested in citing or referencing the
          Empire Index taxonomy, timeline dataset, or Natural Earth visual maps are welcome to get
          in touch. When sharing feedback on classroom usability, accessibility, or screen-reader
          navigation across tables and timeline controls, include your browser and device details.
        </p>
        <h2>Response Expectations</h2>
        <p>
          Because Empire Index is maintained as a static open-data reference published in curated
          editorial batches, verified updates are typically folded into the next scheduled database
          rebuild alongside automated foreign-key validation, cross-link verification, TypeScript
          checks, and full static prerendering.
        </p>
      </section>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Privacy Policy</span>
      </nav>
      <header className="page-hero">
        <span className="pill pill-subtle">Legal</span>
        <h1>Privacy Policy</h1>
        <p className="muted page-lead">
          Effective December 2026 &middot; Empire Index on the mainindex.fun network. This notice
          explains how our static reference site handles browsing data, optional analytics,
          advertising services, and outbound external links.
        </p>
      </header>
      <section className="legal-card">
        <h2>Information Collection</h2>
        <p>
          Empire Index is engineered and delivered primarily as static HTML, CSS, JavaScript, and
          embedded JSON reference files hosted on Cloudflare Workers static assets. We do not
          require user registration, account creation, logins, passwords, mailing-list signups, or
          payment details to browse the global atlas, filter all 100 empires, compare two states
          side by side, scrub the 4,500-year coexistence timeline, or search verified cross-index
          connections.
        </p>
        <h2>Analytics &amp; Advertising</h2>
        <p>
          Optional aggregate traffic analytics (such as Google Analytics or Google Tag Manager) and
          display advertising (such as Google AdSense) may be configured at build time through
          deployment environment variables. When those integrations are enabled, third-party
          providers may set cookies, read standard HTTP request metadata, or use browser-level
          telemetry to understand overall readership trends, measure page load performance, detect
          invalid traffic, and serve contextual or personalized advertisements according to their
          respective privacy policies and consent frameworks.
        </p>
        <h2>Server &amp; Hosting Logs</h2>
        <p>
          Like any website served over the public internet, our hosting infrastructure processes
          basic technical information—such as requested URL paths, browser user-agent strings,
          referring addresses, and approximate network region derived from IP addresses—solely to
          deliver static assets reliably, protect against abuse, and diagnose outages.
        </p>
        <h2>External Links</h2>
        <p>
          Empire Index links outward to sibling reference sites across the mainindex.fun network
          (including Leader Index and Landmark Index), as well as OpenStreetMap and Wikipedia for
          further geographic and encyclopedic reading. Following an external link takes you to an
          independent destination governed by its own privacy notice and terms.
        </p>
        <h2>Your Choices &amp; Contact</h2>
        <p>
          You can restrict cookies, tracking scripts, or third-party advertising at any time using
          your browser’s built-in privacy controls or content blockers. Because every empire
          dossier, taxonomy page, and ranking list is statically prerendered, core historical
          content remains readable even with JavaScript disabled. For privacy inquiries, email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <h2>Policy Updates</h2>
        <p>
          We may revise this Privacy Policy periodically to reflect new static features, analytics
          configurations, or regulatory compliance requirements. Updated versions take effect once
          published to this URL with a refreshed effective date.
        </p>
      </section>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Terms of Use</span>
      </nav>
      <header className="page-hero">
        <span className="pill pill-subtle">Legal</span>
        <h1>Terms of Use</h1>
        <p className="muted page-lead">
          Effective December 2026 &middot; Empire Index on the mainindex.fun network. Please review
          these terms governing educational access, open-data attribution, acceptable use, and
          external references across this static historical atlas.
        </p>
      </header>
      <section className="legal-card">
        <h2>Educational &amp; Informational Purpose</h2>
        <p>
          Empire Index compiles historical summaries, estimated geographic territories, population
          benchmarks, governance classifications, collapse categories, and verified cross-index
          references strictly for educational, research, classroom, and general informational use.
          Although we audit our normalized SQLite seed tables carefully against established
          historical atlases and academic surveys, scholarship on ancient borders, dynastic dates,
          and pre-modern demographics evolves continuously and involves reasonable estimation
          ranges rather than exact modern census figures.
        </p>
        <h2>No Warranty &amp; Limitation of Liability</h2>
        <p>
          This website, its interactive visualizations, and its prerendered content are provided on
          an “as is” and “as available” basis without express or implied warranties of any kind,
          including accuracy, completeness, uninterrupted availability, or fitness for a specific
          academic, legal, or commercial purpose. Neither the maintainers nor contributors shall be
          liable for any loss or dispute arising from reliance on historical summaries, maps, or
          third-party links presented here.
        </p>
        <h2>Attribution &amp; Reuse</h2>
        <p>
          Original source code for the Empire Index web application is licensed under the MIT
          License as stated in the project repository. Editorial compilations, comparison datasets,
          and visualizations may be quoted or cited for research, journalism, and education with
          clear attribution and a link back to Empire Index on the mainindex.fun network. External
          sources—including Wikipedia reference articles, OpenStreetMap tiles/links, and Natural
          Earth 1:110m vector coastlines—remain governed by their respective upstream licenses.
        </p>
        <h2>Acceptable Use</h2>
        <p>
          You agree to use Empire Index lawfully and respectfully. You must not attempt to impair
          hosting availability, bypass security headers or access limits, conduct abusive automated
          scraping that degrades performance for other readers, or present Empire Index capital
          markers and historical estimates as official modern sovereign boundary determinations.
        </p>
        <h2>Changes &amp; Contact</h2>
        <p>
          These Terms of Use may be updated occasionally as new datasets, visualizations, or
          network features launch. Continued access following publication of revised terms
          constitutes acceptance. Questions regarding these Terms of Use may be sent to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="container not-found">
      <span className="pill pill-violet">404 &middot; Route Not Found</span>
      <h1>Lost in the Imperial Archives</h1>
      <p className="muted">
        The empire profile, taxonomy page, or list you requested could not be found in this atlas.
        Return to the main atlas or browse all {dataset.counts.empires} indexed empires.
      </p>
      <div className="hero-actions">
        <Link to="/" className="btn btn-primary">
          Return to Atlas
        </Link>
        <Link to="/empires/" className="btn btn-secondary">
          Browse All Empires
        </Link>
      </div>
    </div>
  );
}
