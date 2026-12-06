import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHero } from "./pages.jsx";
import { TERMS } from "./glossary-terms.js";



export default function Glossary() {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const shown = TERMS.filter(([t, d]) => !s || t.toLowerCase().includes(s) || d.toLowerCase().includes(s));
  return <>
    <PageHero kicker="Reference" title="Glossary" img="/brand/page-learn.svg">The words traders use, in one line each, with the lesson that explains them.</PageHero>
    <input type="search" placeholder={`Search ${TERMS.length} terms…`} value={q} onChange={e => setQ(e.target.value)} aria-label="Search the glossary" style={{ marginBottom: "1rem" }} />
    <dl className="glossary card">
      {shown.map(([t, d, id]) => <div key={t}><dt>{t}</dt><dd>{d} {id && <Link to={`/lesson/${id}`}>Lesson →</Link>}</dd></div>)}
      {!shown.length && <p className="muted">No term matches “{q}”.</p>}
    </dl>
  </>;
}
