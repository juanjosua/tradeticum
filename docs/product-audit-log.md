# Product audit log

Each `/audit-all` run appends a block here. Before proposing upgrades, check this file: don't re-propose anything shipped or anything on a cut list.

## Shipped before the first audit (do not re-propose)
- Every quiz question has a "why" explanation (whys.js).
- "Your path" lesson with 6 gated stages (lessons-a.js).
- Journal modes practice / paper / real, with an edge gate per mode.
- Chart trainer: limit orders, break-even and trailing stops, volume, higher-timeframe chart, good-skip scoring, coin-flip benchmark, AI review.
- Chart trainer (2026-12-08): rule-based coach notes linked to lessons; reset archives the sample; paired coin-flip benchmark with error band; best-3-trades outlier warning; "Where your R comes from" breakdown.

## 2026-12-08 — Full app audit (all areas)

**Bugs found (fix first):**
- Lesson quiz shuffle uses `sort(() => Math.random() - 0.5)`, which is biased, and 157 of 199 correct answers are option B, so a learner can learn "pick B".
- Logging out after a 401 (expired session) still clears local progress that was never synced.
- Journal max drawdown is computed in newest-first order (backwards in time).
- The "30 journal trades" milestone counts practice copies and open trades.

**Top 5 roadmap:**
1. Gate tracker on Home: "You are at gate N", with what's left (stages 4–6 measured from the journal).
2. Journal integrity checks: open trades left open, coin concentration, trades bunched in a few weeks, practice copies relabelled.
3. Final exam that tests transfer: half lesson questions, half freshly generated drill and scenario questions.
4. Weak-spot routing: "Next up" points at the weakest lesson, drill topic or coach issue; wrong drill answers come back.
5. Size it in money: the trainer uses the calculator's account and risk; journal copies carry the real position size.

**Quick wins:** Fisher-Yates quiz shuffle; keep local data on 401 logout; chronological drawdown; journal milestone counts closed paper/real trades only; exam misses feed the review queue; "Use my trainer stats" button on the equity simulator; best quiz score shown in the lesson list; add `sim` to synced keys.

**Cut list:**
- Sync version checks / conflict resolution — heavy for a mostly single-device learner; last-write-wins is acceptable for now.
- Emotion, weekday and checklist-item vs R correlations — mostly noise under 100 trades and invite data-mining.
- Market-regime detection for journal trades — needs extra market data fetches; the date-spread check covers the main risk.
- Tracking seen trainer chart windows — 36 series of 1,000 candles makes repeats rare.
- Daily-challenge streak and more gamification — the Today bar already has a streak.
- Writing 100+ new held-out quiz questions — authoring-heavy; generated questions in the exam do the same job.
- Sample-to-sample trend chart in the trainer — rewards resetting.
- AI quota indicator — backend change for little learner value.
- Rate limits on PUT /progress and register, trusted client-IP header — real, but a security-hardening task, not product work.

**Shipped 2026-12-08 (same day):** all 4 bugs above, and every quick win: unbiased quiz shuffle, local data kept on 401 logout, chronological journal drawdown, milestone counts closed paper/real trades, exam misses feed Mixed review, "Use my trainer stats" on the equity simulator, best quiz score in the lesson list, `sim` synced. Top 5 roadmap: item 1 (gate tracker on Home) shipped the same day; item 2 (journal honesty checks) shipped 2026-12-09; item 3 (exam with generated calculations and decisions) shipped 2026-12-09; item 4 (weak-spot routing) shipped 2026-12-09; item 5 (size it in money) shipped 2026-12-09. Top 5 complete.
