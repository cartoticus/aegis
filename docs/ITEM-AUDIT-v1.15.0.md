# AEGIS v1.15.0 · Audit of the five AI Security modules, eight quiz questions and twelve glossary terms

**Scope:** the reading, guess and its explanations, gate, hints and drills of the five new modules; eight quiz questions; twelve glossary entries.
**Method:** answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (a well-prepared learner, a beginner, and a security and AI governance specialist) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing is rated HIGH. Quiz explanations and glossary entries were opened only after the answers were written.

| Round | Result |
|---|---|
| 1 | Every scored answer matched. 3 hints and 1 free-recall keyword list failed. 7 items rated MED. 2 glossary examples rated HIGH |
| 2 | Unanimous. 1 item rated MED |
| 3 | Unanimous. All 33 items marked CLEAN by all four reviewers, none above LOW |

## Changed because of the review

| Where | Round | Problem | Change |
|---|---|---|---|
| Glossary: bias, data poisoning, prompt injection, jailbreaking | 1 | The examples were nearly the gate's own cases | New examples. "Model poisoning" is no longer another name for data poisoning, because it often means tampering with the model itself |
| All five guesses | 1 | The right answer was always B | Moved around |
| Attacks gate | 1 | One case was nearly the worked example | Replaced |
| Data gate | 1 | Two cases were the lesson's own examples | Replaced |
| Agents gate and lesson | 1, 2 | The worked example solved the same checklist. Four wrong options gave an excuse and no right one did | A new example, in which a team works out which limit failed. The excuses are gone |
| Defense gate | 1 | A one-time code is not covered by the policy, and wording alone separated the groups | One case replaced; the sentences are built in different ways |
| Risk gate and lesson | 1 | Five tasks repeated the lesson's phrases | Tasks and lesson reworded |
| Hints: data, agents, risk | 1, 2 | Two misled and one only repeated the lesson | Rewritten |
| Free recall on deepfakes | 1 | One good answer found only 4 of 8 words | New word list, taken from what the four answers had in common |
| Quiz 2 and 5 | 1 | The wrong options were not believable | Rewritten |
| Lessons | 2 | A few sentences were too absolute | Softened |

After round 3, two sentences gained a word that reviewers had asked for ("deliberately", "customer's"), and the first two options of one quiz question changed places. A script-made task file shows no other difference from round 3.

## Kept

- **Defense gate (LOW):** the three rules are printed in full, so careful reading solves it. The approved brief asks for that.
- **Risk gate (LOW):** the three "govern" tasks don't name the scheduling tool. That is the taught difference: govern is about all systems.
- **"A newer version exists as a draft" (LOW):** reviewers could not check this without the web. NIST's page was read on 24 Dec 2026 and confirms it.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.15.0/`.
