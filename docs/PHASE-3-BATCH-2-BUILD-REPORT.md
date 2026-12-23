# AEGIS · Phase 3, Batch 2 Build Report (v1.12.0)

**Status: SHIPPED on 23 Dec 2026.**
**Brief:** `PHASE-3-BATCH-2-BUILD-BRIEF.md`, approved by Wayne the same day, decisions A to D as recommended.
**Commit:** `1b22980` on `main`.
**Deploy:** Pages run `51431951569` green on 23 Dec 2026. All 35 live files checked (app, service worker, modules, engine) match the commit.

## What changed

- **Eight exam topics that were missing now exist**, each with the full ARC loop: governance, risk and compliance; measuring effectiveness; identity lifecycle; cloud models; shared responsibility; threat actors and intelligence; security testing; asset lifecycle. ARC covers 26 of 47 topics.
- **Five of them wait for an earlier topic**, as approved.
- **With ARC off, every ARC topic can be read.** Learn › fetches that one reading when tapped. It shows no guess, gate or answer, and records only the learner's own tick. If the download fails it says so and ticks nothing.
- **Nine new quiz questions**, one per topic and one for triage.
- **Three exam topics are still missing**, all in Domain 4: wireless, embedded systems, defense in depth.

**Readiness falls for learners who had ticked topics in Domains 2 to 5.** With every old topic, drill and quiz done, those domains go from 100% to 80%, 90%, 84% and 77%. Domain 1 stays the same. What's New says so.

## Where the build differs from the brief

| Brief | Built | Why |
|---|---|---|
| 15 topics have no plain lesson | **17** got the Learn button | Incident response and logging also had no lesson. The brief's count was wrong; the approved rule covers them |
| CISA BOD 26-02 as a source for asset lifecycle | Not cited. `nist-sp800-40r4` used instead | CISA's site refused every request from the build machine, so the directive could not be read. The rule is to read a source before using it |
| A second, non-NIST source for metrics | Not found. Three NIST documents are cited | NIST SP 800-55 (December 2024) covers the topic in full |

The motives of the four attacker kinds were also checked against the Canadian Centre for Cyber Security's introduction to the threat environment. It is not cited, because the approved source tiers do not cover it. NIST SP 800-150 and 800-115 were read as extracts, not cover to cover.

## Checks

| Check | Result |
|---|---|
| Blind review, 3 rounds, 3 cooperative and 1 hostile | Last two rounds unanimous: `docs/ITEM-AUDIT-v1.12.0.md` |
| Module probe (schema, rules, live scoring), 26 modules | 1,036 passed |
| Loading and offline | 36 |
| Full loop, first module | 192 |
| Meters, Today card, overdue rule | 103 |
| Domains 2 to 5 modules, every gate right and wrong | 841 |
| Engine issues | 212 |
| Guesses and status page | 1,003 |
| Outline, v1.10.0 and v1.11.0 saves, readings with ARC off | 396 |
| Interface, 300 to 1280 px | 990 |
| ARC release files, FSRS-6 | 7 and 160 |
| Rollback to v1.11.0 and forward again | 27 |
| Planted faults | 165 of 165 caught, 19 of them new |

One old check failed in the final run and was corrected. It used the governance module as an example of one that nothing depends on, and the new GRC topic now depends on it. It uses the code of ethics module instead.

The outline suite now compares against both v1.10.0 and v1.11.0 from git history.

## Known and open

- **Not checked on a real phone.** v1.8.0 to v1.12.0 have been tested only in a browser at phone widths.
- The asset lifecycle gate can be passed by careful date reading, because the brief asks for rules stated in full. The drills test disposal and the inventory.
- With 26 topics, three overdue reviews will pause new material more often.
- Carried over: the CIA triad lesson does not mention data theft in ransomware; the encryption reading does not mention certificates; the Ethics tab preamble is close to ISC2's wording.

## Next

Batch 3: ARC modules for the six topics that have only a plain lesson. It needs a brief and Wayne's approval first.
