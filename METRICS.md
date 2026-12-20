# TokenWise — Product Metrics

## 1. North Star Metric

**Monthly Workloads Successfully Optimized**

This metric measures the number of workload configurations for which users complete an optimization and receive a cost comparison. It reflects whether TokenWise is delivering its core value: helping developers make informed LLM cost decisions.

## 2. Input Metrics

### A. Workload Completion Rate
Percentage of users who enter workload details and successfully reach the optimization results page.

**Why it matters:** Measures how easily users can understand and complete the main workflow.

### B. Optimization Adoption Intent
Percentage of users who interact with recommended alternatives, review savings breakdowns or explore model trade-offs.

**Why it matters:** Indicates whether recommendations are useful enough to influence technical decisions.

### C. Shareable Report Creation Rate
Percentage of completed optimizations that result in a generated shareable report.

**Why it matters:** Measures the usefulness of results beyond the initial session and the potential for product-led distribution.

## 3. Instrumentation Plan

The application can track the following events:

| Event | Information captured |
|---|---|
| `workload_created` | Workload type and configuration |
| `optimization_completed` | Estimated current and optimized costs |
| `recommendation_viewed` | Recommended model and estimated savings |
| `report_created` | Report creation success |
| `lead_submitted` | Lead submission success |

Events should avoid collecting API keys, sensitive prompts or unnecessary personal information.

The existing application stores submitted leads and generated reports in Supabase. Additional analytics instrumentation can be introduced to measure the complete user journey. Metrics should be aggregated for reporting.

## 4. Initial Success Targets

These are proposed targets for the first month, not measured results:

- At least 60% of users who start workload configuration complete an optimization.
- At least 30% of completed optimizations generate a shareable report.
- At least 20% of users explore more than one model recommendation.

## 5. Direction-Change Threshold

If fewer than 20% of users who start entering a workload reach the results page after collecting sufficient usage data, I would prioritize simplifying the workload form and improving the natural-language intake experience before adding more features.

The initial focus is on successful optimization workflows and recommendation usefulness rather than maximizing registrations or daily active users.