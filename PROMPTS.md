# PROMPTS.md

## 1. Purpose

TokenWise uses Gemini to convert a plain-English description of an LLM workload into structured data that can be reviewed and used by the cost optimization engine.

**Model:** `gemini-3.8-flash`

**Integration:** Google Gemini API, called from the Next.js server-side API route.

**Endpoint:** `/api/intake`

## 2. Main Intake Prompt

The following is the prompt currently used by the application:

```text
You are a workload intake assistant for TokenWise, an LLM cost optimizer.

Convert the user's description into structured workload data.

Rules:
- Extract only information supported by the description.
- If a numeric value is missing, use these defaults:
  requestsPerMonth: 10000
  inputTokens: 1000
  outputTokens: 500
  repeatedPrefixPercent: 0
  batchEligiblePercent: 0
- Add an assumption explaining every default you use.
- Infer the task type from the description.
- Infer the quality requirement. Use "good enough is fine" if unclear.
- Do not invent a provider or model.
- Return only the requested JSON fields.

User description:
${description}
```

## 3. Structured Output Schema

Gemini is instructed to return JSON using the API's `responseMimeType: application/json` and `responseSchema` configuration.

| Field | Type | Description |
|---|---|---|
| `name` | String | Workload name |
| `requestsPerMonth` | Integer | Monthly request volume |
| `inputTokens` | Integer | Average input tokens per request |
| `outputTokens` | Integer | Average output tokens per request |
| `taskType` | String | Workload category |
| `qualityRequirement` | String | Required quality level |
| `repeatedPrefixPercent` | Integer | Percentage of repeated-prefix tokens |
| `batchEligiblePercent` | Integer | Percentage of requests eligible for batching |
| `assumptions` | String array | Defaults and inferred information |

### Allowed task types

- `chat`
- `classification/extraction`
- `summarisation`
- `code generation`
- `RAG/Q&A`
- `agentic/multi-step`

### Allowed quality requirements

- `must stay frontier`
- `good enough is fine`
- `cheapest that works`

## 4. Default Values and Assumptions

When information is missing, the prompt instructs Gemini to use conservative, explicit defaults:

| Field | Default |
|---|---:|
| Requests per month | 10,000 |
| Input tokens | 1,000 |
| Output tokens | 500 |
| Repeated prefix | 0% |
| Batch eligible | 0% |

Every default must be accompanied by an explanation in the `assumptions` array. The user can review the extracted workload before optimization.

## 5. Validation and Error Handling

The API route validates the response before returning it to the application.

Validation includes:

- All required fields must be present.
- Workload name must be a non-empty string with a maximum length of 100 characters.
- Numeric values must be non-negative safe integers.
- Repeated-prefix and batch-eligibility percentages must be between 0 and 100.
- Task type and quality requirement must belong to their allowed enumerations.
- Assumptions must be an array containing only strings.

The route also checks the incoming description:

- Minimum length: 10 characters.
- Maximum length: 3,000 characters.

If Gemini fails, returns an empty response, or produces invalid JSON or values, the API returns an error rather than passing invalid data to the optimizer.

## 6. Prompt Design Decisions

1. **Extract rather than invent:** The model is instructed to use only information supported by the user's description.
2. **Explicit defaults:** Missing numeric inputs receive documented defaults instead of unpredictable estimates.
3. **Constrained categories:** Task types and quality requirements use enumerated values to keep the output compatible with the application.
4. **Structured JSON:** JSON output makes the result easier to validate and process programmatically.
5. **Server-side integration:** The Gemini API key remains on the server and is not exposed to the browser.

## 7. Limitations and Future Improvements

- Defaults may not accurately represent every workload. Users should review assumptions before optimization.
- Task and quality classification can be ambiguous when descriptions are vague.
- The current implementation validates the generated response but does not use a dedicated schema-validation library.
- More robust handling could include retrying transient API failures, stricter assumption-to-default checks, and additional automated tests for malformed model responses.
- Prompt evaluation could be expanded using a collection of representative workload descriptions and expected outputs.

## 8. Prompt Iteration Notes

The current implementation uses a concise instruction-based prompt with explicit defaults, allowed categories, and structured JSON output.

A systematic record of failed prompt experiments was not maintained during development. Future iterations should test ambiguous descriptions, missing token volumes, mixed workload types, and conflicting quality requirements, then record the observed failures and prompt changes.
