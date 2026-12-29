# Verification

No build step — AEGIS is static files. These only test.

```bash
npm install          # playwright, dev-only
npm test             # lockstep + FSRS oracle + four Playwright/content suites
npm run test:content # modules: schema · ARC semantics V1-V15 · live scoring
npm run test:seam    # fetched modules + service worker, incl. offline
npm run test:loop    # the 5-phase loop, all six modules to MASTERED
npm run test:stepa   # v1.7.0 meters, Today card, explainer, overdue gate, consolidation exits
npm run test:issues  # v1.8.1 gate attempts, shared-origin caches, select-all drills
npm run test:status  # v1.9.0 guess first, explained guesses, module status page
npm run test:outline # v1.11.0 exam outline, saved ticks, readiness, quizzes, labels
npm run test:ui      # touch vs mouse, phone vs desktop, 300px → 1280px
npm run test:fsrs    # inlined FSRS-6 vs the py-fsrs 6.3.2 oracle
npm run test:faults  # fault injection: revert each fix, require a suite to fail (FAULT_FAST=1 stops each suite at its first failed check)
```

`npm run serve` then open <http://localhost:8080>. Use a real server, not
`file://` — service workers and `fetch()` need an origin.

## What each suite is for

| suite | proves |
|---|---|
| `verify-version.mjs` | `APP_VERSION`, header badge, CHANGELOG head, `sw.js` CACHE and `package.json` all agree |
| `verify-arc-release.mjs` | (v1.8.3) the files in `arc/` are an unedited ARC release, the FSRS-6 code inlined in `index.html` is that release's copy, and every version label agrees |
| `arc-module-probe.mjs` | every module is schema-valid, ARC-legal, **and actually scorable** |
| `verify-module-seam.mjs` | the corpus loads, degrades and survives offline |
| `verify-arc-loop.mjs` | the gate gates, consolidation can't be rushed, confidence precedes feedback; §D3 (v1.7.1) keeps the risk gate's step 4 identical everywhere and submits a right and a wrong order through the real DOM |
| `verify-fsrs-oracle.mjs` | the FSRS-6 code sliced out of `index.html` matches the reference implementation |
| `verify-step-a.mjs` | the Domain-1 meters count honestly, the Today card is throttled and ranked, the explainer owns the first open, the overdue gate blocks at the locked thresholds (and only new material), the consolidation screen has exits. Toggle off = v1.6.1 dashboard, bar the v1.11.0 domain names (needs history: commit `5a2e98d`). §S9 (v1.7.1): ARC on opens on Command, ARC off on Domains, and a same-day reload shows no second Today card |
| `verify-phase2.mjs` | (v1.8.0) the five Phase 2 modules run the full loop through the real DOM with a wrong and a right gate submission each; IR reorder right/reversed; subnet SKILL fluency (in time + unhinted passes, over-time / hinted / one wrong slot fail); SOC gate scores findings never commands, gate terminal writes no `drills.terminal`, free-play SOC Terminal still clears; least-privilege extra grant fails; phishing half-classified is refused; Domain 2–5 never move a Domain 1 meter; Today card / exits / overdue gate see every module; §P10 (v1.10.0): the seven Phase 3 batch 1 modules run the same loop, triage and privileged accounts wait for the topic before them, each gate's pass mark holds at one and two misses, and the RTO/RPO key is recomputed from the prompt; (v1.12.0) the same for the eight new exam topics, five of which wait for an earlier one, and the metrics key; ARC off = v1.7.1 Range and Command, bar the v1.11.0 domain labels (needs history: commit `00f6414`). v1.13.0: only one of 120 restore orders works, and the backup key follows from the stated points. v1.14.0: the firewall key is the first rule that matches, and the Zero Trust key follows from the three stated points. v1.15.0: the five AI Security modules; AI agents waits for two topics and the page names both, each tempting extra setting fails its gate by itself, and the AI defense key follows from the three written rules. v1.17.0: the four attack topics, each of which waits for one earlier topic. v1.19.0: monitoring, records, evidence and packet analysis; the test works out when each piece of evidence is lost and compares that with the key. v1.18.0: the other five Security+ topics; three wait for two topics, and the keys of the device gate and the network access gate are worked out from their numbered rules, first match wins |
| `verify-engine-issues.mjs` | (v1.8.1) a gate attempt keeps its hints and clock across close, reopen and reload, and only submitting ends it; activating a new service worker deletes old `aegis-` caches and leaves other apps' caches on the shared origin; ticking every option on the two Domain 1 select-all drills is refused and records nothing; §E4 (v1.8.2, ARC 4.3.1): a content update never creates credit, checked from every state reached by real events, and every other transition matches the 4.3.0 engine (needs history: commit `6db604e`); §E5 (v1.8.3, ARC 4.4.0): set results count what was ticked, ticking everything never clears a set gate, and module overrides reach the engine |
| `verify-guess-status.mjs` | (v1.9.0) with ARC on no reading shows before a guess, by either route, and every answer ("Not sure" included) leads on to it; the explanation sits between guess and reading in all 11 modules; before a pass no screen names a missed question or its answer, after a pass they show, after a lapse they are hidden again; the status page changes nothing when opened; missed terms are remembered and cleared; a v1.8.3 save opens cleanly; ARC off = v1.8.3 text for all 19 lessons, bar the ethics sentences corrected in v1.9.1 (needs history: commit `df15be3`); §E (v1.9.1): the code of ethics corrections hold in the reading, Ethics tab, classic lesson and Tribunal; 300px → 1280px |
| `verify-outline.mjs` | (v1.11.0) the move to ISC2's Sep 2026 outline: every tick in a v1.10.0 save stays on its topic by name, ARC states and review dates are untouched, the approved layout holds, readiness ignores missing topics and Beyond the CC, old Domain 2–5 quiz passes stop counting, and no screen shows an old label. ARC off, the Domains page is pinned in `baseline/`; re-pin with `--write-baseline` only when it changes on purpose (needs history: commits `77c6384` and `93af406`). (v1.12.0) §V: a v1.11.0 save falls by exactly its share of new topics; §R: with ARC off, the 17 topics that have no lesson open their reading, which fetches one module, holds no guess, gate or answer, and records only the learner's tick, also when the download fails, arrives late or the phone is offline. (v1.12.1) §S: the Security+ card shows SY0-801 online and offline, the app and `outline-versions.json` agree on every certification, and a v1.12.0 copy (`1b22980`) is told to update. v1.13.1: §M, the CySA+, CCSP and CISM cards show the new exams, a v1.13.0 copy (`e72a833`) is told, CISSP turns from Upcoming to Update on 15 April 2027, and the Check for updates button lines up. v1.13.0: §X, six plain lessons that gained ARC still open with ARC off, answer their guess, carry the approved corrections, and leave readiness unchanged. v1.14.0: §Y, a v1.13.0 save keeps everything, only Domain 4 falls and by exactly the share of its three new topics, nothing is listed as missing, 23 topics open their reading with ARC off, and the four networking corrections hold. v1.15.0: §Z, no readiness number moves from what v1.14.0 (`2939975`) showed, for an empty save, a full one, or one with all of AI Security done; the Domain 1 meters stay; Beyond the CC keeps its exact markup; no AI question is in the mixed exam and no AI term says it is on the CC exam; the notes in the five domains link to the section; no reading teaches a draft. 28 topics open their reading with ARC off (v1.16.0) The Security+ map: 27 objectives at their reviewed levels, every topic link, and no number moves. v1.17.0: §U, Security+ Topics counts toward nothing, compared number for number with v1.16.0 (`bd9e1a2`), its quiz stays out of the mixed exam, its 18 terms stay out of the vocabulary share, no older term changes section, and no quiz question or glossary entry holds a tag other than plain formatting. 32 topics open their reading with ARC off. v1.19.0: §U covers eleven topics and 55 terms, the three headings and what a filter does to them, and packet analysis (`d4_7`), whose tick from v1.18.0 stays. v1.18.0: §U covered eight topics and 39 terms, and network access control, which stays in Beyond the CC: a tick from v1.17.0 (`d497599`) stays on it, and its row is the only one there that changed. 37 topics open their reading with ARC off |
| `verify-mobile-ui.mjs` | tooltips behave on touch and mouse; objective rows, the header and the Step A cards/explainer fit every width from 300px to 1280px; §6 (v1.8.0) sweeps the five Phase 2 gates, the seven v1.10.0 gates, the eight v1.12.0 gates, the six v1.13.0 gates, the nine v1.14.0 gates (the firewall rules stand under each other), the five v1.15.0 gates, the four v1.17.0 gates, the five v1.18.0 gates and the SOC gate terminal, including a focused finding with the keyboard up |
| `verify-rollback.mjs` | reverting to the previous release loses no learner data |
| `phase2-audit.mjs` | (tool, not a suite) builds the answer-key-free blind task for the Phase 2 banks, or for any modules named with `--files a,b,c` (v1.10.0), and scores reviewers' answers by the unanimity rule; records in `docs/ITEM-AUDIT-v1.8.0.md`, `docs/ITEM-AUDIT-v1.10.0.md` and `docs/ITEM-AUDIT-v1.12.0.md`, `docs/ITEM-AUDIT-v1.13.0.md`, `docs/ITEM-AUDIT-v1.14.0.md`, `docs/ITEM-AUDIT-v1.15.0.md`, `docs/ITEM-AUDIT-v1.17.0.md`, `docs/ITEM-AUDIT-v1.18.0.md`, `docs/ITEM-AUDIT-v1.19.0.md`, `docs/ITEM-AUDIT-v1.20.0.md` |

`verify-rollback.mjs` needs two checkouts. Make the old one a worktree first:

```bash
git worktree add /tmp/aegis-prev HEAD~1   # the previous release commit
npm run test:rollback
```

The third layer of the probe is the one that earns its keep: `validateSemantics`
proves a module is *legal*, never that its payload is shaped correctly for the
function that will consume it. A module can pass schema and V1–V13 and still
throw on the first learner submission.

## Hint audit

Gate hints are audited the same way as item banks: answer-key-free task files, three
independent cooperative reviewers plus one hostile reviewer, fresh each round, until
every hint is unanimous and none leaks HIGH. The v1.7.0 record is
`docs/HINT-AUDIT-v1.7.0.md`; raw task and verdict files are in `audit/hints-v1.7.0/`.

## Content QA for new modules

`arc-item-audit.mjs` and `consensus-table.mjs` score item banks against
independent blind classifiers — necessary because bucket fairness cannot be
judged by the person who wrote the answer key. See `docs/MERGED-DEFECT-LIST.md`
for the method and `audit/` for every raw answer file from the Domain 1 rounds.

```bash
npm run blind        # emits an answer-key-free task file
# hand it to 2+ independent classifiers and 1 hostile reviewer that must ALSO answer
node verification/consensus-table.mjs --key key.json --coop D.json,E.json \
  --hostile F.json --overrides verification/item-overrides.json --modules modules
```

## Fault injection

`fault-inject.mjs` copies the app to a temp dir, reverts one fix at a time in
`index.html`, and runs the suite meant to catch it. Every fault must make that
suite **fail**. An *escape* means a test asserts something the base case already
satisfies — fix the test. A *broken* fault means its pattern no longer matches
the code (the fix moved) — update the fault. Fault `C` replays the exact v1.6.0
`index.html` (commit `5abdf43`), so it needs full history, not a shallow clone.

A fault mutates `index.html` unless it names another app file as its 5th element (fault `R1` mutates a module).

**When you add a fix, add its fault.** `FAULT_JOBS` (default 3) sets parallelism.
