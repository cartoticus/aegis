# AEGIS v1.12.0 · Audit of the eight new topics and nine quiz questions

**Scope:** the reading, guess and its explanations, gate, hints and drills of the eight new modules, plus the nine new quiz questions and their explanations.
**Method:** answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (told to read as a novice, a practitioner and an instructor) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing leaks at HIGH. Quiz explanations were opened only after the answers were written.

| Round | Scope | Result |
|---|---|---|
| 1 | all eight, and the quiz | Every scored answer matched. 3 free-recall items and 5 hints failed |
| 2 | all eight, and the quiz | Unanimous. Six points rated MED |
| 3 | the five modules changed after round 2 | Unanimous. Three points rated MED, all covered below |

Every shipped module is word for word what its last round saw.

## Changed because of the review

| Topic | Round | Problem | Change |
|---|---|---|---|
| Governance, risk and compliance | 1 | The worked example matched a gate task, and job titles gave the governance tasks away | Example replaced, directors now appear in all three groups |
| Governance, risk and compliance | 2 | "Risk tolerance" is a fair answer for "risk appetite" | Accepted, and named in the reading |
| Measuring effectiveness | 1, 2 | The last blank could be found by matching the word "warning", and some teams use click rates as risk indicators | Asks which line is *most clearly* a key risk indicator |
| Identity lifecycle | 1, 2 | Two hints restated the lesson, and one drill item could be a joiner or a mover | Hint rewritten, item says the person starts on Monday |
| Cloud models | 1 | The worked example matched three gate items | Example and items reworded |
| Shared responsibility | 1 | The guess explanation gave away a gate item | Explanation reworded |
| Threat actors | 1 | A paid fake invoice could read as an insider, and stolen cards lacked evidence of an outsider | Both cases reworded |
| Threat actors | 1 | Three drill items named their own user | Tails removed |
| Security testing | 2 | An item sent strange input to a supplier's site without permission | The supplier's written agreement is now stated |
| Asset lifecycle | 1, 2 | "Then check the result" marked three of the four right answers | Moved into the question |
| Quiz | 1 | One question matched a gate item, and one had absolute-sounding wrong options | Reworded |

## Kept

- **Asset lifecycle gate (MED):** the question states all three rules, so careful date reading is enough to pass. The brief asks for this, so that nothing depends on opinion. The wrong turns (new, fast, never had a fault) still test the main misconception. Inventory and disposal are tested in the drills.
- **Accepted answers (MED):** reviewers can't see the accept lists. "Tolerance", "end of life", and every spelling of sanitising are accepted.
- **Identity gate (LOW):** the worked example has the same shape as the gate, with different facts.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.12.0/`.
