# AEGIS v1.19.0 · Audit of the four new topics, seven quiz questions and sixteen glossary terms

**Scope:** the reading, guess and its explanations, gate, hints and drills of the four new modules; six quiz questions for Security+ Topics and one for Beyond the CC; sixteen glossary entries. Then the Security+ map.
**Method:** as for v1.18.0. Answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (a well-prepared learner, a beginner who reads English as a second language, and a specialist in monitoring, packet analysis and forensics) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing is rated HIGH.

| Round | Result |
|---|---|
| 1 | Every scored answer matched. 1 hint and 1 recall prompt failed. 5 items rated MED |
| 2 | Unanimous. 2 items rated MED |
| 3 | Every scored answer matched. 1 hint failed. 1 item rated MED |
| 4 | Unanimous. 1 item rated MED, by the hostile reviewer only |
| 5 | Unanimous. 1 item rated MED, by the hostile reviewer only |
| 6 | Packet analysis only, after its example was shortened for phones. Unanimous, nothing above LOW |

Nothing was rated HIGH in any round. In round 1, the beginner opened the quiz explanations and the glossary before answering, and said so. Later rounds told the reviewers to write their answers first. A script-made task file shows no difference between the reviewed text and the shipped text: round 5 for three topics, the quiz and the glossary, and round 6 for packet analysis.

## Changed because of the review

| Where | Round | Problem | Change |
|---|---|---|---|
| Evidence gate | 2 | Sorting the printed figures gave the right order, so nothing had to be worked out | New times. The printed figures now lead to a wrong order, and a test checks that |
| Packet gate and lesson | 1, 2 | A VPN between offices often begins at the router, so the report could be readable at the place of recording | The VPN runs on the computer. The lesson says that the place where it begins matters |
| Packet lesson | 1 | It left out that the first encrypted-connection message can show the site's name, and it was too sure about what an RST proves | Corrected |
| Packet hint 2 | 1 | Its test sent two readable cases to "hidden" | Rewritten |
| Monitoring gate | 1 to 4 | Cases repeated the lesson's examples or each other, or a program's own log could have answered them | Six cases replaced. The lesson has a new worked example |
| Monitoring hint 2 | 3 | It repeated the question | Rewritten |
| Records gate | 1 to 3 | Cases could be matched by words, or asked who a person was, which no record can prove | Reworded |
| Evidence lesson | 1 to 3 | It called everything that fades "volatile", and its example switched a computer off without a word about encrypted disks | Corrected |
| Glossary | 1 | Two examples gave away gate cases. "Agentless" was listed as another name for agent | Corrected |
| Quiz 1, 3, 4, 6 and 7 | 1, 2, 4 | Weak wrong options, repeated words, or too certain an explanation | Corrected |

## Kept

- **Monitoring gate (MED, hostile reviewer only):** some cases contain words such as "right now", which also fit the group's description. All four reviewers sorted every case correctly, and the three others judged the item clean.
- **Monitoring hint 2 (leak MED, one reviewer):** it splits the four sources into two pairs. The learner still has to choose.
- **Evidence gate:** the times stand in the question, so it can be solved with care and without the lesson. The brief asked for this, because published orders for collecting evidence differ in detail.

## The Security+ map

Two reviewers rated the four objectives that the new topics could touch, from the readings, without seeing the proposal. A hostile third made its own rating before it opened the proposal. Where they disagreed, the lowest level stands.

| Objective | v1.18.0 | Proposed | Reviewer 1 | Reviewer 2 | Hostile | Shipped |
|---|---|---|---|---|---|---|
| 2.5 | Mostly | Mostly | Mostly | Mostly | Mostly | Mostly |
| 4.4 | Little | Partly | Mostly | Mostly | Mostly | **Mostly** |
| 4.7 | Partly | Mostly | Partly | Partly | Mostly | **Partly** |
| 4.8 | Little | Partly | Mostly | Mostly | Mostly | **Mostly** |

The proposal was the author's and doesn't count as a rating. Two reviewers called 4.8 a close decision. The result is 6 mostly, 14 partly and 7 only a little. The "missing" lines of all four objectives were made more exact.

Two topics under 4.4, device protection and email and data checks, were added after the rating, because they teach antivirus tools and data loss prevention. The hostile reviewer also doubted topics listed under 1.2, 1.3 and 2.6. The reviewers didn't have the subjects of those objectives, so these rows wait for the next map review.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.19.0/`. The map reviewers' files are not in the repo, because they name subjects from CompTIA's restricted document.
