# MODEL_TIERS.md

## 1. Purpose

TokenWise uses quality tiers to filter models according to the quality requirements of each workload. The tier assigned to a model is task-specific and is used by the optimization engine to avoid recommending a model below the user's selected quality threshold.

The current catalogue contains six models across six providers.

## 2. Tier Definitions

| Tier | Classification | Meaning |
|---|---|---|
| 1 | Small / Budget | Lower-cost option for workloads where basic capability is sufficient |
| 2 | Balanced / Mid-tier | Balance between cost and expected capability |
| 3 | Frontier | Highest quality target in the current catalogue |

These tiers are relative classifications within the TokenWise catalogue. They are not standardized industry-wide benchmark scores.

## 3. Current Model Tier Matrix

The following table reflects the exact assignments in `src/lib/model.ts`.

| Provider | Model | Chat | Classification | Summarisation | Code | RAG/Q&A | Agentic |
|---|---|---:|---:|---:|---:|---:|---:|
| OpenAI | GPT-6.1 Terra | 2 | 2 | 2 | 2 | 2 | 2 |
| Anthropic | Claude Sonnet 5.5 | 3 | 3 | 3 | 3 | 3 | 3 |
| Google | Gemini 4 Carbon | 3 | 3 | 3 | 3 | 3 | 3 |
| Mistral | Mistral Large 4 | 3 | 2 | 3 | 3 | 2 | 3 |
| DeepSeek | DeepSeek Flash | 2 | 2 | 2 | 2 | 2 | 2 |
| Together | GLM-5.3-Flash | 2 | 2 | 2 | 2 | 2 | 2 |

## 4. Tier Assignment Rationale

The assignments are initial product judgments intended to make the optimizer usable with a consistent quality-filtering mechanism.

### OpenAI — GPT-6.1 Terra

Assigned Tier 2 across all task types. It is treated as a balanced option rather than the highest-quality option in the current catalogue.

### Anthropic — Claude Sonnet 5.5

Assigned Tier 3 across all task types. It is treated as a frontier-quality candidate in the current catalogue.

### Google — Gemini 4 Carbon

Assigned Tier 3 across all task types. It is treated as a frontier-quality candidate in the current catalogue.

### Mistral — Mistral Large 4

Assigned Tier 3 for chat, summarisation, code generation and agentic workloads. Assigned Tier 2 for classification and RAG/Q&A. This reflects a more differentiated, task-specific classification.

### DeepSeek — DeepSeek Flash

Assigned Tier 2 across all task types. It is treated as a balanced, cost-conscious candidate.

### Together — GLM-5.3-Flash

Assigned Tier 2 across all task types. It is treated as a balanced, lower-cost hosted open-weight option.

## 5. How the Optimizer Uses Tiers

The quality requirement selected by the user is converted into a minimum tier:

| User requirement | Minimum tier |
|---|---:|
| Cheapest that works | 1 |
| Good enough is fine | 2 |
| Must stay frontier | 3 |

The optimizer filters out models below the required tier for the relevant task.

For example:

- A workload requiring frontier quality can only consider Tier 3 models.
- A workload where good quality is sufficient can consider Tier 2 and Tier 3 models.
- A cost-sensitive workload can consider all three tiers.

The tier check happens before the engine compares estimated costs, helping prevent an inexpensive but insufficiently rated model from being selected.

## 6. Reference Sources and Evidence Limitations

The following official provider documentation pages are maintained as references for model and provider information:

| Provider | Reference |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google | https://cloud.google.com/model-garden/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Together | https://www.together.ai/pricing |

**Important evidence limitation:** These provider pages are primarily pricing references. They do not independently establish the comparative quality tiers in the matrix. The current tier assignments are heuristic product assumptions, not claims of measured benchmark superiority.

A production-grade version should validate each placement using relevant public benchmark results, provider model documentation and representative task-specific evaluations. Benchmark versions, evaluation dates and test conditions should be recorded so that the tiers can be reviewed as models change.

## 7. Future Improvements

- Add benchmark-backed evidence for every model and task category.
- Evaluate models using a common set of representative workload examples.
- Record quality, latency and reliability alongside cost.
- Revisit tier assignments when providers release new models.
- Allow users to understand the quality-versus-cost trade-off before accepting a recommendation.

