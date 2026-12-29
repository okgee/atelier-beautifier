# Harbor Check Reports — TB Science

Independent LLM quality review (`harbor check`, Harbor CLI v0.32.0, built-in rubric, evaluator = `mini-swe-agent` on `openai/glm-5.3-flash`). 11 criteria per task.

| Task | lint | check | Oracle | NOP | `harbor run` (agent solves) |
|---|---|---|---|---|---|
| fastq-qc-kmer | 0 | 11/11 | 1.0 | 0 | 3/3 runs reward 1.0 |
| titration-curve | 0 | 11/11 | 1.0 | 0 | 3/3 runs reward 1.0 |
| freefall-fit | 0 | 11/11 | 1.0 | 0 | 3/3 runs reward 1.0 |

Defects the evaluator caught and we fixed:
- `titration-curve`: `veq_ml/2 = 12.50` fell exactly between two samples — no tie-break rule → instruction now says "smaller volume wins"; `i_max` convention (later point) made explicit.
- Task-level `artifacts` was initially placed inside `[metadata]` → moved to top level so the separate verifier receives the agent's output.
