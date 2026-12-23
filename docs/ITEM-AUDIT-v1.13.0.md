# AEGIS v1.13.0 · Audit of the six new modules, three quiz questions and the corrected lessons

**Scope:** the reading, guess and its explanations, gate, hints and drills of the six new modules; three new quiz questions; the six plain lessons as corrected, and the corrected 3-2-1 quiz explanation.
**Method:** answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (told to read as a novice, a practitioner and an instructor) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing leaks at HIGH. Quiz explanations and plain lessons were opened only after the answers were written. A few reviewers then shortened free-recall answers to fit the word limit.

| Round | Scope | Result |
|---|---|---|
| 1 | all six, the quiz and the plain lessons | Every scored answer matched. 3 items rated HIGH, and 5 hints failed |
| 2 | all six, the quiz and the plain lessons | Every scored answer matched. 1 hint failed. No item rated HIGH |
| 3 | the four modules changed after round 2 | Unanimous. Two gates rated MED, covered below |

Every shipped module, quiz question and lesson is word for word what its last round saw. Backups and subjects and objects passed in round 2 and did not change after it.

## Changed because of the review

| Topic | Round | Problem | Change |
|---|---|---|---|
| Subjects and objects | 1 | The gate could be solved by layout: rules were whole sentences, and subjects always came first | Every line now marks a short part, and half the sentences are turned round |
| Backups | 1 | The 3-2-1 drill printed its own answer | The rule is described and not named |
| Backups | 1 | A drill line for differential also described a full backup | All three "to restore" lines reworded |
| Backups | 1 | The gate didn't say when unplugged copies were tested, and one matched the guess | Every copy says when it was tested |
| Disaster recovery | 1, 2 | The reading held nearly the gate's own chain, and two systems could be *started* early | New example in the reading; every line says "will not start" |
| Business continuity | 1, 2 | Two drill options could be argued either way, and first words gave the groups away | Reworded |
| Physical and logical access | 1, 2 | The word "then" marked every "both" case, and drill distractors were too easy | Reworded; three closer distractors |
| Data handling | 1, 2 | A hint gave a full recipe, and its replacement misled | Now: label each item before the document |
| Data handling | 1 | The reading overstated the law on destroying held data, and wiped a memory stick | "Serious legal consequences"; the stick is destroyed |
| Plain lessons | 1 | The backups lesson said a copy must be unreachable, which is wrong for unchangeable storage | "Offline or impossible to change" |

## Kept

- **Disaster recovery gate (MED):** the question states every dependency, so it can be solved by logic. The brief asks for exactly one order that follows from stated facts. Importance is still the trap: the most important system starts last.
- **Physical and logical gate (MED):** words such as "lock" and "password" point to a group. The "both" cases still have to be read to the end.
- **Subjects and objects gate (LOW):** "policy", "setting" and "permission" sound like rules. The six other lines need the idea.
- **Plain lessons (LOW):** they name recovery sites and leave out backup types, which the ARC reading teaches before the drills ask. Two older phrases were not in the approved corrections and stay: "pure liability with no upside", and "per current guidance" about AI files.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.13.0/`.
