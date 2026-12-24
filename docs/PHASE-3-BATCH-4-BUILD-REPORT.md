# AEGIS · Phase 3, Batch 4 Build Report (v1.14.0)

**Status: SHIPPED on 24 Dec 2026.**
**Brief:** `PHASE-3-BATCH-4-BUILD-BRIEF.md`, approved by Wayne the same day, decisions A to D as recommended.
**Commit:** `2939975` on `main`, on top of v1.13.1.
**Deploy:** Pages run `51511154081`, green on 24 Dec 2026. Every live file was compared with the commit and is identical.

## What changed

- **Every topic on the CC outline now has the full ARC loop.** The last nine: the OSI model, core protocols, network hardware, firewalls, VPNs, Zero Trust, wireless security, embedded systems, and defense in depth. ARC covers 41 of 50 topics. The other nine are Beyond the CC.
- **Three of them are new to AEGIS:** wireless, embedded systems and defense in depth. The "not in AEGIS yet" box is gone.
- **Firewalls, VPNs and Zero Trust have a lesson for the first time.** With ARC off, 23 topics now open their reading from Learn ›.
- **Six wait for an earlier topic**, as approved.
- **Readiness falls for some learners.** Domain 4 went from 9 topics to 12. With all nine ticked it loses 17 or 18 points, and overall readiness 3 or 4, depending on rounding. No other domain moves, and What's New says why.
- **The four approved corrections are in**: Zero Trust and ZTNA, TLS and the OSI layers, ports as a convention, and what a firewall doesn't see.
- **Eight new Domain 4 quiz questions and five glossary terms** (ZTNA, WPA3, evil twin, OT, PLC).
- **19 sources added** to the registry, now 1.5.0. IANA's port list counts as Tier B (decision D).

## Where the build differs from the brief

| Brief | Built | Why |
|---|---|---|
| VPN guess: is a plain page protected all the way? | Can an infected laptop reach the office through the VPN? | The review found that the first guess gave away part of the gate. The same idea is now a quiz question |
| Embedded guess: install the pump update tonight? | Is it safe to run an office scan on a factory's machines? | Same reason |
| Four corrections | A few more sentences in the same three lessons | Reviewers found that the protocols lesson never named POP3, IMAP or SFTP, which the gate asks about, and that VLAN was not explained |
| Read each document itself | Read as saved copies, by section and in summary | This environment's network settings do not allow the NIST, CISA and NSA sites directly |

## Checks

| Check | Result |
|---|---|
| Blind review, 5 rounds, 3 cooperative and 1 hostile | Last round unanimous: `docs/ITEM-AUDIT-v1.14.0.md` |
| Module probe (schema, V1 to V15, live scoring) | 1,623 passed, 41 modules |
| Module seam and offline | 36 passed |
| ARC loop | 252 passed |
| Step A | 103 passed |
| Phases 2 and 3 modules, with the firewall and Zero Trust keys worked out from their rules | 1,433 passed |
| Engine issues | 212 passed |
| Guess first and status page | 1,440 passed |
| Outline, saves, readings and corrections | 621 passed |
| Phone and desktop widths | 1,595 passed |
| FSRS-6 oracle, ARC release, version labels | 160, 7, all agree |
| Going back to v1.13.1 and forward again | 27 passed |
| Planted faults | 211 of 211 caught, see below |

**About the fault run.** The full run caught 208. The other three were older faults that need a topic listed as missing, and since this release there is none. The test now makes its own example, one fault was repointed, and all three are caught. Partway through, four suites were set to stop at their first failed check, in a scratch copy only, to save time. The same copies pass in full on the unbroken app.

## Known and open

- **Not checked on a real phone.** v1.8.0 to v1.14.0 have been tested only in a browser at phone widths, apart from the Cert Map.
- The Zero Trust and wireless gates state their rules in full, so careful reading goes a long way. The brief asks for that.
- With 41 topics, three overdue reviews will pause new material more often.
- A learner who starts with Domain 4 finds that the VPN topic waits for encryption in Domain 5. The status page names it.
- NIST SP 800-82 Rev. 4 is a draft. Check the embedded systems topic when it becomes final.
- Carried over: the CIA triad lesson does not mention data theft in ransomware; the encryption reading does not mention certificates; the Ethics tab preamble is close to ISC2's wording.

## Next

The AI Security section: five topics, approved by Wayne on 23 Dec 2026 (Part 2 of `AI-SECURITY-AND-SY0-801-BRIEF.md`). They never count toward CC readiness.
