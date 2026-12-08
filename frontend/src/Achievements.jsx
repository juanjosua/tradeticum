import { Link } from "react-router-dom";
import { LESSONS } from "./lessons.js";
import { PageHero } from "./pages.jsx";
import { TERMS } from "./glossary-terms.js";
import { read, lessonDone, PASS, DAILY_GOAL, edgeStats, PROOF, liveClosed } from "./util.js";

// Badges derived from progress that already exists — nothing new is stored.
function longestStreak(act) {
  const days = Object.keys(act).filter(k => act[k] > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const k of days) {
    const d = new Date(k + "T00:00");
    run = prev && (d - prev) / 864e5 === 1 ? run + 1 : 1;
    best = Math.max(best, run); prev = d;
  }
  return best;
}

export function achievements() {
  const quiz = read("quiz", {}), drill = read("drill", { n: 0, ok: 0 }), cx = read("chartex", { n: 0, ok: 0 }), trades = read("trades", []).filter(x => !x.arch);
  const journal = read("journal", []), exam = read("exam", null), cards = read("cards", {}), notes = read("notes", {}), act = read("activity", {}), reviews = read("reviews", {});
  const passed = LESSONS.filter(l => lessonDone(quiz, l.id)).length;
  const learned = Object.values(cards).filter(c => c.box >= 3).length, ls = longestStreak(act), goals = Object.values(act).filter(n => n >= DAILY_GOAL).length;
  const noted = Object.values(notes).filter(t => t.trim().length > 20).length;
  return [
    ["Learning", [
      ["First step", "Pass your first lesson quiz", passed >= 1],
      ["Halfway", `Pass ${Math.ceil(LESSONS.length / 2)} lessons`, passed >= LESSONS.length / 2],
      ["Graduate", "Pass every lesson", passed === LESSONS.length],
      ["Certified", `Pass the final exam (${PASS * 100}%+)`, exam?.best >= PASS],
      ["Top of the class", "Score 95%+ on the final exam", exam?.best >= 0.95],
      ["Note taker", "Write notes in 10 lessons", noted >= 10],
    ]],
    ["Practice", [
      ["Numbers person", "100 risk drills answered", drill.n >= 100],
      ["Sharp pencil", "90%+ accuracy over 50+ drills", drill.n >= 50 && drill.ok / drill.n >= 0.9],
      ["Chart reader", "100 chart exercises", cx.n >= 100],
      ["Trained eye", "80%+ accuracy over 200+ chart exercises", cx.n >= 200 && cx.ok / cx.n >= 0.8],
      ["Vocabulary", `Learn 20 flashcards (box 3+)`, learned >= 20],
      ["Fluent", `Learn all ${TERMS.length} flashcards`, learned >= TERMS.length],
    ]],
    ["Proof", [
      ["First trade", "Place a practice trade in the chart trainer", trades.length >= 1],
      ["Sample size", "100 practice trades", trades.length >= 100],
      ["Edge?", `Practice edge proven: ${PROOF}`, !!edgeStats(trades.map(t => t.r))?.proven],
      ["Record keeper", "30 closed paper or real trades in your journal", liveClosed(journal) >= 30],
      ["Honest review", "Write 4 weekly reviews", Object.values(reviews).filter(t => t.trim()).length >= 4],
    ]],
    ["Habit", [
      ["Warming up", "Hit the daily goal once", goals >= 1],
      ["Three in a row", "3-day streak", ls >= 3],
      ["A full week", "7-day streak", ls >= 7],
      ["Routine", "30-day streak", ls >= 30],
      ["Committed", "Hit the daily goal on 50 days", goals >= 50],
    ]],
  ];
}

export default function Achievements() {
  const groups = achievements(), all = groups.flatMap(g => g[1]), got = all.filter(a => a[2]).length;
  return <>
    <PageHero kicker="Your progress" title="Achievements" img="/brand/unit-6.svg">
      <p className="muted">{got} of {all.length} earned. They follow the real path: learn, practise, prove it, keep the habit.</p>
    </PageHero>
    {groups.map(([name, list]) => <section key={name}>
      <h2>{name}</h2>
      <div className="badges">{list.map(([title, desc, ok]) =>
        <div key={title} className={"card badge" + (ok ? " got" : "")}><span aria-hidden="true">{ok ? "★" : "☆"}</span><div><b>{title}</b><small className="muted">{desc}</small></div>{ok && <span className="sr">earned</span>}</div>)}</div>
    </section>)}
    <p className="muted"><Link to="/">← Back to your dashboard</Link></p>
  </>;
}
