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

## 2026-12-09 — Second full audit (all areas)

**Top 5 roadmap:**
1. Tamper-evident journal: keep each trade's original stop and first exit, count deleted closed trades, and add honesty warnings for stops moved after entry and deleted losers.
2. Verifiable risk and the scaling stage: store account size per journal trade (default from the calculator) so risk % is known; the real gate checks 0.25% risk; stage 6 tracks the current risk step, trades at that step and drawdown from the real-money peak.
3. Mastery memory: keep first-try quiz scores and a per-question miss count that survives a correct retry; feed scenario misses and "didn't know" flashcards into weak spots by lesson.
4. Regime and timeframe variety in the trainer: label each trade's chart regime (trend or range, high or low volatility) at entry, add timeframe, coin and regime rows to the breakdown, and a coach note when the edge comes from one regime only.
5. Offline and sync safety: precache the built app and candle data with a versioned cache; show when a progress push failed (offline, too large, rate-limited); keep archived trainer samples compact.

**Quick wins:** max drawdown and spread shown next to the edge gate; calculator fees match the trainer (0.05% taker per side); Gym and Daily skill accuracy feed weak spots, and Gym skills link to lessons; journal top stats and weekly review exclude practice copies; planned R saved on journal trades with an "exit vs plan" line; the "New here?" guide stays until dismissed or the first lesson is passed; correct the MAX_PROGRESS comment (about 3–5k trades, not 10k).

**Cut list:**
- Multiple positions, partial exits and scaling in for the trainer — a big simulator change; beginners should prove one position first.
- Funding cost in the trainer — the path keeps learners on spot until stage 5.
- Emotion vs R (raised again) — stays cut: noise under 100 trades.
- Keeping drill retries across visits — small value; retries within a session do the job.
- Per-line lesson links on the cheat sheet — low value; the lessons already link the formulas.
- Saving the exam's misses-by-unit history — the weak-spots card covers it.
- A reason field on trainer skips — free text nobody analyses.
- Async AI calls and a slimmer `current_user` query — premature at current traffic; revisit if the server slows.
- Retrying a lesson quiz with different questions — needs new questions (already cut); mastery memory covers the retry loophole.

**Shipped 2026-12-09 (second audit quick wins):** drawdown and typical-trade spread next to every edge result; chart gym and daily challenge accuracy feed weak spots (links to /gym?skill= and the lesson), and the gym skill table links each skill to its lesson; journal headline stats and weekly review count paper and real trades only; "exit vs plan" line in the journal (share of planned reward kept on winners with a target); "New here?" guide stays until the first lesson is passed or it is dismissed; MAX_PROGRESS comment corrected. Calculator fees needed no change: it already uses 0.05% per side, the same as the trainer. Top 5: items 1 (tamper-evident journal), 2 (checkable risk + scaling stage) 3 (mastery memory), 4 (regime variety in the trainer) and 5 (offline and sync safety) shipped 2026-12-09. Second-audit roadmap complete.

## 2026-12-10 — Mobile UI/UX audit (phones 360–414px, touch)

Measured at 375×812 in the browser: the sticky header is 91px; the nav row cuts off at "Re…" with no hint it scrolls; only /journal overflows the page sideways (the stats table, 706px wide, has no scroll wrapper); no input is under 16px, so iOS won't zoom on focus. The trainer chart keeps lightweight-charts' default touch pan and zoom (Chart.jsx createChart), unlike the exercise and higher-timeframe charts.

**Top 5 roadmap:**
1. Touch-safe chart trainer: turn off touch pan and zoom on the trainer chart, shorter charts on phones, show the tapped price with nudge/undo before it commits, "tap" wording on touch, scroll back to the chart after placing a trade. Accidental stops corrupt the stop-size and R data every analysis relies on.
2. Phone navigation: a bottom tab bar under 720px (with safe-area padding) and a slimmer, non-sticky top header, so every section, including the cheat sheet, is one tap away.
3. Journal on the phone: "+ Log a trade" at the top, a quick "close" (exit price only) on open rows that still runs the tamper-evident stamp, Edit scrolls to the form, delete moves into the form, the checklist collapses.
4. Exam and lesson flow on phones: a sticky "answered N / 40" bar with "jump to first unanswered", a "Jump to quiz" link at the top of lessons, page header images hidden under 720px.
5. Installable app: maskable icon, manifest id/scope/description, iOS web-app meta tags, viewport-fit=cover with safe-area insets, and an "Install" button on Home (beforeinstallprompt).

**Quick wins:** every .jtable and lesson table scrolls sideways inside its card; nav links get 44px tap height and an edge fade; username field gets autoCapitalize="none"; glossary tooltip clamped inside the screen; cheat-sheet columns min(320px, 100%); stats tiles two per row on phones; faded "later" gates and locked badges at higher contrast (opacity .55 → .75).

**Cut list:**
- Native or React Native app — the PWA (offline cache shipped, install in item 4) covers it.
- Push-notification reminders — needs a push service and VAPID keys on the server; against the minimal-backend constraint.
- Swipe gestures for flashcards and quizzes — conflict with page scrolling; buttons already work.
- Landscape-specific layouts — rare on a learning site; charts auto-size.
- Haptic feedback — no learning value.
- Tap-to-show heatmap day counts — low value; the Today card already shows today's count.

**Shipped 2026-12-10 (mobile quick wins):** tables (.jtable, lesson tables) scroll sideways inside their card on phones, so /journal no longer overflows the page; nav links 45px tall with an edge fade, and the phone header got slimmer (91px → 86px); stats two per row on phones; glossary pop-ups pinned to the bottom of the screen on phones; cheat-sheet columns min(320px, 100%); faded gates and locked badges at opacity .75; username field without auto-capitalise or autocorrect. Top 5: items 1 (touch-safe chart trainer), 2 (phone navigation), 3 (journal on the phone), 4 (exam and lesson flow) and 5 (installable app) shipped 2026-12-10. Mobile roadmap complete.

## 2026-12-10 — Mobile UI/UX audit, second pass (after the first mobile roadmap)

Measured at 375×812: no page overflows sideways any more. Exercise charts are 296px wide with a 236px plot, so a 90-candle exercise gives about 2.6px per candle, and candle answers count on the first tap. Glossary is 11 screens long, Learn 5.5, Daily 4.5. Confirmed: a deploy deletes the old build files (an old chunk name returns 404) and the new service worker deletes the old cache, so an app left open across a deploy goes blank when it lazy-loads a page. The phone glossary pop-up (z-index 4, bottom 1rem) sits under the tab bar (z-index 6, 3.6rem).

**Top 5 roadmap:**
1. Tap-safe chart exercises: in Gym, Daily and lesson exercises on touch, a tapped candle or price is highlighted and only counts after Confirm, with ◀▶ (candle) or ▲▼ (price) to adjust; candle exercises zoom to about 40 candles on phones. Daily scores only the first answer and weak spots feed on these, so stray taps corrupt the data.
2. Answers survive the app closing: the in-progress exam (questions and picks) and lesson quiz are kept in localStorage (device only, not synced), restored on return with "Resume your exam (12 / 40)"; cleared on hand-in. Phones kill backgrounded web apps.
3. Quick trade entry: the journal form shows only the entry-time fields (date, coin, side, mode, entry, stop, size), the rest folds under "More details"; a sticky Save bar shows the live risk % and the first error; trades list as cards on phones (coin, side, R, date, tap to edit) instead of the 10-column table.
4. Home and navigation for a phone: "Today" first on Home, the current gate second; the Learn tab lights up on lesson pages; each tab remembers its scroll position; a "← All lessons" link on lessons; the More sheet is a real dialog (role, focus in and back, page behind doesn't scroll).
5. Thumb-friendly study loop: flashcard Show/Knew/Didn't-know buttons fixed just above the tab bar; a full-width "Next lesson" button once the quiz is passed; Retry and "New set" scroll back to question 1; Tutor replies scroll into view.

**Quick wins:** reload once when a page file fails to load, and check for a new version when the app returns to the foreground (fixes the blank screen after a deploy); glossary pop-up above the tab bar; the trainer scrolls to the result when a trade finishes; Drills keep the keyboard open (enterKeyHint "go", focus stays in the answer box, no autofocus on first load); journal number fields get enterKeyHint "next" and Coin autoCapitalize "characters"; lesson text gets inner padding; the simulator chart gets a taller shape on phones; Gym's two "next" buttons merge into one.

**Cut list:**
- Hide the tab bar while the keyboard is open — browser-dependent (Android vs iOS behave differently) and risky; revisit only if real users report it.
- Manifest shortcuts (long-press menu) — low value for a learning site.
- Collapsing earned vs unearned achievements — long but harmless.
- Remembering the scroll position inside a lesson — the "Last opened" lesson link is enough.
- Sticky glossary search with a match count — the filter already narrows the list.
- Pinch-zoom on exercise charts — conflicts with tapping; zooming the data (item 1) does the job.
- Landscape notch padding — landscape layouts were already cut.

**Shipped 2026-12-10 (second mobile quick wins):** a page file that fails to load after a deploy reloads the app once (no more blank screen), and the installed app looks for a new version when it comes back to the foreground; glossary pop-up above the tab bar; the trainer scrolls to the result when a trade finishes; Drills keep the phone keyboard open between questions (Enter checks, Enter again moves on, including after a wrong answer) and don't raise it on arrival; journal fields: Enter moves to the next field on a phone, Coin in capitals; lesson text padded inside its box; simulator chart drawn narrower on phones so it stays readable; Gym shows one "next" button. Top 5: items 1 (tap-safe chart exercises) and 2 (answers survive the app closing) and 3 (quick trade entry) and 4 (Home and navigation for a phone) and 5 (thumb-friendly study loop) shipped 2026-12-10. Second mobile roadmap complete.

## 2026-12-10 — Mobile UI/UX audit, third pass (after both mobile roadmaps)

Diminishing returns: the big phone problems are fixed. Measured at 375×812: no page scrolls sideways, small tap targets remain only in the glossary's 61 "Lesson →" links and two inline links; every route keeps the same browser title. Confirmed in code: no error boundary anywhere (one render bug blanks the installed app, tab bar included); backup and CSV downloads revoke their object URL right after click() (Account.jsx:48, Journal.jsx:31), a known break on iOS Safari; offline AI calls show the browser's raw "Failed to fetch".

**Top 5 roadmap:**
1. Crash and offline safety net: an error boundary around the pages (keeps the tab bar, offers Reload and Home), a second stale-chunk failure lands there too, and AI features say "You're offline — the AI needs a connection" instead of a raw browser error.
2. Trainer controls next to the chart: the current step's prompt, Back and Place in one row right under the chart (where Confirm already sits); the intro and "Last close / Account" text fold on phones; "Next chart" scrolls back to the chart; the higher-timeframe chart moves below the controls on phones.
3. Journal list that scales: a "Trades" heading, the last 20 with "Show all", filter pills (practice / paper / real); honesty-check fixes ask for confirmation before rewriting exits (they change the tamper-evident record).
4. Review modes in the URL: ?mode=cards|mixed|scenarios|exam, so Home's "flashcards" link opens flashcards and switching tabs keeps the mode; the four mode buttons as a 2×2 grid on phones.
5. Learn "you are here": the Learn list scrolls to and highlights the next lesson to pass, the whole row is the tap target, fully passed units fold.

**Quick wins:** downloads keep their object URL alive long enough for iOS (revoke after a delay); a page title per route (app switcher, history); Home and trainer stat tiles two per row on phones; calculator and simulator inputs two per row on phones; journal checkboxes and emotion slider bigger with accent colour; ✓/✗ marks on right and wrong quiz options (not colour alone); smooth scrolling respects reduced motion; no keyboard pop-up over the chart in the stop-and-size exercise on touch; focus style for textareas and selects; Gym skill links scroll to the exercise; Daily scrolls to the next unanswered chart.

**Cut list:**
- Glossary A–Z jump row — the search filter already narrows the list.
- Auto-growing notes box (field-sizing) — Safari doesn't support it; the resize handle works.
- Show-password toggle — password managers already fill these fields.
- Larger tab bar labels — 11.5px is the platform norm for tab bars.
- Answered counter on the lesson quiz — only 4–6 questions.
- Trade list above Stats on phones — item 3's heading and filter fix the finding; stats stay first.
- Pre-disabling AI buttons while offline — a clear message on failure (item 1) is enough.

**Shipped 2026-12-10 (third mobile quick wins):** backup and CSV downloads keep their object URL for a minute (iOS Safari); each page has its own title ("Gym — Tradeticum", lessons by name); Home and trainer stat tiles two per row on phones; calculator and simulator inputs two per row; journal checkboxes 20px with accent colour and a thumb-sized emotion slider; ✓/✗ marks on right and wrong options; smooth scrolling respects reduced motion; no keyboard pop-up in the stop-and-size exercise on touch; focus outline for textareas, selects and summaries; Gym skill links jump to the exercise; Daily shows "Next chart (N) ↓" after each answer (a button, not an auto-jump, so the explanation can be read). Top 5: items 1 (crash and offline safety net), 2 (trainer controls next to the chart), 3 (journal list that scales), 4 (review modes in the URL) and 5 (Learn "you are here") shipped 2026-12-10. Third mobile roadmap complete.

## 2026-12-15 — Mobile UI/UX audit, fourth pass (after three mobile roadmaps)

The layout work is done: measured at 360×740, no page scrolls sideways on any route. Small tap targets remain: the base button is about 36px tall on phones, and 42 Gym links and 58 glossary "Lesson →" links are about 20px tall. This pass found integrity and data-loss bugs that matter more than layout. Confirmed in code:
- An offline cold start counts the user as logged out, so changes never set `tt_dirty`, and the next online load overwrites them with the server copy (main.jsx:117, util.js:60).
- The merge keeps the server's version of a trade edited on this device, and a trade deleted offline comes back (util.js:53).
- The trainer saves a trade only after the reveal animation, so leaving during the reveal drops a losing trade from the stats (Chart.jsx:141).
- In 138 of 199 lesson quiz questions the longest option is the right one (chance would be about 50).
- Scenario and flashcard misses are counted in "N missed questions" but never come back in Mixed review (Review.jsx:30).

**Top 5 roadmap:**
1. Offline progress you can't lose: mark changes as unsynced even while logged out or offline; a trade edited on this device keeps that version in the merge, and a deleted trade stays deleted; returning to the foreground pulls and merges before pushing; "Last synced …" shown on Account and in the sync note; ask the browser to keep storage (navigator.storage.persist).
2. Trainer trades you can't dodge: record the trade the moment it's placed (the result is already computed), not after the reveal; keep the in-progress setup when switching tabs; Reset asks first once a stop is set.
3. Fair quiz answers: rewrite options so the right answer isn't the longest, plus a test that fails if more than about a third of the longest options are correct.
4. Review that remembers: scenario and flashcard misses really come back (or the count only counts what can come back); the exam result and its explanations survive opening a lesson and pressing Back; exam decision and calculation misses feed weak spots; undo on the last flashcard grade.
5. Journal that keeps your work: a half-filled trade is kept as a device-only draft (like the exam draft); "Saved" / "Closed BTC +1.2R" confirmation; risk and R:R warnings in words, not red alone; the stats table becomes rows that fit a phone; per-setup results show their sample size and a ± band.

**Quick wins:** buttons at least 44px tall on phones; glossary "Lesson →" and Gym skill links padded to a thumb-sized target; enterKeyHint on calculator, simulator, exercise size and tutor ("send") inputs; the lesson calculation exercise keeps the keyboard open (readOnly instead of disabled, like Drills); trainer R:R in words, not colour alone; aria-live on trainer, exercise and drill results; "In your journal ✓" links to the journal; Mixed review's question count says what it really serves; a close button in the More sheet; bigger "Retry now" and gate rows; glossary tooltip text readable by screen readers; the simulator's "Use my trainer stats" also uses the calculator's risk %.

**Cut list:**
- Keeping tutor chats — answers are cheap to ask again, and storing them costs sync space.
- Counting nudges before Confirm — little insight for the effort.
- Browsing deleted trades — the honesty checks already summarise them.
- Heatmap labels and a today marker — decorative; the Today card shows today's count.
- Achievement progress counts — nice, not a phone problem.
- Weekly review for last week on a Monday — rare; revisit if users ask.
- Recording skipped Gym exercises — skipping a hard exercise isn't the edge-faking risk that dodging trainer losses is (item 2).
- Fixing cheat-sheet print in the installed iOS app — not confirmed; Share → Print works.

**Shipped 2026-12-15 (fourth pass, item 1 — offline progress you can't lose):** the last logged-in user is remembered, so an app opened offline still counts as logged in; every change is marked unsynced even offline or logged out; pushes wait until this device has pulled and merged the server copy; the merge keeps this device's version of an edited trade, a trade deleted here stays deleted and a trade restored here leaves "deleted"; coming back online, or to an app left open for over a minute, pulls and merges before pushing (and only re-renders the page if something changed); "Last synced …" on the account page and in the sync note; logging in asks the browser to keep the site's storage. Item 2 (trainer trades you can't dodge) shipped 2026-12-15: a trade and a skip are recorded the moment they're placed (kept out of the stats until the candles have played), the chart and setup in progress survive switching tabs, and Reset asks first once a stop is set. Item 3 (fair quiz answers) shipped 2026-12-15: answer options rewritten in 100 lesson questions and 11 scenarios, so the right answer is the longest option 25% of the time in lesson quizzes (was 75%) and 20% in scenarios (was 75%); tests/test_answer_length.mjs keeps it between 10% and 33%. Still open: the right answer is the shortest only 10% of the time, so "never pick the shortest" remains a weaker tell. Item 4 (review that remembers) shipped 2026-12-15: missed scenarios come back in Mixed review (the missed count only counts what Mixed can bring back; flashcard misses return in Flashcards); a handed-in exam keeps its result and explanations on this device until a new exam starts, so "Lesson →" and Back return to it; exam decision misses join the missed list and calculation answers count toward their drill topic; the last flashcard grade can be undone. Item 5 (journal that keeps your work) shipped 2026-12-15: a half-filled or edited trade is kept as a device-only draft and reopens after switching tabs or closing the app (Cancel with changes asks first); "Saved ETH long (open)" / "Closed ETH long: +1.2R" after Save and Close; the risk and planned-reward warnings say "above the 1% limit" and "under the 2R minimum"; the stats by group become small blocks on phones; each group's expectancy shows ± 2 standard errors and is only green or red once the whole range is above or below zero. Fourth mobile roadmap complete.

**Shipped 2026-12-15 (fourth mobile quick wins):** buttons at least 44px tall on phones (table buttons 40px); glossary "Lesson →" and Gym "Read →" links padded to about 45px; Enter-key hints on calculator, simulator, exercise size ("go") and tutor ("send") fields; the lesson calculation exercise keeps the keyboard open after Check (readOnly, like Drills); trainer R:R says "(under 2R)"; trainer reveal, exercise and drill results announced to screen readers (aria-live); "Open the journal →" link once a trainer trade is logged; Mixed review says how many questions it really serves and that missed ones come first; a Close button in the More sheet (focus returns to More); bigger "Retry now" and gate rows; glossary pop-up meanings in lessons readable by screen readers; "Use my trainer stats" in the simulator also takes the calculator's risk %. Measured at 360×740: smallest button 44px on every checked page, no sideways scroll.

## 2026-12-15 — Tradeticum council: full app baseline (engagement gaps)

**Biggest gaps found:** 18 of 55 lessons have nothing to do inside the lesson beyond checkboxes and the quiz (path, custody, derivdata, options, macro, cycles, onchain, events, psychology, biases, routine, journal, backtest, automation, scams, taxes, edge, career). Unit 8 "You" has no exercises although the trainer stores rich behaviour data. Unit 5 has no chart exercises. The Monte Carlo simulator lives on /calc, not in the stats lesson. Real crypto history barely appears. Scenarios exist for 19 lessons but only show in Review.

**Vote tally (+1 approve / 0 conditional / −1 veto; seats 2A–4C):**

| | 2A | 2B | 2C | 3A | 3B | 3C | 4A | 4B | 4C | Approve | Vetoes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 Lesson hooks + inline widget slots | +1 | +1 | 0 | 0 | +1 | +1 | +1 | 0 | 0 | 5/12* | 0 |
| P2 Crash Replays | 0 | −1 | −1 | 0 | 0 | −1 | 0 | +1 | 0 | 1/12 | 3 (incl. 2B) |
| P3 Unit boss fights | 0 | −1 | 0 | +1 | 0 | −1 | 0 | −1 | 0 | 1/12 | 3 (incl. 2B) |
| P4 "Your biases, measured" mirror | 0 | +1 | −1 | +1 | +1 | +1 | 0 | 0 | +1 | 5/12 | 1 (2C) |
| P5 Luck or skill? | +1 | +1 | +1 | +1 | +1 | +1 | +1 | +1 | 0 | 8/12 | 0 |

(Nine seats voted; the 12-vote scale counts the Expansionist wing's three seats as approvals for their own proposals.) *P1 has no vetoes and every conditional seat named a concrete fix; with those adopted it reaches 12/12 and passes as a conditional winner.

**Winners:** P5 Luck or skill? (passes outright), then P1 lesson hooks + inline widget slots (passes with conditions). Build order: P1 slot mechanism first (P5 mounts through it), then P5.

**Conditions adopted:**
- P1: store the hook answer as `practice["hook:"+id] = [i]`, not a `.hook` property on the practice array (that would be silently dropped on sync); lock the prediction before the lesson text or any scenario outcome shows; at most one hook and one slot per lesson, 2–4 options plus Skip, never blocking the text; slots go after the section they illustrate, never on the first screen; a kind embedded in the body is left out of Practice; the reading-time line says "+ 1 exercise"; one test that every `data-w` id resolves.
- P5: stepped buttons (50 / 100 / 200 / 400 trades) instead of a slider; curves labelled A–D at the line ends, not by colour alone; the edge (+0.15R) and fee assumptions visible on screen; the learner's own curve only from 30 trades and labelled "too short to judge" below 100; ends with "This is why the gate waits for 100 trades →"; one test that the zero-edge trader's mean R is about 0.

**Not passed / vetoed:**
- P2 Crash Replays — vetoed by 2B (opening every replay with "you're long 5×" normalises leverage; crash-only episodes teach "always cut" by hindsight), 2C (cherry-picked crashes; raw price levels give the answer away; LUNA data unreliable), 3C (16–24 h for one feature). 3A also found candles.json's August 2024 data is daily only. Revisit as: 1× spot by default, leverage only as an after-the-decision comparison, a "never entered" option, prices rebased to 100, as many recovered dips as crashes, events.json under 60 KB, starting with two Kraken episodes.
- P3 Unit boss fights — vetoed by 2B (lives + badges + "boss" copy the engagement loops the UK FCA flagged in trading apps), 3C (gamification already cut), 4B (a fourth test layer adds end-of-unit fatigue). Revisit only as an optional "unit checkpoint": no lives, 5 rounds, unlimited retries, resumable, pools of 24+ items per unit.
- P4 Biases mirror — not passed (5/12) with a 2C veto: 20 events is too few to show tilt, and the after-two-losses subset is far smaller; it contradicts the earlier "Emotion vs R" cut. Revisit with a 100-event threshold, rates shown with sample counts and an interval, "collecting data (n/100)" below that, observation-plus-next-step wording, and Home's weak-spot lines merged rather than repeated.

**Evidence (seat 2A):** pretesting effect — Kornell, Hays & Bjork 2009 (https://pubmed.ncbi.nlm.nih.gov/19751074/), Richland, Kornell & Kao 2009, 2023 review in Educational Psychology Review (https://link.springer.com/10.1007/s10648-023-09814-5); short track records can't separate skill from luck — Harvey & Liu, "Backtesting" and "Evaluating trading strategies" (https://people.duke.edu/~charvey/Research/Published_Papers/P120_Backtesting.PDF); gamification effects small and unstable — Sailer & Homner 2020 (https://link.springer.com/article/10.1007/s10648-019-09498-w); trading-app gamification risks — UK FCA "Gaming trading" (https://www.fca.org.uk/publications/research-articles/gaming-trading-how-trading-apps-could-be-engaging-consumers-worse).

**Shipped 2026-12-15 (council winner P1 — lesson hooks + inline exercise slots):** lessons can carry one optional `hook` ("Predict first" question above the text, locked on first pick, answer revealed after the text) and one optional `slot` (a scenario, chart exercise or calculation mounted inside the text after at least one section, never in the intro). Predictions are stored as `practice["hook:<lesson>"]`, so they ride the existing per-key union merge and survive offline edits and sync. An exercise shown in a slot is left out of Practice; the reading-time line says "+ 1 exercise". First batch: scenario slots in psychology, biases, routine and journal; hooks in psychology (a 3-loss streak at 40% win rate is ~22% likely) and journal (20 trades can't prove an edge). New test tests/test_lesson_slots.mjs (first lesson stays plain, shapes, every slot resolves, slot never in the intro); hooks join the answer-length check; test_sync checks hook merges.

**Shipped 2026-12-15 (council winner P5 — Luck or skill?):** a `luck` slot type mounts a game inside the stats, metrics and backtest lessons: four simulated traders (via `simulate()`), one with +0.15R a trade after fees (40% winners at +2R, 0.05R fees) and three at 0R, letters shuffled; 50 / 100 / 200 / 400-trade buttons slice the same traders; curves labelled A–D at the line ends; after a pick, the edge-gate verdict for each trader. The learner's own trainer trades join as a dashed "You" line from 30 trades, marked "too short to judge" below 100, with the edge gate on all their trades from 100. The stats lesson opens with a "Predict first" question (simulation: the best-looking of four after 50 trades is the skilled one about 47% of the time, 84% at 400). New pure module luck.js; new test tests/test_luck.mjs (skilled mean ≈ +0.15R, others ≈ 0R, R recovered exactly from equity curves).

**Shipped 2026-12-16 (hooks + slots across the curriculum):** every lesson except "Your path" now has something to do inside its text. 41 more lessons got a slot (rule: the lesson's scenario first, else its first chart exercise, else its first calculation; always after the first section): 14 scenarios, 23 chart exercises (all of Unit 3), 4 calculations. Moved chart exercises and calculations drop out of Practice automatically. 8 more "Predict first" hooks — options, macro, cycles, onchain, automation, career, scams, edge — built only from each lesson's own text or plain arithmetic, with the right answer never the longest option (longest-is-right share across quizzes + hooks: 24%). The journal hook's options were rebalanced so its answer isn't the longest either. Totals: 11 hooks, 48 slots.

## 2026-12-16 — Tradeticum council: Unit 2 "Risk first" interactive sandbox

**Focus:** replace Unit 2's static worked maths with a reusable sandbox slot where beginners change leverage, risk %, stop distance or win rate and see liquidation and survival consequences before the formulas.

**Proposals:** P1 sandbox slot (`w:"sandbox:<kind>"`, one config-driven component, six kinds); P2 guess first, then controls unlock; P3 "Show the math" with live values replacing static examples; P4 "Use my numbers" presets from calculator, trainer and drills; P5 your setting vs the 1% reference.

**Vote tally (+1 / 0 / −1; Expansionist seats count as +1 for their own proposals):**

| | 2A | 2B | 2C | 3A | 3B | 3C | 4A | 4B | 4C | Approve | Vetoes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 Sandbox slot | +1 | 0 | 0 | +1 | 0 | 0 | 0 | +1 | 0 | 6/12* | 0 |
| P2 Guess first | +1 | +1 | 0 | +1 | −1 | −1 | −1 | −1 | 0 | 6/12 | 4 (3B, 3C, 4A, 4B) |
| P3 Show the math | 0 | +1 | +1 | +1 | +1 | +1 | 0 | −1 | +1 | 9/12 | 1 (4B) |
| P4 Use my numbers | 0 | +1 | −1 | 0 | −1 | −1 | 0 | +1 | 0 | 5/12 | 3 (2C, 3B, 3C) |
| P5 You vs 1% rule | +1 | +1 | 0 | +1 | +1 | 0 | +1 | +1 | 0 | 9/12 | 0 |

*P1 has no vetoes and every conditional seat named a concrete fix; P3 and P5 pass and are features of P1, so P1 passes as their carrier with conditions adopted. No 2B or 3A vetoes on any proposal.

**Winners:** P1 sandbox slot carrying P3 (Show the math) and P5 (1% reference caption). P2 is replaced by plain `hook`s (existing mechanism) on leverage and expectancy.

**Conditions adopted:**
- Scope: leverage kind first, then sizing, then volsizing (no Kelly row; Kelly stays in the text). Survival, expectancy and ruin keep their current slots (they overlap the Simulator) unless data says otherwise.
- Code: kinds live in a plain `sandbox.js` (controls, compute, math, caption) rendered by a lazy `Sandbox.jsx`; liquidation and size maths extracted into util.js and reused by the Calculator so they can't drift. When a sandbox displaces a scenario slot, Practice shows that ScenarioCard so it doesn't vanish from the lesson.
- Leverage sandbox: default 1×; steps 1/3/10/25/50/100 (100× captioned "what exchanges allow, not what you should use"); stop 1/3/5%; headline "Loss if your stop is hit" above the controls; when liquidation comes before the stop the headline says you lose the whole margin plus fees (and on cross margin your account is at risk); liquidation labelled "approx. — real exchanges add fees and tiered maintenance margin"; clamp when MMR ≥ 1/leverage; no red flash, shake or sound; price ruler ≥200px with 13px+ labels kept apart; ruler line named in words ("Liq. = where the exchange force-closes you"). Placed before the "Liquidation" heading.
- At most 2 control groups per kind; result visible without scrolling at 360px; outputs two per row in the existing `.stats` grid with plain-English subtitles.
- P3: one full static worked example stays in each body; "Show the math" adds to it (44px summary row); sandbox defaults match the body's example numbers.
- P5: one muted "1% rule" line under the headline plus a conditional caption (never claims liquidation moved inside the stop when it didn't); fixed-seed simulation and rounded shares if any kind simulates; footnote that losses are modelled as exactly −1R.
- Hooks: leverage and expectancy; state MMR or space options so the MMR assumption can't decide the answer (ChartExercise `liq` ignores MMR: $98.00 vs $98.50 at 50×).
- Tests: every `sandbox:` kind resolves; loss at stop identical at every leverage while the stop is inside liquidation; 50× with a 3% stop liquidates first; new hooks pass the answer-length check.

**Not passed:**
- P2 Guess first — vetoed by 3B (duplicates the Hook mechanism), 3C (hook text costs no code), 4A (a liquidation guess before liquidation is taught is a coin flip), 4B (gating six lessons in a row adds fatigue). Replaced by plain hooks.
- P4 Use my numbers — vetoed by 2C (a win rate from 30 trades has a ±18pp 95% range, so a preset teaches a false precise number), 3B (duplicates the Simulator's "Use my trainer stats"), 3C (most branches for least value). Cut.

**Findings to fix separately:** the ruin lesson's longest-streak formula `log(n)/log(1/q)` overstates the expected longest run by about one trade (Schilling: `log(n·p)/log(1/q)`; n=100, q=0.55: 7.7 vs 6.4) and should be shown as a range; the lesson's liquidation approximation `Entry×(1−1/L+MMR)` is first-order (exact isolated long ≈ `Entry×(1−1/L)/(1−MMR)` plus fees) and breaks when MMR ≥ 1/L.

**Evidence (seat 2A):** interactive simulations vs the same teaching without them — SRI, Simulations for STEM Learning (2014) (https://www.sri.com/wp-content/uploads/2021/12/simulations-for-stem-learning-full-report.pdf); worked examples help novices, fade with expertise — Kalyuga 2007, expertise reversal (https://www.uky.edu/~gmswan3/EDC608/Kalyuga2007_Article_ExpertiseReversalEffectAndItsI.pdf); guessing before teaching — Richland, Kornell & Kao 2009 (https://pubmed.ncbi.nlm.nih.gov/19751074/); problem solving before instruction — Sinha & Kapur 2021 meta-analysis; contrasting cases — Schwartz & Bransford 1998; exchange liquidation formulas — Binance USDⓈ-M leverage and margin FAQ (https://www.binance.com/th/support/faq/360033162192), Bybit isolated-mode liquidation (https://www.bybit.com/en/help-center/article/Liquidation-Price-Calculation-under-Isolated-Mode-Unified-Trading-Account).

**Shipped 2026-12-16 (council winner — Unit 2 leverage sandbox):** new `sandbox:<preset>` slot type; the `leverage` preset sits in the leverage lesson before "Liquidation" (the worked example stays; the lesson's scenario moved to Practice). Fixed trade from the lesson's own example ($1,000 account, 1% risk, long from $100); stepped buttons for leverage 1/3/10/25/50/100× (starts at 1×, 100× captioned "what some exchanges allow, not what you should use") and stop 1/3/5%. Headline "Loss if your stop is hit: $10" above the controls; when liquidation comes first, plain text says you're closed out before your stop and lose the whole margin plus a liquidation fee (cross margin: the account is at risk). Tiles for position value, margin and liquidation; an Entry/Stop/Liq price ruler with an "approximate: fees and tiered maintenance margin" note; "Show the math" with the live values; a conditional "1% rule" line. Liquidation and sizing maths now live in risk.js, shared by the sandbox and the Calculator (same results; instant liquidation when maintenance margin ≥ 1/leverage is handled as text). Predict-first hooks added to leverage and expectancy. Fixes from the council: the ruin lesson and the streak drill now use Schilling's longest-run estimate log(n × win rate) ÷ log(1 ÷ loss rate) (≈7 at 40% over 100 trades, 5–9 normal) instead of overstating it at 9; the leverage lesson notes where its liquidation approximation breaks. New test tests/test_sandbox.mjs.

**Shipped 2026-12-16 (Unit 2 sandboxes: sizing and volsizing):** the sandbox renderer is now generic (each preset's `compute()` returns headline, tiles, price ruler, note, caption and "Show the math"; the leverage preset reads the same as before). New `sizing` preset in the sizing lesson after "Example" (the lesson's own $1,000 / BTC $60,000 trade; stop 0.25–5%, risk 0.5/1/2%): the loss at the stop always equals the risk, the position grows as the stop tightens, a "leverage needed" tile appears once the position outgrows the account, and above 1% risk a line compares a 10-loss streak (about 18% at 2% vs about 10% at 1%). New `volsizing` preset in the volsizing lesson before "Kelly criterion" ($1,000, 1% risk, coin at $100; stop 1/1.5/2/3 × ATR, calm ATR $2 vs wild ATR $6): same $10 at risk, a wild market gives a stop 3× further and a position 3× smaller, and a 1×ATR stop is flagged as inside normal noise. No Kelly row. Both worked examples stay; the sizing scenario moved to Practice and the ATR-stop chart exercise returned to Practice. Sizing uses `sizeTrade` from risk.js. test_sandbox.mjs now runs every preset over every control combination.

## 2026-12-16 — Tradeticum council: Unit 3 "predict, then reveal" chart slot

**Focus:** a reusable inline chart slot for Unit 3 where learners make a call on a frozen candle, then watch the next candles play out, using lightweight-charts and the bundled candles.json.

**Base rates (Expansionist script, re-checked by seat 2C over all 33,408 frozen points):** 10 candles later price is up more than 1 ATR 23.6%, down more than 1 ATR 33.3%, within ±1 ATR 43.0% (non-overlapping sample: 23.8 / 32.1 / 44.1). By timeframe: 1h 20.5/34.7/44.8, 4h 24.6/32.2/43.2, 1d 25.9/33.0/41.1. **Regime warning:** the data is one falling market (1h covers 26 Oct–6 Dec 2026, a single crash; 11 of 12 coins end lower on 1d), and the 12 coins move together (10-candle 1h returns correlate ~0.84), so pooled n overstates precision by ~3× or more. Breakout "trap" rate 54% (strict first-close rule, n=893), but a random candle "fails" the same test 57.5% of the time: in this sample breakouts fail no more often than any candle. RSI > 70 then down 35.9% vs 33.3% base: no signal.

**Proposals:** P1 predict-and-reveal mode (kind `next`: frozen candle, A up >1 ATR / B down >1 ATR / C within the band, 10-candle reveal); P2 "spot the trap" breakout kind; P3 "your calls vs the base rate" card; P4 base-rate hooks for Unit 3; P5 predict rounds in Daily and Gym.

**Vote tally (+1 / 0 / −1; Expansionist seats count as +1 for their own proposals):**

| | 2A | 2B | 2C | 3A | 3B | 3C | 4A | 4B | 4C | Approve | Vetoes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 Predict-and-reveal | +1 | 0 | 0 | +1 | +1 | +1 | +1 | 0 | 0 | 8/12 | 0 |
| P2 Spot the trap | −1 | 0 | −1 | 0 | +1 | 0 | 0 | +1 | −1 | 5/12 | 3 (2A, 2C, 4C) |
| P3 Calls vs base rate | +1 | +1 | 0 | 0 | −1 | −1 | 0 | +1 | +1 | 7/12 | 2 (3B, 3C) |
| P4 Base-rate hooks | 0 | +1 | −1 | +1 | +1 | +1 | −1 | +1 | +1 | 9/12 | 2 (2C, 4A) |
| P5 Daily/Gym rounds | 0 | −1 | −1 | −1 | 0 | 0 | +1 | −1 | 0 | 4/12 | 4 (incl. 2B, 3A) |

**Winners:** P1 predict-and-reveal (passes, 8/12, no vetoes) carrying a minimal P3 (outcome line + "always answering C would have scored X%"); P4 hooks (passes 9/12; its 2C and 4A vetoes are resolved by the conditions below).

**Conditions adopted:**
- P1 data honesty: predict kinds skip makeExercise's target-answer retry loop (ChartExercise.jsx:217–224), which would otherwise force a 33/33/33 outcome split; windows are taken as drawn, widened to leave 10 future candles; future candles never reach the chart; ATR uses candles up to the frozen one only; prices stay rebased. Test: rows never contain future candles, and over 2,000 draws outcome shares stay within ±5pp of the dataset's own rates.
- P1 copy: outcome first, no "Correct / Not quite": "Your call: up. Outcome: stayed within the band." C is worded as an outcome ("stays within ±1 ATR"), never "can't tell". The base rate for that timeframe is shown before and after the pick, computed from candles.json (not typed in), with "in our charts, Jun–Dec 2026, a falling market". After 20 calls: "Always answering C would have scored X%", from the outcomes this learner actually saw. No win sound or colour flash.
- P1 mobile: A/B/C full-width 44px buttons; zoom ~35 candles and right offset ≥ 12 so the scale holds during the reveal; ATR band without axis labels plus one legend line; button area height kept during "Revealing…", then scroll the result into view; reduced motion shows all 10 candles at once; 10 × 150 ms; reveal timer cleared on unmount.
- P1 scoring: kept out of `ALL` (so never in Daily), out of the chartex n/ok totals, Home weak spots and red/green accuracy; only a per-kind `k.next` row.
- P1 slot: structure's `chart:trend` → `chart:next` (trend stays the slot in mtf and theories and returns to structure's Practice).
- P4: hooks on theories (trend persistence vs the 10-candle split) and momentum (RSI > 70: "no edge: 36% vs 33%"), RSI defined in the question; numbers labelled with the period and regime; a test fails if any number in the text drifts more than 3pp from a recomputation over candles.json. No "20-candle high" hook (never taught; P2 failed).

**Not passed:**
- P2 Spot the trap — vetoed by 2A and 2C: the 54% "trap" rate equals a random candle's 57.5% in this falling sample, so it would teach a bear-market artefact as a pattern; 4C: too many lines on a phone chart. Revisit only as "does the breakout hold, or is it just noise?" with the random-candle control shown side by side.
- P3 full card — vetoed by 3B/3C (new store shape and Gym UI for a statistic few reach). A minimal version rides in P1. Full card only if usage shows learners reaching 100 calls; then use the learner's own outcome mix and Wilson intervals.
- P5 Daily/Gym rounds — vetoed by 2B (a shared daily chart call becomes "guess the price"), 3A and 4B (by-design ~45% hit rates would turn Daily scores, Gym accuracy and Home weak spots red). Gym-only "Calls" group may come later, scored as calls vs base rate, never accuracy.

**Evidence (seat 2A):** pretesting with feedback — Richland, Kornell & Kao (https://learninglab.uchicago.edu/Pre-Testing_files/RichlandKornellKao.pdf), PMC review of feedback and test timing (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12292081/); calibration training and tracking — Mellers et al. 2014 forecasting tournaments (https://pmc.ncbi.nlm.nih.gov/articles/4136586/); crypto short-horizon return evidence is mixed (reversal and momentum both reported) — IRFA 2021 (https://ideas.repec.org/a/eee/finana/v78y2021ics1057521921002349.html), MDPI JRFM hourly BTC/ETH (https://www.mdpi.com/1911-8074/19/9/692).

**Shipped 2026-12-16 (Unit 3 council winners P1 + P4):** new pure `outcome.js` (`atrAt`, `nextOutcome`, `baseRates`) shared by the app and the tests. New `next` chart exercise ("What happens next?") as the structure lesson's inline slot (trend returns to its Practice; mtf and theories keep trend). Windows are taken as drawn (no target-answer retries), the chart gets only the 90 visible candles rebased to 100, with 12 bars of space reserved on the right, ±1 ATR dashed band, a "now" marker, and the live dataset base rate (24 / 33 / 43%, Mar 2024 – Dec 2026, a mostly falling market) shown before and after the call. Stacked 44px A/B/C buttons lock on pick, the 10 hidden candles play at 150 ms each (all at once with reduced motion; timer cleared on unmount), then outcome-first copy ("Your call: … Outcome: …"), no Correct/Not quite; after 20 calls, "Always answering C would have scored X%" from the learner's own outcomes. Calls are stored in `chartex.calls` only (outside n/ok/k: no effect on chart accuracy, achievements, Daily, Home weak spots); sync merge counts them; Gym shows a "not graded" row. Base-rate hooks on momentum (RSI > 70: down 30% vs 33% for any candle) and theories (after a 3-ATR rise: up 27% vs 24%). Tests: no future candle on the chart, outcome matches the raw series, 2,000 draws within 5 points of the dataset rates; new test_base_rates.mjs fails if a hook number drifts more than 3 points from a fresh count.

## 2026-12-16 — Tradeticum council: Chart Trainer and Journal "aha" insights

**Focus:** turn post-trade feedback, skips and journal logs into "aha" diagnostic insights that keep learners going toward the 100-trade gate without breaking anti-casino rules.

**Proposals:** P1 process vs outcome label (decision quality × result); P2 sample-size ladder 30 → 60 → 100 showing the expectancy band shrink; P3 "past you vs now" habit drift (first 30 vs latest 30 trades); P4 after-a-loss fingerprint (decisions after a loss vs after a win, the cut "Biases mirror" under its revisit terms); P5 "is skipping a skill?" (skipped charts vs traded charts that were no-trade charts, with a new `gs` field on trades).

**Vote tally (+1 / 0 / −1; Expansionist seats count as +1 for their own proposals):**

| | 2A | 2B | 2C | 3A | 3B | 3C | 4A | 4B | 4C | Approve | Vetoes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 Process vs outcome | +1 | +1 | 0 | 0 | +1 | +1 | +1 | +1 | +1 | 10/12 | 0 |
| P2 Sample-size ladder | +1 | 0 | +1 | +1 | 0 | −1 | 0 | +1 | 0 | 7/12 | 1 (3C) |
| P3 Habit drift | 0 | +1 | −1 | −1 | 0 | −1 | 0 | +1 | 0 | 5/12 | 3 (2C, 3A, 3C) |
| P4 After-a-loss | +1 | 0 | 0 | −1 | 0 | 0 | −1 | 0 | +1 | 5/12 | 2 (3A, 4A) |
| P5 Is skipping a skill? | 0 | 0 | +1 | +1 | +1 | +1 | 0 | +1 | +1 | 9/12 | 0 |

**Winners:** P5 (9/12) and P1 (10/12), built in that order.

**P5 spec:** at `place()` in Chart.jsx store `gs = goodSkip(gm.future, gm.atr, gm.entry)` on each trade (same standard 1.5 ATR / 2R test already used for skips; label from the future only, same for both groups, so no lookahead into the decision); keep `gs` (and skips' `good`) in the reset map at Chart.jsx:248. Pure `skipSkill(skips, trades)` in trainer-sim.js (two proportions, difference ± 2SE), tested in test_trainer.mjs. It **replaces** the existing skips line (Chart.jsx:290), one sentence, words first, numbers muted after: "Charts you skipped were no-trade charts (a standard trade failed both ways) 41% of the time; charts you traded, 28%. (n 52 / 140, difference 13 ± 15 points: not proven yet.)" Shown only with ≥ 30 skips and ≥ 30 traded charts with `gs`; neutral wording ("Skipped charts were dull more often than traded ones") only when the band is above 0; the traded-chart base rate is always shown; never framed as a win or "skill"; counts only trades since the field was added, and the line says "this sample". Ends with a next step ("Keep skipping charts with no clear plan").

**P1 spec:** done screen only, merged into the existing coach block (Chart.jsx:235), no new block, no outcome colour. Pure `quadrant(r, notes)` in trainer-sim.js next to `coach()`, using the notes already computed for this trade (`st.notes`, which include the fee flag). Loss = r < −0.05 (a break-even exit is not a loss). Copy: clean loss → "Good process, normal loss: losses like this are part of any plan with a 2R target." Clean win → "Good process, good outcome: judge the next one the same way." Flagged win → "Won with 2 warnings: the win doesn't make them safe." Flagged loss → "Warnings and a loss: fix the warnings first." No percentage formula (coach() already prints the break-even win rate for R:R under 2; exits by break-even, trailing or time make 1 − 1/(1+RR) wrong). "Warnings", not "flags". No Stats counts row (no value, and old trades can't be recomputed: `feeR` isn't stored).

**Before and after (trainer done screen, Chart.jsx:233–235):**
- Before: "−1.0R (−$10.00) · coin flip on this chart: +2.0R" then "Decision checks passed. Judge this trade by process, not by the outcome."
- After: same first line, then "Good process, normal loss: losses like this are part of any plan with a 2R target. Judge the next one the same way."

**Not passed:**
- P2 sample-size ladder (7/12, cut by 3C): EdgeGate already shows ± 2SE and "N more trades to reach 100"; rungs and countdowns read as a grind (2B). Quick win allowed instead: one clause in EdgeGate, "rough: about ± X R at 100 trades", no rung list or progress bar.
- P3 habit drift (5/12; vetoed by 3A, 2C, 3C): "Start a new sample" strips stopAtr/plannedRR/withHtf from archived trades (Chart.jsx:248), so only the current sample has them; 2SE at n=30 is ~25 points, with 3–5 habits the false-alarm rate is ~13–21% and worse with repeated looks; `null < 1` counts trades with no target or old trades as bad habits. Revisit only with a single largest-gap test at ≥ 2.5SE on fixed 30-trade blocks.
- P4 after-a-loss fingerprint (5/12; vetoed by 3A, 4A): flag rate needs `feeR`, which isn't stored; stopAtr gone after reset; Home's weakSpots doesn't get skips; "12% (n=41) vs 31% ± 18pp" on Home is a maths wall and a "63/100" counter is a grind meter. Revisit as skip rate after a loss vs after a win only (ids share an 8-character time prefix, so ordering is valid), current sample, sequence reset after a 30-minute gap, silent until 100 events and a gap beyond the band, words first, numbers behind a tap.

**Evidence (seat 2A):** outcome bias (people rate a decision better when it turned out well) — Baron & Hershey 1988 (https://bear.warrington.ufl.edu/brenner/mar7588/Papers/baron-hershey-jpsp1988.pdf), replicated 2023 (https://doaj.org/article/b01e7003c5574b1593d8309a66260878); risk after losses — Thaler & Johnson 1990 (https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.36.6.643), Coval & Shumway 2005 (https://ideas.repec.org/a/bla/jfinan/v60y2005i1p1-34.html); explaining a bias reduces it briefly — Huang & Guenther 2024 (https://www.frontiersin.org/journals/behavioral-economics/articles/10.3389/frbhe.2024.1345875/full); showing ranges helps lay readers without losing trust — van der Bles et al. 2019 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6549952). No literature found on "skip skill" (P5 is sound maths, no evidence base).

**Shipped 2026-12-16 (trainer council winners P5 + P1):** every traded chart now records `gs`, the same `goodSkip()` test skips use (a standard 1.5 ATR stop / 2R trade failed both ways), on the same hidden candles. "Start a new sample" keeps `gs` on archived trades (pure `archiveTrades` / `archiveSkips` in trainer-sim.js). Pure `skipSkill(skips, trades)` compares the two rates (difference ± 2SE); from 30 skips and 30 trades with `gs` (older trades without it don't count) it replaces the skips line: "Charts you skipped were no-trade charts X% of the time; charts you traded, Y%.", counts and range in grey, and "Skipped charts were dull more often than traded ones" (or the reverse) only when the gap is beyond the band, otherwise "Not proven yet". Below the threshold the old skips line stays. P1: pure `quadrant(r, notes, plannedRR)` adds one sentence to the existing coach block (loss = r < −0.05R): "Good process, normal loss…", "Good process, good outcome…", "Won with N warning(s): the win doesn't make it/them safe.", "Warnings and a loss: fix the warnings first." The clean-trade line is no longer green. (The "70% expected to lose" sentence and a warning-count stats row were only in the proposal, never built.) Tests in test_trainer.mjs cover matching classification, the thresholds, reset preservation, all four quadrants and the −0.05R boundary.

## 2026-12-16 — Tradeticum council: full app walkthrough (onboarding, Home "Today", Lesson → Calculator → Trainer → Journal)

**Focus:** friction and drop-off points on the first visit, in Home's Today loop and between tools.

**Proposals:** P1 "Today" follows your road (one "Do next" button from the gates road, Daily a ghost button until Unit 3 starts); P2 lessons hand you the tool (optional `tool` button after passing a quiz); P3 one account, three tools (calculator says it sizes trainer trades; journal default account from the calculator); P4 first trainer trade on a phone ("How it works" open until the first decision, prerequisite line, practice-copy note); P5 a journal that knows your gate (empty-state gate card, form defaults to "practice" before the paper gate).

**Vote tally (+1 / 0 / −1; Expansionist seats count as +1 for their own proposals):**

| | 2A | 2B | 2C | 3A | 3B | 3C | 4A | 4B | 4C | Approve | Vetoes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 Today follows your road | +1 | +1 | +1 | +1 | +1 | +1 | +1 | +1 | 0 | 11/12 | 0 |
| P2 Lessons hand you the tool | +1 | 0 | +1 | +1 | +1 | +1 | +1 | +1 | +1 | 11/12 | 0 |
| P3 One account, three tools | +1 | +1 | 0 | +1 | +1 | +1 | +1 | +1 | +1 | 11/12 | 0 |
| P4 First trainer trade on a phone | +1 | +1 | +1 | 0 | +1 | 0 | +1 | +1 | 0 | 9/12 | 0 |
| P5 Journal knows your gate | 0 | −1 | −1 | −1 | 0 | −1 | 0 | −1 | 0 | 3/12 | 5 (2B, 2C, 3A, 3C, 4B) |

**Winners:** P3, P1, P2 (with P4's two smallest lines folded in). Build order P3 → P1 → P2.

**P3 spec (one account):**
- Calculator (pages.jsx Calc, under the results): one muted line, "Used by the chart trainer ($X risk per trade) and as your journal's default account." with Chart trainer and Journal links.
- Journal default account (Journal.jsx `blank()` at :194): the latest journal trade's account; if none, the calculator's account **only if the learner has set it** (the Calc store defaults to $1,000 and is written on any edit, so an untouched default must not be counted as checked risk); otherwise empty. Never pre-filled in Real mode. A visible "from your calculator" hint beside the field when it was filled from there. Check whether `calc.acc` is a string or a number (journal fields are strings).
- Note: this was part of an earlier shipped item ("default from the calculator") that never reached Journal.jsx.

**P1 spec (Today follows the road):**
- In Home's Today section (pages.jsx:96–99) the filled button follows `road.at`: drill gate → "Risk drills", trainer gate → "Chart trainer", paper gate → "Journal"; at the learn gate the hero's "Continue the path" stays the main action and Today shows no filled button of its own (no duplicate path to lesson 1).
- Daily challenge stays visible as a ghost button (with its ✓ when done) but is not the main button until `lessonDone(quiz, "candles")`. Daily's draw and scoring are unchanged, so daily scores keep their meaning; the streak counts any activity, so it is not hurt.
- While the "New here?" card shows (`done === 0`), only one filled button per target on screen (hide either the hero or StartHere duplicate "Start lesson 1"). Today row: at most 1 filled + 2 ghosts, so it fits one line at 360px.
- Goal done: "Goal done. If you have time: {gate step}" as a link, replacing "Rest or keep going."
- No new store, no test change.

**P2 spec (lessons hand you the tool, + P4 lines):**
- Optional lesson field `tool: [route, label]`, shown only after the quiz is passed, as a second button under "Next lesson" (pages.jsx Quiz pass card). Start with two: sizing → `/calc` "Set your account in the calculator →"; plan → `/chart` "Try it in the chart trainer →". Never "go trade" wording; any journal link says "Log a practice or paper trade".
- test_lesson_slots.mjs checks every `tool` route is a real route.
- From P4: the trainer's "How it works" opens on phones until the first trade or skip (`open={!TOUCH || first}`; the fold on phones shipped earlier stays for everyone else), and after the first "Log to journal" one line: "Saved as a practice entry; your paper and real stats stay separate." The "read sizing first" line and longer phone intro are cut (the plan lesson comes after the charts unit, and the intro would push the chart below the fold).

**Before and after (Home "Today" for a learner at the drill gate):**
- Before: filled "Daily challenge", ghost "Risk drills", "Review", "Chart gym"; when the goal is done: "Rest or keep going."
- After: filled "Risk drills", ghost "Daily challenge" and "Review"; when the goal is done: "Goal done. If you have time: Risk drills →".

**Not passed:**
- P5 journal knows your gate (3/12; vetoed by 2B, 2C, 3A, 3C, 4B): defaulting hand-typed trades to "practice" files live paper trades under the trainer's mode, which every honesty check except "relabelled" skips and which the paper gate doesn't count, so it would hide early real trading and silently block gate 4; `myRoad()` in gates.js would break that file's "pure, no storage" rule; an empty journal opening on "not yet, you're at gate 1" discourages logging. Revisit only as a one-line empty state ("Trainer trades land here when you tap Log to journal") with the Paper default kept, plus an honesty warning for hand-logged practice rows.

**Evidence (seat 2A):** mastery-based sequencing — Kulik, Kulik & Bangert-Drowns 1990, 108 studies (https://www.academia.edu/81783373/Effectiveness_of_Mastery_Learning_Programs_A_Meta_Analysis); choice overload averages about zero (Scheibehenne et al. 2010, https://abcwest.cogs.indiana.edu/pmwiki/pdf/scheibehenne.options.2010.pdf), so P1 rests on sequencing, not on "fewer choices"; worked example then practice with fading — Renkl (https://openlearning.mit.edu/mit-faculty/research-based-learning-findings/worked-and-faded-examples), adaptive fading (https://link.springer.com/doi/10.1007/s11251-009-9107-8); defaults are sticky — Johnson & Goldstein 2003 (https://doi.org/10.1126/science.1091721), which is why P5's default was vetoed.

**Shipped 2026-12-16 (walkthrough P3, P1, P2 + two P4 lines):**
- P3: editing the calculator's Account sets `accSet`. The calculator now says it feeds the chart trainer ($ risk per trade) and the journal's default account. A new journal trade takes the account from the latest entry, else from the calculator when the learner set it (shown as "from your calculator"). Switching to Real clears a calculator-filled account.
- P1: Today's one filled button follows the gate (drills, then chart trainer, then journal). There is none while in lessons, because the hero's button is the primary. Daily and Review are ghost buttons with short labels and full aria-labels, so the row fits on one line at 360px. Goal done shows "Goal done. If you have time: {step} →". StartHere's "Start lesson 1" is now a ghost button.
- P2: lessons can carry an optional `tool:[route,label]`, shown under "Next lesson" after a pass. sizing goes to the calculator, plan to the chart trainer. test_lesson_slots checks the routes exist and that no label says "go trade".
- P4: the trainer's "How it works" is open on phones until the first trade or skip. The first trainer "Log to journal" adds "Saved as a practice entry; your paper and real stats stay separate."

## 2026-12-16 — Tradeticum council: UI and visual design polish (Home, Lessons, Sandboxes, Chart Trainer)

**Focus:** make the app feel crisp, modern and tactile at 360px and on desktop, with restrained fintech/edtech patterns (Stripe, Linear, Brilliant). No neon, no red/green P&L flashes, no badges.

**Proposals:**
- **P1 Surface tokens and press state:** opaque cards with a 1px top highlight instead of the backdrop blur; `:active` press feedback; a reduced-motion rule.
- **P2 Tabular figures and an honest expectancy tile:** `tabular-nums` on stats; Home's "Practice expectancy" tile is coloured by the edge test, not by the sign of the total, and shows its ± band.
- **P3 Sandbox risk first:** the loss figure gets a `.riskhead` box; the step buttons become a quiet segmented control instead of the CTA gradient.
- **P4 Shared chart theme:** one `CHART` options const for all three `createChart` calls; a calmer grid and navy crosshair labels.
- **P5 Lesson type scale:** a 68ch measure, h2/h3 sizes, a lighter `.key` tint, table header rows, zebra rows and tabular figures.

**Vote tally (+1 / 0 / −1; Expansionist seats count as +1 for their own proposals):**

| | 2A | 2B | 2C | 3A | 3B | 3C | 4A | 4B | 4C | Approve | Vetoes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 Surface tokens + press state | +1 | 0 | +1 | +1 | 0 | +1 | +1 | +1 | 0 | 9/12 | 0 |
| P2 Tabular figures + honest expectancy tile | +1 | +1 | 0 | +1 | 0 | +1 | 0 | +1 | +1 | 9/12 | 0 |
| P3 Sandbox risk first + segmented steps | +1 | +1 | 0 | +1 | 0 | 0 | +1 | +1 | 0 | 8/12 | 0 |
| P4 Shared chart theme | 0 | +1 | 0 | +1 | +1 | 0 | +1 | +1 | 0 | 8/12 | 0 |
| P5 Lesson type scale | +1 | +1 | +1 | +1 | 0 | −1 | +1 | +1 | 0 | 9/12 | 1 (3C; resolved by dropping the label rule) |

All five pass: each has 8/12 or more and there are no 2B or 3A vetoes.

**Winners:** P2, P1, P5, built in that order. P3 and P4 passed on conditions and are next in line.

**P2 spec (honest numbers):**
- `font-variant-numeric:tabular-nums` on `.stat b`, `.stats b`, `.edgegate b`, `.jtable td` and `.lesson td`.
- Pull a `verdict(e)` helper out of EdgeGate (pages.jsx:502–507) returning `"good"` if `e.proven`, `"bad"` if `e.n > 1 && e.mean + 2*e.se < 0`, else `""`. EdgeGate and Home's tile (pages.jsx:114, today `totR >= 0 ? "good" : "bad"`) both use it.
- `Stat` gains an optional `sub`, shown as a small muted line. The tile shows "± {2·SE}R (2 SE) · {n} trades", "? · 1 trade" for n=1, and "—" with no sub for n=0 (edgeStats returns null).
- Chairman ruling on 2C's condition (red only at n ≥ 100): kept EdgeGate's shipped rule instead. A whole error band below zero is already evidence of losing; calling a loser early costs little, while calling an edge early is the costly mistake, so the asymmetry is deliberate. 2C's 0 stands as a recorded objection.

**P1 spec (surfaces and press):**
- `:root` gains `--inset:#0b1530` (it replaces 7 hardcoded uses) and `--shadow-1:inset 0 1px 0 rgba(255,255,255,.04), 0 1px 2px rgba(0,0,0,.35)`. No `--s1`: reuse `--panel` (3B).
- `.card { background:var(--panel); box-shadow:var(--shadow-1) }` with no backdrop-filter. Delete the phone-only `.flash { backdrop-filter:none }` workaround (style.css:195), which becomes dead code.
- Press: `button:not(.opt):active, .btn:active { filter:brightness(.9); transform:translateY(1px) }` with a 80ms transition. No scale, and quiz answers don't move (4C, 2B).
- Reduced motion: `@media (prefers-reduced-motion:reduce) { *, *::before, *::after { transition:none !important; scroll-behavior:auto !important } }`. It leaves `animation` alone so future progress indicators keep working (2B).

**P5 spec (lessons):**
- `.lesson { max-width:68ch }` on the text column only (charts and sandboxes stay full width), `line-height:1.65`; `.lesson h2 { font-size:1.3rem; letter-spacing:-.01em; margin:1.8rem 0 .5rem }`; `.lesson h3 { font-size:1.05rem }`.
- `.key { background:rgba(14,147,251,.08) }`. Dropped: the `b:first-child` uppercase label, because only 2 of 57 callouts start with `<b>` and blue on that tint is 4.26:1, which fails AA (3C, 4C).
- Tables: `th` on `var(--inset)` in muted 600 weight, faint zebra rows on `tr:nth-child(even) td` at rgba(255,255,255,.02), tabular `td`.

**Conditions for P3 and P4 (next):**
- P3: `.seg button { min-height:44px }` with a 3+3 wrap under 400px. Use it in both Sandbox and LuckOrSkill (pages.jsx:482, 491). Reuse `--gold`, with no new `--amber`. The ruler stop is already #f59e0b. A `headline.warn` (pages.jsx:442) renders in `.riskhead` at the same weight.
- P4: grid alpha of at least .12 (4C measured .07 at 1.12:1 against today's 1.23:1). Keep faint vertical lines or check ChartExercise at 360px. `CHART` sits outside test_lesson_slots' util.js slice.

**Before and after (Home "Practice expectancy" tile, after 1 trainer trade at +2R):**
- Before: a green **+2.00R** with no context.
- After: a neutral **+2.00R**, sub line "? · 1 trade". It turns green only at 100+ trades with the whole ±2 SE band above zero.

**Evidence (seat 2A):**
- Feedback within 0.1 s feels direct (https://www.nngroup.com/articles/response-times-3-important-limits/).
- Reduced motion follows W3C technique C39 (https://www.w3.org/WAI/WCAG22/Techniques/css/C39).
- Tabular figures: https://developer.mozilla.org/docs/Web/CSS/font-variant-numeric.
- Show uncertainty next to the point estimate (Kale, Kay & Hullman, https://arxiv.org/pdf/2007.14516v3.pdf).
- Line length of 50–75 characters is guideline-grade evidence (https://baymard.com/blog/line-length-readability).
- Graphics needed to read values want 3:1 contrast (https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast).
- Caveat: older -apple-system builds may ignore `tnum`.

**Shipped 2026-12-16 (UI winners P2, P1, P5):**
- P2: `verdict(e)` in util.js is the one colour rule for expectancy. Green only when proven (100+ trades with the ±2 SE band above zero), red once the whole band is below zero, neutral otherwise. EdgeGate, the journal group rows and Home's "Practice expectancy" tile all use it, so the journal rows no longer turn green before 100 trades. The tile shows "± XR (2 SE) · n trades", or "? · 1 trade". Stat tiles, trainer and sandbox stats, sandbox steps and headline, journal and lesson tables use tabular numerals. New tests/test_verdict.mjs.
- P1: cards are solid `--panel` with a 1px top highlight, and the backdrop blur and the phone-only `.flash` workaround are gone. `#0b1530` is now `--inset` (7 uses). Buttons darken and drop 1px on press (80ms); quiz answers and predict buttons darken without moving. Reduced motion turns off transitions and smooth scroll and leaves keyframe animations alone.
- P5: lesson prose (direct p, ul, ol, h2, h3, .key children of `.lesson`) is capped at 68ch while slots keep full width. Line height is 1.65 and h2/h3 have a type scale. Callouts get a lighter blue tint. Lesson tables have a muted header row, row lines and faint zebra rows.

**Shipped 2026-12-16 (UI P3 + P4):**
- P3: step controls in the leverage, sizing and volsizing sandboxes and in Luck or Skill are one segmented bar (`.seg`, keyed by `data-n`). Each button is at least 44px tall. The selected step is navy with a blue underline, not the main-button gradient. Under 400px, 5–6 steps wrap to 3 per row and 4 steps to 2+2. The sandbox headline sits in a gold-bordered `.riskhead` box, where the liquidation warning and the loss figure share the same 1.3rem bold. There is no red and no motion.
- P4: `CHART` and `CANDLE` in util.js are the one theme for the trainer, higher-timeframe and exercise charts. The grid is rgba(147,164,195,.12) in both directions, with navy crosshair labels and price-scale border. Candle colours are unchanged.

## 2026-12-16 — Tradeticum council: visual overhaul and tactile craft

**Focus:** the user named five upgrades meant to make Tradeticum feel as modern and tactile as Brilliant or Linear, keeping every honesty and anti-casino rule. The Expansionist wing turned them into repo-grounded specs.

**Proposals:**
- **P1 Slate-Indigo palette and surface depth:** slate canvas `#0b1020`, panel `#131a2b`, raised `#1a2338`, hairline `--line`, indigo `--accent #8b93ff`, primary fill `#4f52d6`, header glow, inline SVG line icons in tinted badges for the phone tab bar.
- **P2 Tactile choice cards:** A/B/C letter badges, title, subtitle and base-rate footer on predict cards; letter badge only on quiz and hook cards.
- **P3 Chart/SVG richness:** shaded ±1 ATR band and a NOW pill in ChartExercise; Luck vs Skill end dots and a colour swap; neutral Simulator paths; Sandbox ruler dimming.
- **P4 Hero mission banner and gate stepper:** a segmented gate bar in every header, lock icons on the real-money gates, a hero shield mark, and Today's Focus badges.
- **P5 Desktop bento:** 2-column desktop grids for stats, badges and the lesson list; one column on phones.

**Vote tally (+1 / 0 / −1; Expansionist seats count as +1 for their own proposals):**

| | 2A | 2B | 2C | 3A | 3B | 3C | 4A | 4B | 4C | Approve | Vetoes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 Slate-Indigo palette + depth | +1 | +1 | +1 | +1 | +1 | 0 | +1 | +1 | 0 | 10/12 | 0 |
| P2 Tactile choice cards | +1 | +1 | 0 | +1 | +1 | +1 | 0 | +1 | −1 | 9/12 | 1 (4C; resolved) |
| P3 Chart/SVG richness | +1 | +1 | 0 | +1 | 0 | 0 | +1 | +1 | 0 | 8/12 | 0 |
| P4 Gate stepper in header | 0 | −1 | +1 | 0 | +1 | −1 | 0 | 0 | −1 | 5/12 | 3 (2B blocking; 3C, 4C) |
| P5 Desktop bento | 0 | +1 | +1 | +1 | +1 | 0 | +1 | +1 | +1 | 10/12 | 0 |

**Winners:** P1, P2, P3, built in that order. P5 passed, but its seats contradict each other (2A wants the lesson list kept in one column because it is a sequence; 3C wants only the lesson list in two columns; the stat grid is already 3–4 columns via auto-fill), so it is deferred. P4 fails on the 2B veto.

**P1 spec (palette and depth):**
- `:root`:
  - `--bg #0b1020`, `--panel #131a2b`, `--raised #1a2338` (new), `--inset #090d17`
  - `--text #e6eaf3`, `--muted #98a3bb` (6.85:1 on panel)
  - `--accent #8b93ff` (6.37:1 on panel), `--accent-hi #a5b4fc`
  - `--line #263149` hairline; `--line-strong #6b78a3` for inputs, ghost buttons, `.seg` and badges (4.0:1 on panel, 3.6:1 on raised). The proposed `#56638a` failed 3:1 on panel and raised (4C).
- Primary `button, .btn`: solid `#4f52d6` (white 5.98:1) with `--shadow-1`, replacing the blue gradient. Links, focus rings, the active-tab underline and `.seg` selected use `--accent`.
- Header glow: `.top { background: radial-gradient(600px 120px at 50% -40%, rgba(139,147,255,.18), transparent), … }`.
- Remap every literal in one deploy:
  - 19 navy/blue values in style.css (lines listed by 3C)
  - JSX `#0e93fb` (ChartExercise.jsx:297, Simulator.jsx:47, pages.jsx:478) and `#334155` (pages.jsx:451)
  - `CHART` in util.js
  - `theme-color` in frontend/index.html and site/index.html, plus the manifest
  - Change the gen_art.py colour constants and regenerate the 16 brand SVGs (deterministic; a sed pass would be undone by the next run)
  - Check logo.png and the PNG icons for the old blue
- Delete the dead `.top nav a.on` selector; keep `.heat span.on`.
- New `icons.jsx` with about 8 inline line icons (viewBox 24, stroke 1.75, `currentColor`) replacing the phone tab-bar emoji, labels kept. `.ibadge` tints are reused by the badges.
- Green and red are unchanged and stay meaning-only.

**P2 spec (choice cards):**
- One `.choice` style shared by quiz `.opt`, Hook and predict `.calls`:
  - grid `28px 1fr`, `--raised` fill, radius 10
  - `<i>` letter badge in a 28px circle with a `--line-strong` ring
  - selected state `aria-pressed`, with an `--accent` border and an `rgba(139,147,255,.10)` tint (accent text 4.9:1 on it)
- Quiz and Hook: letter badge (display order) plus the existing text; `.right` and `.wrong` keep green/red and ✓/✗.
- Predict:
  - Badge, title and a one-line subtitle from plain strings in `KINDS.next` (inside the test slice; strings only).
  - **No base-rate footer before the call is locked.** The per-option footers pushed C below the fold at 360×740 (4C: about 741px vs about 682px usable) and dropped the regime caveat (2C).
  - After the call locks, each card shows "Past charts (falling market): X%", read from the same `RATES` object as the paragraph above the cards, identical for A, B and C.
  - The existing base-rate paragraph stays.

**P3 spec (chart and SVG):**
- New `band.js`: a `BandPrimitive(top, bottom, fromTime, toTime, color)` for `series.attachPrimitive` (in the bundled 4.1.3 production build), reusable by Chart.jsx later.
- ChartExercise predict, after `export default`, outside the test slice:
  - fill `rgba(139,147,255,.08)` between close ± 1 ATR over the 10-candle reveal window only, not open-ended
  - existing copy line becomes "Shaded band: within 1 ATR of the frozen close (answer C), not a forecast."
  - dashed lines at `#6b78a3` 1.5px
  - "NOW" pill (10px bold, `--accent-hi` on `--raised`) replaces the gold arrow marker, so gold stays for risk only
- Luck vs Skill:
  - COL becomes `#8b93ff, #f59e0b, #f472b6, #38bdf8` (trader D was meaning-green)
  - same-weight end dots before the pick
  - no pre-pick highlight, and no post-pick dimming below .6 (2C: lucky traders who beat the skilled one are the lesson; 3C cut the weight rework)
- Simulator: paths in neutral `#6b78a3` at .22 instead of green/red by outcome; median in `--accent`; keep the "losing %" text and the red −50% line.
- Sandbox ruler: dim the axis line only; labels stay `--muted` (`#56638a` text would fail 4.5:1).

**P4 (failed, with the path to pass):**
- 2B: a segmented bar in every header reads as an XP bar, and lock icons on gates 5–6 present real money as the prize to unlock (an earlier ladder progress bar was cut as a "grind").
- 4C: the bar plus its label needs about 330px beside a 145px logo; on phones `.top` is static, not sticky.
- 3C: it duplicates the Home road and costs the most lines.
- To pass, re-propose only:
  - Today's Focus `.ibadge` stats ("Actions today", gate name, "Next check" as uncoloured text)
  - `id="road"` with hash scrolling
  - optionally a plain-text header link "Gate 3 of 6 · Practise decisions" on desktop
  - no locks, no segmented bar outside Home, and no shield mark (3C)

**Before and after (predict card B, ChartExercise `.calls`):**
- Before: a full-width ghost button reading "**B** Down more than 1 ATR".
- After: a raised card with a circled "B" badge, the bold title "Down more than 1 ATR" and the subtitle "Close 10 candles out is below the lower line". Once you call, every card adds "Past charts (falling market): 33%".

**Evidence (seat 2A):**
- Slate rather than pure-black dark themes cut halation (https://smashingmagazine.com/2025/04/inclusive-dark-mode-designing-accessible-dark-themes/).
- Icons need text labels (https://www.nngroup.com/articles/icon-usability/).
- Base-rate neglect and anchoring (https://psychologytoday.com/us/blog/one-among-many/201204/anchoring-base-rates; a blog summary, mixed evidence).
- Outcome bias (Baron & Hershey 1988, https://bear.warrington.ufl.edu/brenner/mar7588/Papers/baron-hershey-jpsp1988.pdf).
- Goal-gradient (https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal).
- Multi-column layouts cause missed items (https://baymard.com/blog/avoid-multi-column-forms).
- No study tests letter-labelled options or bento grids directly.

**Shipped 2026-12-16 (visual overhaul P1, P2, P3):**
- P1:
  - Slate-Indigo tokens: `--bg #0b1020`, `--panel #131a2b`, `--raised #1a2338`, `--line #263149`, `--line-strong #6b78a3`, `--accent #8b93ff`, `--primary #4f52d6`. `--blue`/`--blue2` are gone.
  - Measured contrast: muted on panel 6.85, accent on panel 6.37, white on primary 5.98, line-strong on raised 3.61.
  - Primary buttons are solid with the shared shadow; ghost buttons, inputs and `.seg` use `--line-strong`. The header has a soft indigo glow.
  - Every old navy/blue literal is remapped: style.css, the JSX chart colours, `CHART`, theme-color and the manifest.
  - gen_art.py colours are remapped and 15 brand SVGs regenerated. logo.png and the app-icon PNGs stay brand blue (user decision).
  - The phone tab bar uses inline line icons (icons.jsx) with its labels.
  - Copy that named "blue" lines now says "indigo"/"bright".
- P2: every `.opt` answer is a card with a CSS-counter A/B/C/D badge that becomes ✓/✗ when graded. Selected state is an indigo border and tint.
  - Predict cards show a title and a one-line subtitle. "Past charts (falling market): X%" appears on all three only after the call, from `RATES`.
  - The base-rate paragraph merged with the band caption into one line, so option C ends 28px above the tab bar at 360×740 (measured with the chart top at the viewport top).
- P3: new band.js (a series primitive) shades ±1 ATR over the 10 reveal bars and draws a "NOW" pill; the gold arrow is gone. The caption reads "Shaded band = within 1 ATR (answer C), not a forecast."
  - Luck vs Skill: new colours (no green trader), end dots, nothing dimmed.
  - Simulator: neutral paths and an indigo median; the −50% line and the losing-% readout are kept.

**Shipped 2026-12-17 (full UI restyle):**
- App shell: from 721px the 9-link top bar is replaced by a sidebar. It has three groups: Learn (Lessons, Review & exam, Glossary, Cheat sheet), Practise (Risk drills, Daily, Chart gym, Chart trainer, Calculator) and Track (Journal, Achievements), with Account at the bottom. From 721px to 1099px it shrinks to a 72px icon rail; labels stay for screen readers and as tooltips. Phones keep the logo bar and the bottom tab bar.
- Type: Inter (text) and Space Grotesk (headings and big figures) are self-hosted variable fonts in their latin subset (48 KB and 22 KB), so they are precached for offline use.
- Surfaces: the grid and candle-skyline backdrop is replaced by one soft glow. Cards use 14px radii, buttons 10px and answer cards 12px. Page headers are a clean panel with an uppercase kicker. Lesson prose sits on a panel. Stat labels are small caps. Gates are filled rows.
- Home: from 1100px the day's work (Today, weak spots, stats) sits on the left, and the road to real money is a sticky column on the right. Narrower screens keep one column, with Today and then the road first for returning users.
- Learn: each unit is one card, and lesson rows are plain text links (the whole row is clickable).
- No numbers, grading or warning colours changed. The predict card C still ends above the phone tab bar at 360×740 (24px clear).

**Shipped 2026-12-17 (journal and chart trainer restyle):**
- Both pages use a compact header (`PageHero compact`: no art). On phones it shrinks further, so the trainer's Long and Short buttons start on the first 360×740 screen.
- Chart trainer:
  - From 1100px the chart is 560px tall, with the order ticket (controls) in a sticky 330px column on its right, which stays in view while you click the chart.
  - Narrower screens keep the stacked order.
- Journal:
  - From 1100px the left column holds the log form and Stats, and the right column holds "+ Log a trade" and Export, open trades and the weekly review.
  - The trade list runs full width below.
  - Narrower screens show one column, with the log button and open trades first.
  - There is an empty state ("No trades yet").
  - Honesty checks move to the top.
- Shared:
  - Stat tiles (`.stats`) are small cards, which also applies in Gym, the Simulator and lesson tiles.
  - Table headers use small caps.
  - The trade list right-aligns its number columns, and its mode filter is a row of pills.
  - Charts have 14px radii.

**Shipped 2026-12-17 (expectancy colours follow `verdict()`):**
- These sample results are now coloured only by `verdict()`: green once proven (100+ trades and the ±2 SE band above 0), red once the whole band is below 0, neutral otherwise.
  - The Journal's expectancy tile.
  - The trainer's Expectancy and "Total in $" tiles.
  - The trainer's "vs a coin flip" figure.
  - The trainer's "Where your R comes from" group rows. `breakdown()` rows now carry `rs` for this, and the note under the table says so.
- The weekly review total is no longer coloured, because one week is too few trades.
- Single-trade outcomes, quiz scores and the Simulator's expectancy keep their colours: they are facts or model inputs, not edge claims.

**Shipped 2026-12-17 (light theme: white and logo blue):**
- Tokens:
  - bg `#f3f8fe`, panel white, line `#dbe6f2`, line-strong `#7b90ad`, text `#0f1b35` (logo navy), muted `#51607a`, accent `#0a6fd1`, primary `#0b6fd4`, brand `#0e93fb`.
  - Darker green, red and gold for white backgrounds.
  - Measured contrast: text 16.0, muted 5.95 on bg / 6.36 on white, accent 4.99, white on primary 4.95, green 4.36 (as measured, before the darker shade; it is now `#08805a`), red 4.81, line-strong 3.26.
- Background: logo-blue glows, a faint dot grid and the candlestick skyline (bg-candles.svg) return.
- Page headers (PageHero) are a logo-blue banner (dark end behind the text, white on it 5.9), with the art on a white tile.
- The sidebar is white with a blue-tint active item. The phone header and tab bar are white and frosted.
- Logo: logo-ink.png is logo.png with the white "ticum" recoloured to navy, for light backgrounds. logo.png and the app icons are unchanged.
- gen_art.py is remapped to the light palette (logo blue, navy text, light card) and all brand SVGs are regenerated.
- Charts: white background, navy/grey labels and grid. The EMA50 and predict band use logo blue, EMA20 a darker gold. The NOW pill is blue on a light-blue background. Luck vs Skill's "You" curve is navy.
- Fixes found while walking every page:
  - The lesson sandbox's price ruler was stretched to full width (40px labels); it is capped at 380px.
  - The selected `.seg` step is a blue tint.
- Kept: the predict fold at 360×740 (C ends 24px above the tab bar). theme-color is white and the manifest background `#f3f8fe`.

**Shipped 2026-12-17 (light theme page sweep):**
- Pages checked:
  - Every route: Home, Learn, three lessons (sizing, stats, leverage), Drills, Daily, Gym, Trainer, Calculator, Review (mixed, flashcards, exam), Glossary, Cheat sheet, Journal, Achievements and Account.
  - The phone More sheet.
  - Seeded progress at 1280, 820 and 360.
- Automated check at 360 on all 18 page states: no sideways scroll, no leftover dark panels, no white-on-white text. No console errors.
- Fixed:
  - The chart time axes still drew the library's default dark border; they now use the light edge colour.
  - Home stat tiles go back to two per row, because three made the labels wrap.

**Shipped 2026-12-17 (light theme, interactive-state pass):**
- Walked: quiz answers, drills feedback, flashcard flip, exam hand-in and review, a full trainer trade (entry, stop, target, result, stats), gym answer, AI tutor box, journal form with 24 seeded trades, glossary tooltip, keyboard focus. Checked at 1280 and 360.
- Honesty guardrail, warnings now calm dark gold (`.caution`, `#8a5d00`) instead of red:
  - the trainer's "needs leverage" note;
  - the calculator's margin and "liquidation before your stop" notes;
  - the trainer's "without your best 3 trades" and "all profit from one regime" notes.
- The simulator's expectancy and "fell 50%+" are no longer green; they are assumed inputs, not a proven edge.
- Flashcard "Didn't know" is an outline button, not solid red.
- Copy now says the EMA50 line is "blue", not "indigo" (trainer and gym).
- Hover feedback added on buttons, outline buttons, answer cards and links (pointer devices only). Answered right/wrong cards keep their colours.
- Glossary tooltips sit on white.
- Phone achievements are two per row.
- Print hides the sidebar gap, tab bar and save bars, and turns the blue page banner white.

**Shipped 2026-12-17 (light theme, lesson sweep):**
- Automated check of all 55 lessons at 360: no text under 3:1 contrast, no leftover dark SVG colours, no sideways scroll.
- Sandbox exercises (sizing, leverage, volatility sizing): from 900px up, the price ruler sits beside the result tiles, so the card no longer has an empty right half.
- Stat tiles use `auto-fit`, so they fill their row instead of leaving empty tracks.
- Checked at 820: journal, trainer, learn. Unknown routes fall back to Home and Learn, as intended.

**Shipped 2026-12-17 (light theme, phone lesson tables):**
- On phones the lesson tables in styles, derivdata, expectancy, metrics, regimes and survival clipped their last column.
- Fix: smaller type (0.84rem), even column widths, tighter padding, and an edge shadow when columns hide to the right. All six now fit 360px with no hidden column.
- Also checked every chart-exercise kind on desktop (body, emafilter, fib, liq, meanrev, next, noise, ordertype, plan, rr, rsi, sweep, swinghigh, swinglow, trend, volume, wick).

**Shipped 2026-12-17 (phone touch targets):**
- Tap-size audit at 360 across 15 pages.
- Inputs and selects were 36–38px tall; on phones they are now at least 44px.
- Home's "How the gates work" link has a taller tap area.
- The trainer chart on phones is 52vh (was 55vh). Long and Short now stay above the tab bar even when the "Last close · ATR · risk" line wraps (worst case 671px vs the tab bar at 681).
- Tried and dropped: taller disclosure toggles on phones, because they pushed the trainer buttons under the tab bar.

**Shipped 2026-12-17 (cache-bust the light brand art):**
- Cloudflare's edge kept serving the old dark `hero.svg` (`cf-cache-status: HIT`, 4h max-age), although the origin had the new file.
- PageHero art, the Home hero and the background candles now load with `?v=light`, so the edge fetches them fresh.
- Not fixed: in the in-app test browser the live site's service worker failed to register with "unknown error when fetching the script". curl gets sw.js as 200 `text/javascript` and `node --check` passes, so this is probably that browser or Cloudflare, not the code.

**Shipped 2026-12-17 (account pages):**
- Checked logged in and logged out with a throwaway local test account (removed from the local dev DB afterwards).
- The Account page now uses the blue page banner like every other page, in both the "Log in" and "Account" states.
- "Change password" and "Delete account" now sit side by side from 900px up, instead of two narrow cards with an empty right half.
- Bug fix: Home's intro card no longer says "Create a free account" when you are already logged in.
- Service worker: the in-app test browser also fails to register squoosh.app's service worker with the same error, so the live failure seen earlier is that browser's limit, not a Tradeticum bug. Locally the worker registers fine.

**Shipped 2026-12-17 (accessibility pass):**
- Swept 17 pages for unnamed buttons and links, images without alt, unlabelled fields, heading order and h1 count. Only problem found: every lesson jumped from the page h1 straight to h3.
- Fix: lesson sections render as h2 at display time. The lesson data is unchanged and the exercise slots still count `<h3` in the source; the look is unchanged.
- New "Skip to content" link, the first Tab stop on every page, so keyboard users skip the 14 sidebar links. `main` has `id="main"`.
- Checked:
  - The phone More sheet takes focus when opened; Escape closes it and returns focus to the button.
  - Home with full progress seeded (55/55 lessons, 130 trainer trades, 30 paper trades, 120-day heatmap), at 1280 and 360.

**Shipped 2026-12-17 (empty and failure states):**
- Empty states read fine in a fresh browser: journal, review, trainer stats, gym.
- Bug fix: `loadCandles()` cached a failed fetch for good, so after one network blip "New chart" in exercises could never recover without a full reload. A failed load is now forgotten, so the next try fetches again.
- The trainer's data error is calm muted text ("check your connection") with a "Try again" button, instead of a bare red line.
- Checked, no change needed:
  - Reduced motion already turns off transitions and smooth scrolling.
  - Page weight: main bundle about 150KB compressed (mostly lesson text), fonts 70KB.

**Shipped 2026-12-17 (print, 320px, large text):**
- Print emulation of cheat sheet and a lesson: clean (no nav, white hero, cards intact).
- 320px sweep of 17 pages: no sideways scroll.
- Large-text sweep (root font 150% at 360px) found sideways scroll on Home stat tiles, the stats-lesson toggle, and Achievements. Fix: phone stat and badge grids use `auto-fit, minmax(min(100%, 8.5rem), 1fr)`, so they fall to one column when text is big and stay two columns at normal size (even 320). Grid cells may shrink (`min-width:0`), toggle labels may wrap, and headings break with hyphens instead of overflowing.
