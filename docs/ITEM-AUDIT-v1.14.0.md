# AEGIS v1.14.0 · Audit of the nine networking modules, eight quiz questions, three lessons and five glossary terms

**Scope:** the reading, guess and its explanations, gate, hints and drills of the nine new modules; eight new Domain 4 quiz questions; the OSI, protocols and hardware lessons as corrected; five new glossary entries.
**Method:** answer-key-free task files, fresh reviewers each round. Three cooperative reviewers (told to read as a novice, a practitioner and an instructor) and one hostile reviewer, who also had to answer. All reviewers were AI models. A round passes when all four match the key on every item, every hint is judged clear by all three cooperative reviewers, and nothing leaks at HIGH. Quiz explanations and plain lessons were opened only after the answers were written.

| Round | Scope | Result |
|---|---|---|
| 1 | all nine, the quiz, the lessons and the glossary | Every scored answer matched. No item rated HIGH, 3 hints failed |
| 2 | the same, after the changes | Every scored answer matched. 1 hint failed |
| 3 | six topics and one quiz question | Every scored answer matched. 2 hints failed |
| 4 | network hardware, Zero Trust, wireless, defense in depth, and the lessons | Unanimous |
| 5 | firewalls, after a small change to its example | Unanimous |

A script compared the shipped modules, quiz questions and lessons with what their last round saw. They are the same. VPNs and embedded systems passed in round 2, and the OSI model and core protocols passed every item and hint in round 3. None of the four changed afterwards.

## Changed because of the review

| Topic | Round | Problem | Change |
|---|---|---|---|
| OSI model | 1 | "Nothing is listening on the port" could also be layer 7 | Replaced by wrong sequence numbers |
| OSI model | 1 | The reading listed nearly the same attacks as the gate | It now says where the attacker has to be, and what each device can notice |
| OSI model | 1, 2 | One hint named the four groups, and its replacement pointed a line at the wrong layer | Now: separate what went wrong first from what it caused |
| Network hardware | 1, 3 | Four gate lines copied the reading, one needed the next topic, and a hint misled | Lines and hint rewritten |
| VPNs | 1 | The guess was almost the gate's own case | A new guess: can an infected laptop reach the office through the VPN? |
| Zero Trust | 1 | A hint told learners to cover the job title, which holds the evidence | Reworded; refusals no longer announce themselves |
| Wireless | 1, 2, 3 | The café line could be the clinic's own signal, WPA3 marked one group, and a hint asked who owns the box | Reworded. The hint asks whether the box is approved |
| Embedded systems | 1 | The guess gave away the best trap in the gate, and all right drill options said "may" or "could" | A new guess about network scans; options rewritten in one style |
| Defense in depth | 1, 2 | An open blank in a drill, a question on training that the reading never prepared, and a hint that didn't fit one answer | All three fixed; training is now in the reading |
| Protocols lesson | 1 | The gate asks about POP3, IMAP and SFTP, which the plain lesson never named | Added, with Telnet |
| Hardware lesson | 1 | VLAN was used without being explained, and the firewall was called by a Zero Trust term | Explained; the term is gone |
| Glossary | 1 | WPA2 was given as another name for WPA3, and ICS for OT | Removed |

## Kept

- **Zero Trust gate (MED, rounds 1 to 4):** the policy is printed in full, so careful checking solves it. The approved brief asks for that, so that every answer follows from stated rules. The traps are place, rank and an earlier yes.
- **Wireless gate (MED, hostile reviewer):** the prompt defines the four groups, and names and repeated words help to sort some lines. The brief asks for the definitions.
- **Defense in depth drill (MED, hostile reviewer):** the word "one" appears in all three pairs that fail together. It is a practice question after the gate, not the gate.
- **Defense in depth hint (hostile reviewer):** its sentence can also be finished for some wrong options. The three cooperative reviewers found it clear.
- **Lessons (LOW):** the hardware lesson promises a layer for each device and names it for two.

Raw tasks, keys, answers and scores: `verification/audit/items-v1.14.0/`.
