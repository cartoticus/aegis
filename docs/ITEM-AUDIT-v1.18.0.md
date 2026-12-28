# AEGIS v1.18.0 · Audit of the five new topics, nine quiz questions and twenty-one glossary terms

**Scope:** the reading, guess and its explanations, gate, hints and drills of the five new modules; eight quiz questions for Security+ Topics and one for Beyond the CC; twenty-one glossary entries. Then the Security+ map.
**Method:** as for v1.17.0. Answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (a well-prepared learner, a beginner who reads English as a second language, and a network, endpoint and email security specialist) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing is rated HIGH. Quiz explanations and glossary entries were opened only after the answers were written.

| Round | Result |
|---|---|
| 1 | Every scored answer matched. 3 hints failed. 8 items rated MED |
| 2 | Every scored answer matched. 1 hint failed. 3 items rated MED |
| 3 | Unanimous. 3 items rated MED |
| 4 | Unanimous. 3 items rated MED, by the hostile reviewer only |

Nothing was rated HIGH in any round. A script-made task file shows no difference between round 4 and the shipped text.

## Changed because of the review

| Where | Round | Problem | Change |
|---|---|---|---|
| Network access gate | 1 | The rules depend on a company certificate, and no case said who has one | The prompt says that every company device has one and no other device does |
| Network access hint | 1 | "Take it as fine" also covered the certificate, and led to three wrong answers | Rewritten |
| Ways in gate and hint | 1 | A watering hole also begins with somebody else's site, so "Supplier" fitted its wording | The group now names a company or maker that the victim depends on. The hint is new |
| Weaknesses lesson | 1 | The example ruled out shadow IT by looking at payments, but the lesson says that such tools are often free | The team asks the departments and looks at the sites that are used |
| Glossary: honeytoken, honeypot | 1 | They listed honeyfile and honeynet as other names, but the lesson keeps them apart | Corrected |
| Glossary and lesson: DMARC | 1, 3 | It said that DMARC stops forged mail, without the condition that the owner asks for refusal | Corrected |
| Email lesson | 1 | "Most leaks are accidents" is disputed | "Many leaks" |
| Device drill | 1, 2, 3 | Two right answers weren't taught, the question didn't state its purpose, and one step came before the loss | Taught in the lesson, and the question says what counts |
| Device gate | 2 | One case didn't say where the program was started from | Added, with a sentence for facts that a case doesn't mention |
| Lesson on phones | 2 | Sideloading was said to remove the phone's own protection. It skips the store's checks | Corrected |
| Several cases in four gates | 1, 2, 3 | They repeated the lesson's own examples | Replaced |
| Quiz 5, 6 and 9 explanations | 1 | Each claimed a little too much | Corrected |

## Kept

- **Device gate and network access gate (MED, hostile reviewer only):** all rules stand in the prompt, so a careful reader could pass without the lesson, and first match wins, as for firewall rules. The brief asks for such policy gates, because a script can then work out every answer. The guess, the drills and the recall test the lesson's ideas.
- **Ways in gate, the watering hole case (MED, hostile reviewer; LOW, two others):** all four reviewers chose Browser, and the group's own text says "visits a site as usual".
- **First hint of the email gate:** the hostile reviewer thinks that it pushes the three decoy cases toward data loss prevention. The other three judged it helpful.
- **Blanks (LOW):** reviewers asked for "802.1X" and "TACACS" to be accepted. They are.

## The Security+ map

Two reviewers rated the seven objectives that the new topics could touch, from the readings, without seeing the proposal. A hostile third made its own rating before it opened the proposal, and also looked at the other entries. Where they disagreed, the lowest level stands.

| Objective | v1.17.0 | Proposed | Reviewer 1 | Reviewer 2 | Hostile | Shipped |
|---|---|---|---|---|---|---|
| 2.3 | Little | Mostly | Partly | Mostly | Partly | **Partly** |
| 2.4 | Partly | Mostly | Partly | Mostly | Mostly | Partly |
| 2.5 | Mostly | Mostly | Mostly | Mostly | Mostly | Mostly |
| 3.2 | Partly | Partly | Partly | Partly | Partly | Partly |
| 4.1 | Little | Partly | Mostly | Mostly | Partly | **Partly** |
| 5.3 | Little | Little | Little | Little | Little | Little |
| 5.6 | Little | Little | Little | Little | Little | Little |

The result is 4 mostly, 14 partly and 9 only a little. The review also added topics to 2.3, 2.5, 3.2, 3.3 and 5.6, and made the "missing" lines of 2.3, 2.4, 2.5, 4.1 and 5.6 more exact.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.18.0/`. The map reviewers' files are not in the repo, because they name subjects from CompTIA's restricted document.
