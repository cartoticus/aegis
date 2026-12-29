# AEGIS v1.20.0 · Audit of the four new topics, eight quiz questions and eighteen glossary terms

**Scope:** the reading, guess and its explanations, gate, hints and drills of the four new modules; eight quiz questions for Security+ Topics; eighteen glossary entries. Then the Security+ map.
**Method:** as for v1.19.0. Answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (a well-prepared learner, a beginner who reads English as a second language, and a specialist in vulnerability management, digital identity and automation) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing is rated HIGH.

| Round | Result |
|---|---|
| 1 | Every scored answer matched. 3 hints failed. 1 item rated HIGH, 6 rated MED |
| 2 | Every scored answer matched. 2 hints failed. 2 items rated MED |
| 3 | Every scored answer matched. 1 hint and 1 recall prompt failed. 2 items rated MED |
| 4 | Every scored answer matched. 1 recall prompt failed. Nothing above LOW |
| 5 | Unanimous. 1 item rated MED, by the hostile reviewer only |

A script-made task file shows no difference between the text of round 5 and the shipped text.

## Changed because of the review

| Where | Round | Problem | Change |
|---|---|---|---|
| Automation drill | 1 | **HIGH:** "run it at night" was a wrong option, but a quiet hour is a normal choice for a change | Option replaced. In round 3, careless-sounding wrong options were replaced by harmless measures that don't limit damage |
| All four guesses | 1, 3 | Two repeated a gate case, and the right answer was always the third option | New cases, new positions |
| Single sign-on gate and lesson | 1, 2, 3 | Cases copied the worked example, and permission words gave the third group away | Six cases replaced. The example now also ends open sessions and app permissions |
| Passkeys gate | 1, 2 | The descriptions of the groups didn't cover recovery, and one case could be read two ways | Descriptions rewritten, three cases replaced |
| Scoring lesson | 1 to 4 | It left out false alarms and missed flaws, and that the KEV list isn't complete. Two dated statements were worded too strongly | Added and corrected |
| Automation lesson | 1 | The repaired script would have repeated its own mistake | It now refuses strange prices, and a person buys a test ticket |
| Hints | 1, 2, 3 | Five restated the groups or pushed learners the wrong way | Rewritten |
| Glossary | 1, 2 | Seven examples gave away gate cases | New examples |
| Quiz 2 to 7 | 1 to 3 | Weak wrong options. "For certain" was too strong for an app's token | Reworded |

## Kept

- **Automation gate (MED, hostile reviewer only):** it is the easiest of the four, and it tests the four jobs, not the guardrails. Two drills test the guardrails.
- **Scoring gate:** its rules stand in the question, so careful readers can solve much of it without the lesson. The brief asked for this. The lesson is needed to know what the KEV catalog shows.

## The Security+ map

Two reviewers rated the four objectives that the new topics touch, from the readings, without seeing the proposal. A hostile third rated before opening the proposal. The lowest level stands.

| Objective | v1.19.0 | Proposed | Reviewer 1 | Reviewer 2 | Hostile | Shipped |
|---|---|---|---|---|---|---|
| 2.1 | Partly | Mostly | Partly | Partly | Partly | **Partly** |
| 4.3 | Partly | Mostly | Mostly | Mostly | Mostly | **Mostly** |
| 4.5 | Partly | Mostly | Mostly | Mostly | Mostly | **Mostly** |
| 4.6 | Little | Partly | Mostly | Mostly | Partly | **Partly** |

The result is 8 mostly, 13 partly and 6 only a little. The proposal's "missing" lines were the weakest part, and all four were rewritten from the reviewers' lists.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.20.0/`. The map reviewers' files are not in the repo, because they name subjects from CompTIA's restricted document.
