# Harbor Check Reports

Independent LLM quality review of each task, run with `harbor check` (Harbor CLI v0.32.0, rubric = built-in default, evaluator = `mini-swe-agent` on `openai/glm-5.3-flash`).

Each `*.json` is the raw `check-result.json` the evaluator wrote — 11 criteria per task, **all `pass`** (55/55).

| Task | lint | check | Oracle | NOP |
|---|---|---|---|---|
| office-order-reconcile | 0 warnings | 11/11 | 1.0 | 0 |
| shipping-rate-engine | 0 warnings | 11/11 | 1.0 | 0 |
| support-rota-conflicts | 0 warnings | 11/11 | 1.0 | 0 |
| api-log-anomalies | 0 warnings | 11/11 | 1.0 | 0 |
| csv-etl-dedupe | 0 warnings | 11/11 | 1.0 | 0 |

Defects the evaluator caught and we fixed before it passed:
- `verifier.environment_mode` was shared → lint warning → set to `"separate"`
- ordering requirements in `shipping-rate-engine` / `support-rota-conflicts` were specified but untested → added `sorted by …` checks
- `support-rota-conflicts` test had dead code (`expected`/`forbidden` sets never asserted) → removed
- `support-rota-conflicts` instruction.md had a duplicate JSON key in the holidays example → fixed
- `support-rota-conflicts` oracle sorted by event_id, not `start_utc` as the instruction requires → fixed
- `shipping-rate-engine` tests were too narrow (a mutant applying Z1 rates everywhere passed) → added Z2 amount assertions
