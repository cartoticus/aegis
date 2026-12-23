# AEGIS · Phase 3, Batch 1 Build Report (v1.10.0)

**Brief:** `claude/PHASE-3-BATCH-1-BUILD-BRIEF.md` (Project), approved by Wayne on 23 Dec 2026. **Built:** 23 Dec 2026. **Baseline:** v1.9.1, head `190abb9`. The brief named v1.9.0; the code of ethics fix shipped during the build and was brought in first.

## Ship
- **Commit `77c6384`** on `main`.
- **Pages run `51369311717`: completed, success** (2026-12-23T15:30:18Z). The live `index.html`, `sw.js` and all changed modules are byte-identical to the repo's.
- The first run, `51369197750`, failed with GitHub's known "no artifacts" error. A fresh run fixed it, with no code change.

## What changed
- **Seven new ARC topics, 18 in all:** triage and escalation, RTO and RPO, separation of duties, privileged accounts, access models, system hardening, encryption fundamentals. None had a lesson before.
- **Two topics wait for an earlier one:** triage for incident response, privileged accounts for least privilege.
- **Two Domain 1 practice sets** (CIA triad, control types) have three more wrong options each, so ticking all but one no longer counts as recalled.
- **12 new sources** in the registry, now 1.2.0. All are from NIST or CISA (one jointly with the NSA).
- **Header:** the longer version number made the logo text overlap the streak at 480px. The "ISC2-Aligned" tag now hides at 520px and below, where it used to hide at 420px.
- **Two texts corrected:** "How progress works" gives the new count, and the ARC switch in the Progress tab no longer says "Domain 1 only", which had been wrong since v1.8.0.
- Gate prompts now keep their line breaks, which the hardening baseline needs.

No engine, scoring or scheduling change. Saved progress is not affected.

## Differences from the brief
- **Hardening gate:** 5 right and 6 wrong options, not 4 and 7. It still needs an exact match.
- Sources are cited by registry id in each new module, and the probe now fails if an id is not registered. The six Domain 1 modules still cite none.

## Content review
Four rounds with four AI reviewers each: three cooperative, one hostile, none with the answer key. Rounds 3 and 4 were unanimous. Round 4 covered only the four modules changed after round 3. Record: `docs/ITEM-AUDIT-v1.10.0.md`.

## Tests
- **All suites green:** release 7, FSRS 160, probe 720, seam 36, loop 160, Step A 99, Phase 2 506, issues 212, guess and status 843, mobile UI 670. Rollback to v1.9.1 and back: 24.
- **Faults:** 132 in all, 12 of them new, and every one is caught. The full run caught 131. The one that escaped tested whether the version badge can wrap, which the header fix had made impossible; it now removes both protections and was re-run alone. The new "ARC learning mode" sentence in Progress went in during that run, so all suites were run again afterwards.
- Phone widths 300, 320, 360 and 390px were swept for all seven gates in a browser. **Not checked on a real phone.**

## Known limits
- The existing CIA triad lesson says ransomware is not a confidentiality attack and doesn't mention that many attackers also steal the data. All reviewers noticed it. Not changed.
- The encryption reading doesn't cover certificates or how a public key is trusted.
- Three overdue reviews block new topics. With 18 topics that will happen more often. Not changed, as the brief asked.
- The app still follows the October 2025 exam outline. `claude/OUTLINE-REALIGNMENT-BRIEF.md` proposes the move.
