# AEGIS v1.9.0 · Audit of the guess questions and explanations

**Scope:** the `prequestion` of all 11 modules (`prompt`, `options`, and the new `answer`, `why`, `why_not`) and the new `gate.revisit` lines. Gate and drill items did not change.
**Method:** answer-key-free task files. Each round used three independent cooperative reviewers, who answered every guess without the key, and one hostile reviewer, who had the module readings, gate items and explanations and tried to break them. Reviewers were AI models, fresh each round.

| Round | Cooperative reviewers vs the key | Hostile reviewer |
|---|---|---|
| 1 | 33 of 33 answers match | 1 HIGH, several MED and LOW |
| 2 | 33 of 33 answers match | No wrong key, false statement or leak. 2 MED overlaps kept, 1 LOW fixed |

## Fixed after round 1

| Module | Severity | Problem | Change |
|---|---|---|---|
| Risk | HIGH | "Only if the insurer requires security controls" can be argued to be right | Option is now "Only if the insurance covers the full cost" |
| Control types | MED | The explanation for "Detective" was loose | Reworded |
| Code of ethics | MED | The question never said which standard to judge by | Prompt now names a security professional's code of ethics; two options reworded |
| Security awareness | MED | More than one option makes a password "harder" to guess | Prompt now asks which does the most; the note on timed changes was reworded |
| CIA, incident response, least privilege, subnetting, governance | LOW | Small wording points | Reworded. Subnetting now says IPv4, governance now says VPN |

The governance guess was replaced before round 1, because the old sentence was word for word a gate item. The probe now checks that no guess or explanation quotes a gate item.

## Changed after round 2, not re-reviewed

- **Authentication:** the "why" gave a code from a phone as the second factor, which can be argued over. It now says a smart card.

## Kept on purpose

- The CIA guess (ransomware) and the incident response guess (isolate first) test the same idea as a gate item. The approved brief keeps them because the reading teaches both outright before the gate.

## Outside this audit, still open

- Both hostile reviewers doubted two statements in the existing code of ethics **reading**: that only other members may report a Canon IV violation, and that the Code gives no precedence rule. Neither was changed or checked against ISC2 here.
