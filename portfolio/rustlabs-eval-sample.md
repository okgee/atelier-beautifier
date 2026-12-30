# Eval & Rubric Sample — rustLabs ML Engineer starter assessment

> Prepared as a ready-to-adapt sample if the starter assessment asks for "design an evaluation + write a rubric".
> Adapted from the QC rubric used to produce 8 Harbor-format RL tasks (github.com/okgee/atelier-beautifier/tree/main/harbor-tasks).

## Part A — What a shippable eval task contains

| Component | Standard | How it's verified |
|---|---|---|
| Task statement | Numbered rules; every rule maps to ≥1 test checkpoint | Rule ↔ checkpoint table in the submission |
| Environment | Reproducible from a clean machine, ≤5 min, no network | Cold build in CI |
| Reference solution | Deterministic; runs to a passing end state | Executed, then graded |
| Hidden tests | Pass/fail per checkpoint; `reward = passed / total`; early-return on missing output | Automated trial |
| Oracle / NOP | Reference solution → 1.0; no-op → 0.0 | Two automated trials |
| Distractors | ≥2 classes of "looks right but is wrong" (off-by-one-cent, unknown key, duplicate candidate, malformed row) | Listed in submission |
| Edge coverage | Every rule has ≥1 boundary case (=, <, empty, extreme) | Listed in submission |
| Determinism | Output is byte-equal across runs; no locale dependence | Two runs diffed |

## Part B — Rubric for grading a submitted task (0–2 per dimension)

| Dimension | 0 — Reject | 1 — Accept with fixes | 2 — Ship as-is |
|---|---|---|---|
| **Rule traceability** | Rules and tests don't line up | Most rules traced; 1–2 orphans | Every rule ↔ named checkpoint |
| **Distractor quality** | None, or trivially filtered | 2 classes present | Covers the boundary of every rule |
| **Test robustness** | Crashes on missing/malformed output | Early-returns but no per-checkpoint log | Per-checkpoint PASS/FAIL log + early return + locale-safe |
| **Reward hacking surface** | Tests can be satisfied without solving | One known shortcut | ≥2 shortcut attempts documented and closed |
| **Difficulty calibration** | Labeled difficulty ≠ actual rule count / dependencies | Close | Labeled difficulty matches; 2–3 "looks right but wrong" traps verified by model rollouts |
| **Reproducibility** | Depends on network / locale / random | One soft dependency | Fully deterministic; two runs byte-equal |

**Accept threshold:** ≥10/12 with no dimension at 0.

## Part C — Failure Mode Analysis template (required for each shipped task)

Run 2 frontier models × 3 trials, then fill:

| Model | Trials | Passed | Typical failure | Root cause |
|---|---|---|---|---|
| model-a | 3 | 2 | Fee sum off by 0.01 | Rule 4 "two decimals" silent on intermediate precision |
| model-b | 3 | 1 | Deduped without lowercasing email first | Dependency order between rules 1 and 3 ignored |

**Root-cause taxonomy** (each maps to a fix in task statement or data):
`rule ambiguity` · `edge case missing` · `precision/type` · `order dependency` · `output format`

## Part D — One concrete task I built (to show the shape)

**`office-order-reconcile`** — office automation, difficulty medium, 9 checkpoints.
Three input CSVs (orders, payments, refunds). Rules: case-insensitive email match; time-priority when a payment could match two orders; exception taxonomy for unmatched/partial/over-paid; amounts to 2 decimals with explicit intermediate precision. Distractors: a payment off by one cent, an unknown email, a duplicate candidate, a malformed row, an already-consumed payment. Reference solution in Python stdlib; tests print PASS/FAIL per checkpoint and write `reward = passed/9`. Oracle 1.0 / NOP 0 verified in Docker on two models.

Source + raw check reports: https://github.com/okgee/atelier-beautifier/tree/main/harbor-tasks

— Zhengshou Zhou · admin@aipayminder.com
