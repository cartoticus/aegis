# AEGIS v1.17.0 · Audit of the four attack topics, eight quiz questions and eighteen glossary terms

**Scope:** the reading, guess and its explanations, gate, hints and drills of the four new modules; eight quiz questions; eighteen glossary entries. Then the Security+ map.
**Method:** answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (a well-prepared learner, a beginner who reads English as a second language, and an incident response and application security specialist) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing is rated HIGH. Quiz explanations and glossary entries were opened only after the answers were written.

| Round | Result |
|---|---|
| 1 | Every scored answer matched. 2 hints failed. 9 items rated MED |
| 2 | Every scored answer matched. 1 hint failed. 4 items rated MED |
| 3 | Unanimous. 3 items rated MED |
| 4 | Unanimous. 1 item rated MED, by the hostile reviewer only |

Nothing was rated HIGH in any round. A script-made task file shows no difference between round 4 and the shipped text.

## Changed because of the review

| Where | Round | Problem | Change |
|---|---|---|---|
| Accounts lesson | 1, 2 | It said to end the sessions and change the password after a theft, but not to use a clean computer when malware took the cookie. The new password would be stolen too | Added to the lesson, the worked example and the quiz explanation |
| Malware lesson | 1 | The example restored files without cleaning the infected computer | Added |
| Network lesson | 1 | A drill needed HSTS, a VPN and signed updates, which the lesson didn't teach | Taught in three sentences |
| Quiz 7 explanation | 1 | It said guessing shows many failures on each account. Password spraying doesn't | Corrected |
| Web gate | 1 | The word "script" appeared only in the cross-site scripting cases | Cases describe the effect instead |
| Malware gate | 1 | All trojan cases ended with "no other computer" | Rewritten |
| Several cases in all four gates | 1, 2, 3 | They repeated the lesson's own examples | Replaced |
| Network gate and guess | 3 | One case was the guess question again | Replaced |
| Hints: malware, web, accounts | 1, 2, 3 | Two listed the groups in other words, one pointed the wrong way for one case | Rewritten |
| Network drill | 2 | "Protects your laptop" also fitted a virus scan | The question now asks what spoils reading or changing the traffic |
| Glossary: virus, logic bomb, rootkit, MFA fatigue, session hijacking | 1, 2 | Examples close to a gate case, or a claim that was too absolute | Reworded. "Time bomb" is no longer another name for logic bomb, because it is only one kind |

## Kept

- **Malware gate (MED, hostile reviewer only):** the three trojan cases all have "install" or a useful program in them. That is what a trojan is. The other three reviewers marked the gate CLEAN.
- **Session cookie blank (LOW):** reviewers asked for "token" to be accepted. It is, as are "distributed" and "reflection" in the network blanks. The reviewers can't see the accepted answers.
- **Web repair drill (LOW):** three repairs are close to the lesson's sentences. It is a drill, not the gate.

## The Security+ map

Two reviewers rated the seven objectives that the new topics could touch, from the readings, without seeing the proposal. A hostile third saw it, and also looked at the other 20 entries. Where they disagreed, the lowest level stands.

| Objective | v1.16.0 | Proposed | Reviewer 1 | Reviewer 2 | Hostile | Shipped |
|---|---|---|---|---|---|---|
| 2.3 | Little | Little | Little | Little | Little | Little |
| 2.4 | Partly | Partly | Partly | Partly | Partly | Partly |
| 2.5 | Little | Partly | Mostly | Mostly | Mostly | **Mostly** |
| 2.6 | Mostly | Mostly | Mostly | Mostly | Mostly | Mostly |
| 4.1 | Little | Little | Little | Little | Little | Little |
| 4.4 | Little | Little | Partly | Partly | Little | Little |
| 4.8 | Little | Little | Little | Little | Little | Little |

The result is 4 mostly, 12 partly and 11 only a little. The review also added topics to 2.3, 2.4, 2.5, 4.4, 4.5 and 4.8, and made five "missing" lines more exact.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.17.0/`. The map reviewers' files are not in the repo, because they name subjects from CompTIA's restricted document.
