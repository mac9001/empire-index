import { Link, useSearchParams } from 'react-router-dom';
import { EmpireComparer } from '../components/EmpireComparer';
import { dataset, empiresMap } from '../data/db';
import { COMPARE_EDITORIAL } from '../data/prose';

export function ComparePage() {
  const [params] = useSearchParams();
  const aParam = params.get('a');
  const bParam = params.get('b');
  const initialA = aParam && empiresMap.has(aParam) ? aParam : 'roman-empire';
  const initialB = bParam && empiresMap.has(bParam) ? bParam : 'mongol-empire';

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Compare</span>
      </nav>

      <header className="page-hero">
        <span className="pill pill-violet">Head-to-Head Analysis</span>
        <h1>Empire Comparer</h1>
        <p className="muted page-lead">
          Place any two of our {dataset.counts.empires} world empires side by side across peak
          territory, longevity, population, chronological overlap, governance model, and verified
          cross-index connectivity.
        </p>
      </header>

      <EmpireComparer empires={dataset.empires} initialA={initialA} initialB={initialB} />

      <section className="editorial-card">
        <h2>Methodology Notes for Comparing Empires</h2>
        {COMPARE_EDITORIAL.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </div>
  );
}
