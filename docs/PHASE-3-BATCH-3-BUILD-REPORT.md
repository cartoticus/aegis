# AEGIS · Phase 3, Batch 3 Build Report (v1.13.0)

**Status: SHIPPED on 23 Dec 2026.**
**Brief:** `PHASE-3-BATCH-3-BUILD-BRIEF.md`, approved by Wayne the same day, decisions A to D as recommended.
**Commit:** `e72a833` on `main`.
**Deploy:** Pages run `51447101083` green. All 44 live files checked are byte-identical to the repo, and the live `sw.js` reads `aegis-v1.13.0`.

## What changed

- **Six topics that had only a plain lesson now have the full ARC loop:** business continuity, disaster recovery, backups, subjects and objects, physical and logical access, data handling. ARC covers 32 of 47 topics.
- **Two of them wait for an earlier topic:** disaster recovery for RTO and RPO, and physical and logical access for control types.
- **The plain lessons stay**, and with ARC off they open as before. With ARC on, Learn › asks the guess and then opens the plain lesson, so each lesson now answers its guess.
- **The four approved corrections are in.** A backup does not undo a theft. 3-2-1 alone does not stop ransomware. Cameras record but stop nobody. A legal hold pauses destruction, and the way to wipe depends on the disk.
- **Three new quiz questions**, for Domains 2, 3 and 5.
- **Readiness does not move for anyone.** Tests compare the same saves with v1.12.0. v1.12.1 (Security+ SY0-801) shipped while this was being built and was merged in first.

On the CC outline, only networking topics are left without ARC.

## Where the build differs from the brief

| Brief | Built | Why |
|---|---|---|
| Four corrections | A few more sentences changed | Each lesson has to answer its guess, and the review found that the backups lesson was wrong about unchangeable storage |
| Backup types from the listed sources | An AWS page added for full, incremental and differential | None of the listed sources defines all three. It is a vendor page, paraphrased only |
| Read each document itself | Read as saved copies, by section and in summary | This environment's network settings do not allow the NIST, CISA and FEMA sites directly. NIST SP 800-53 controls were read on sites that reproduce them |
| A non-NIST second source for subjects and objects | CIS Control 3, for access lists | It supports the rules, not the words subject and object. Those rest on NIST |

The rule that a legal hold stops scheduled destruction was checked against the US National Archives. It is not cited, because the approved source list does not cover it.

## Checks

| Check | Result |
|---|---|
| Blind review, 3 rounds, 3 cooperative and 1 hostile | Last round unanimous: `docs/ITEM-AUDIT-v1.13.0.md` |
| Module probe (schema, V1 to V15, live scoring) | 1,272 passed, 32 modules |
| Release 7, FSRS 160, seam 36, ARC loop 216, Step A 103, engine issues 212 | All passed |
| Phase 2 and 3 gates 1,066, guess and status 1,214, outline 474, mobile UI 1,230 | All passed |
| Rollback to v1.12.1 and forward again | 27 passed |
| Planted faults | 184 of 184 caught, 12 of them new (Z1a to Z8). 127 ran on v1.13.0 before v1.12.1 was merged in, the other 57 on the shipped files, including all 12 new ones and the 7 from v1.12.1 |

Three old checks changed because the facts they name changed: the number of ARC topics that have a plain lesson, the wording of the corrected lessons, and an example module that another topic now depends on.

## Known and open

- **Not checked on a real phone.** v1.8.0 to v1.13.0 have been tested only in a browser at phone widths.
- The disaster recovery gate can be solved by logic, because the question states every dependency. The brief asks for that.
- With 32 topics, three overdue reviews will pause new material more often.
- Two older phrases in plain lessons were noticed and left: "pure liability with no upside" (data handling) and "per current guidance" (backups).
- Carried over: the CIA triad lesson does not mention data theft in ransomware; the encryption reading does not mention certificates; the Ethics tab preamble is close to ISC2's wording.

## Next

Batch 4: nine networking topics, including the three that are still missing (wireless, embedded systems, defense in depth). It needs a brief and Wayne's approval first.
