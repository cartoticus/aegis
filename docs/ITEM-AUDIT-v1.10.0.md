# AEGIS v1.10.0 · Audit of the seven new topics

**Scope:** the guess and its explanations, gate, hints and drills of the seven new modules (triage, RTO and RPO, separation of duties, privileged accounts, access models, hardening, encryption), plus the two Domain 1 pick-the-set drills that gained three wrong options each.
**Method:** answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (told to read as a novice, a practitioner and an instructor) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing leaks at HIGH.

| Round | Modules | Result |
|---|---|---|
| 1 | all seven, and the two Domain 1 drills | All gate, guess and drill answers matched. 1 free-recall item and 1 hint failed. Several MED notes |
| 2 | all seven | All answers matched. 1 hint failed |
| 3 | all seven | Unanimous. One MED note |
| 4 | RTO and RPO, privileged accounts, hardening, encryption (changed after round 3) | Unanimous. Nothing above LOW |

## Changed because of the review

| Module | Round | Problem | Change |
|---|---|---|---|
| Triage | 1 | Real answers to the free-recall drill matched only 5 of 8 keywords | Keywords rewritten |
| Triage | 1, 2 | Some alerts gave cues ("yet") or were open to argument under the stated rule | Alerts rewritten so the rule decides each one |
| Privileged accounts | 1, 2 | Two hints misled, one because the rule order clashed with the emergency account | Rules reordered, hints rewritten |
| Access models | 1, 2 | Wording gave the model away | Traps that cut across the three models added |
| Separation of duties | 1 | Some safe pairs could be argued over | Pairs reworded |
| Encryption | 3 | The worked example mirrored a gate item (MED) | Worked example replaced |
| RTO and RPO, privileged accounts, hardening | 3 | Small factual points: a live copy is not a backup, emergency patching, root access | Reading corrected |

## Kept, all LOW

- The encryption reading does not mention certificates or how a public key is trusted.
- "Clearance" in the access models gate is a vocabulary cue.
- One fill-in blank in encryption accepts more than one natural wording. All reviewers still gave the keyed answer.
- Some wrong options in the privileged accounts drill are easy to rule out.

## Outside this audit, still open

- Reviewers noted that the existing CIA triad lesson says ransomware is not a confidentiality attack without mentioning that many attackers also steal the data. Not changed here.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.10.0/`.
