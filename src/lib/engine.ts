export type Task = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good" | "cheapest";
export type Tier = 1 | 2 | 3; // 1 = small, 3 = frontier

export interface Model {
  id: string;
  tier: Record<Task, Tier>;
  input: number; // USD per 1M tokens
  output: number;
  cacheRead: number; // same as input if caching is unsupported
  cacheWrite: number;
  cacheMinTokens: number;
  batchMultiplier: number; // 1 if there is no batch API
  batchStacksWithCache: boolean;
}

export interface Line {
  modelId: string;
  requests: number; // per month
  inputTokens: number; // per request
  outputTokens: number;
  task: Task;
  quality: Quality;
  repeatedShare: number; // 0 to 1
  batchShare: number; // 0 to 1
}

// Assumptions: show these in the UI and justify them in ARCHITECTURE.md.
export const CACHE_HIT_RATE = 0.9;
export const EASY_SHARE = 0.3;
export const COMMITTED_DISCOUNT = 0.2;

const MIN_TIER: Record<Quality, Tier> = { frontier: 3, good: 2, cheapest: 1 };

/** Monthly cost on one model: list price, then caching, then batch. */
function stages(line: Line, m: Model) {
  const inM = (line.requests * line.inputTokens) / 1e6;
  const outM = (line.requests * line.outputTokens) / 1e6;
  const list = inM * m.input + outM * m.output;

  let cached = list;
  if (line.inputTokens * line.repeatedShare >= m.cacheMinTokens) {
    const rate = CACHE_HIT_RATE * m.cacheRead + (1 - CACHE_HIT_RATE) * m.cacheWrite;
    cached = Math.min(list, list - inM * line.repeatedShare * (m.input - rate));
  }

  const batched = m.batchStacksWithCache
    ? cached * m.batchMultiplier
    : Math.min(cached, list * m.batchMultiplier);
  const final = cached * (1 - line.batchShare) + batched * line.batchShare;

  return { list, cached, final };
}

export function optimise(line: Line, models: Model[]) {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const base = stages(line, current);
  const eligible = models.filter((m) => m.tier[line.task] >= MIN_TIER[line.quality]);

  // Each plan is EITHER a full switch OR a routing split, never both.
  const plans = [{ modelId: current.id, lever: "none", ...base }];
  for (const m of eligible) {
    const s = stages(line, m);
    if (s.list < base.list) plans.push({ modelId: m.id, lever: "downgrade", ...s });
  }
  for (const m of models.filter((x) => x.tier[line.task] === 1)) {
    const s = stages(line, m);
    if (s.list >= base.list) continue;
    const mix = (a: number, b: number) => a * (1 - EASY_SHARE) + b * EASY_SHARE;
    plans.push({
      modelId: m.id,
      lever: "routing",
      list: mix(base.list, s.list),
      cached: mix(base.cached, s.cached),
      final: mix(base.final, s.final),
    });
  }

  const best = plans.reduce((a, b) => (b.final < a.final ? b : a));
  const modelSaving = base.list - best.list;

  // Sequential differences, so the levers always add up to the total.
  return {
    recommendedModelId: best.modelId,
    currentMonthly: base.list,
    optimisedMonthly: best.final,
    committedMonthly: best.final * (1 - COMMITTED_DISCOUNT),
    levers: {
      downgrade: best.lever === "downgrade" ? modelSaving : 0,
      routing: best.lever === "routing" ? modelSaving : 0,
      caching: best.list - best.cached,
      batch: best.cached - best.final,
    },
  };
}