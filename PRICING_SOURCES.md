# TokenWise – Pricing Sources and Assumptions

## 1. Overview

TokenWise uses a configurable model catalogue to estimate monthly LLM workload costs.

Pricing values are maintained in:

`src/lib/model.ts`

The cost calculation and optimization assumptions are implemented in:

`src/lib/engine.ts`

All token prices are expressed in USD per 1 million tokens.

The model catalogue records December 16, 2026 as its verification date. Provider prices can change, so these values should be refreshed before using the estimates for purchasing or production decisions.

## 2. Official Pricing Sources

The following official provider documentation pages are used as pricing references.

| Provider | Official pricing reference |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google | https://cloud.google.com/model-garden/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Together AI | https://www.together.ai/pricing |

## 3. Model Catalogue

The following values are configured in `src/lib/model.ts`.

All prices are USD per million tokens.

| Provider | Model | Input | Output | Cache Read |
|---|---|---:|---:|---:|
| OpenAI | GPT-6.1 Terra | $1.00 | $5.00 | $0.05 |
| Anthropic | Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 |
| Google | Gemini 4 Carbon | $4.00 | $20.00 | $0.20 |
| Mistral | Mistral Large 4 | $0.70 | $2.10 | $0.07 |
| DeepSeek | DeepSeek Flash | $0.30 | $1.20 | $0.006 |
| Together AI | GLM-5.3-Flash | $0.15 | $0.50 | $0.03 |

These are the configured catalogue values, not a guarantee of the final amount charged by a provider.

## 4. Pricing Notes by Provider

### OpenAI
- Uses standard input and output token pricing.
- Includes cached-input pricing.
- Cache writes are modeled separately.
- A 50% batch multiplier is configured.

### Anthropic
- Uses standard input and output pricing.
- Cache-read pricing is included.
- Uses a 5-minute cache-write pricing assumption.
- A 50% batch multiplier is configured.
- One-hour cache writes may cost more.

### Google Gemini
- Uses global endpoint standard pricing.
- The configured rates reflect the December 1, 2026 pricing change.
- Caching and batch savings are excluded from the model configuration.

### Mistral
- Uses standard and cached-input pricing.
- Batch savings are not assumed.
- Cache and batch support should be checked against the selected API model and endpoint.

### DeepSeek
- Uses peak-hour pricing for conservative estimates.
- Cache-hit pricing is included.
- Off-peak pricing may be lower.
- Batch savings are not assumed.

### Together AI
- Uses hosted GLM-5.3-Flash pricing.
- Cached-input pricing is included.
- Cache writes are conservatively estimated at the standard input rate.
- Batch savings are not assumed.

## 5. Cost Calculation

The optimization engine estimates monthly token consumption as follows:

**Monthly input tokens**

```text
requests per month × input tokens per request
```

**Monthly output tokens**

```text
requests per month × output tokens per request
```

Both values are converted into millions of tokens.

**Baseline monthly cost**

```text
(input tokens in millions × input price)
+
(output tokens in millions × output price)
```

This calculation is implemented in the `stages()` function in `src/lib/engine.ts`.

## 6. Optimization Assumptions

### Prompt Caching

Configured assumption:

```ts
CACHE_HIT_RATE = 0.9;
```

The engine assumes a 90% cache-hit rate for eligible repeated-prefix tokens.

The weighted cache rate is:

```text
(90% × cache-read price)
+
(10% × cache-write price)
```

Caching savings are estimated from the repeated-prefix percentage and the difference between standard input pricing and the weighted cache rate.

Actual caching eligibility, retention, minimum token requirements, and cache-write charges depend on provider-specific API behavior.

### Batch Processing

Batch processing is modeled using a configurable multiplier.

| Provider | Configured Batch Multiplier |
|---|---:|
| OpenAI | 0.5 |
| Anthropic | 0.5 |
| Google | 1.0 |
| Mistral | 1.0 |
| DeepSeek | 1.0 |
| Together AI | 1.0 |

A multiplier of 0.5 represents an assumed 50% reduction for eligible batch usage.

The engine applies batch savings only to the workload share marked as batch-eligible.

### Model Downgrade

The optimizer uses task-specific model tiers:

- Tier 1: Small
- Tier 2: Good
- Tier 3: Frontier

Quality requirements determine the minimum eligible tier.

A model downgrade is considered only when the alternative meets the configured quality tier and has a lower baseline cost.

### Intelligent Routing

The engine models a routing split using:

```ts
EASY_SHARE = 0.3;
```

This represents an assumed 30% share of easier requests routed to a lower-tier model.

It is a simulation assumption, not a measured production traffic distribution.

### Committed Capacity

The engine includes:

```ts
COMMITTED_DISCOUNT = 0.2;
```

This applies a further assumed 20% discount to the optimized monthly estimate.

It represents a hypothetical committed-capacity scenario. It is not a verified discount available across all six providers and should not be interpreted as a provider quotation.

## 7. Optimization Selection Logic

The optimizer evaluates alternative plans:

1. Keep the current model.
2. Switch the complete workload to a cheaper eligible model.
3. Route an assumed portion of easier requests to a lower-tier model.

The engine selects the plan with the lowest estimated final cost.

A full model switch and routing split are evaluated as separate plans, not combined.

Caching and batch savings are then applied sequentially to estimate the final workload cost.

## 8. Important Limitations

The calculator provides estimates rather than exact provider invoices.

Actual charges may differ because of:

- Provider pricing changes.
- Model and API version changes.
- Regional and service-tier differences.
- Cache retention and cache eligibility.
- Actual cache-hit rates.
- Batch API eligibility and restrictions.
- Tokenization differences.
- Tool calls, image inputs, audio, and other separately billed features.
- Taxes, currency conversion, and negotiated enterprise pricing.

Model quality tiers are application-defined categories, not independently validated quality benchmarks.

The committed-capacity discount and routing share are hypothetical assumptions.

Users should verify current provider pricing and API eligibility before making purchasing decisions.

## 9. Maintenance

To update pricing:

1. Review the official provider pricing documentation.
2. Confirm the exact model and API endpoint.
3. Update the corresponding entry in `src/lib/model.ts`.
4. Record the new verification date.
5. Review caching and batch assumptions.
6. Run the automated tests and production build.
7. Update this document if any assumptions change.

---

**Project:** TokenWise – AI Workload Cost Optimizer  
**Pricing currency:** USD  
**Pricing verification date recorded in code:** December 16, 2026  
**Implementation:** TypeScript