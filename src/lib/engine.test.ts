import { describe, expect, it } from "vitest";
import { optimise, type Line, type Model, type Tier } from "./engine";

const tiers = (t: Tier) => ({
  chat: t, classification: t, summarisation: t, code: t, rag: t, agentic: t,
});

// Made-up round prices so the expected values can be checked by hand.
const big: Model = {
  id: "big", tier: tiers(3), input: 10, output: 30, cacheRead: 1, cacheWrite: 10,
  cacheMinTokens: 0, batchMultiplier: 0.5, batchStacksWithCache: true,
};
const small: Model = {
  ...big, id: "small", tier: tiers(1), input: 1, output: 3, cacheRead: 0.1, cacheWrite: 1,
};
const line: Line = {
  modelId: "big", requests: 1000, inputTokens: 1000, outputTokens: 1000,
  task: "chat", quality: "cheapest", repeatedShare: 0, batchShare: 0,
};

describe("optimise", () => {
  it("prices the current workload", () => {
    expect(optimise(line, [big, small]).currentMonthly).toBeCloseTo(40);
  });

  it("downgrades when quality allows", () => {
    const r = optimise(line, [big, small]);
    expect(r.recommendedModelId).toBe("small");
    expect(r.optimisedMonthly).toBeCloseTo(4);
  });

  it("routes instead of downgrading when frontier is required", () => {
    const r = optimise({ ...line, quality: "frontier" }, [big, small]);
    expect(r.levers.routing).toBeCloseTo(10.8);
    expect(r.levers.downgrade).toBe(0);
  });

  it("does not double-count caching on a replaced model", () => {
    const r = optimise({ ...line, repeatedShare: 0.5, batchShare: 0.5 }, [big, small]);
    const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(r.levers.caching).toBeCloseTo(0.405);
    expect(sum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly);
  });

  it("does not stack batch and cache when the provider forbids it", () => {
    const models = [big, { ...small, batchStacksWithCache: false }];
    const r = optimise({ ...line, repeatedShare: 0.5, batchShare: 0.5 }, models);
    expect(r.optimisedMonthly).toBeCloseTo(2.7975);
  });

  it("reports no savings for an efficient setup", () => {
    const r = optimise({ ...line, modelId: "small" }, [big, small]);
    expect(r.optimisedMonthly).toBeCloseTo(r.currentMonthly);
  });

  it("applies the committed discount after the other levers", () => {
    expect(optimise(line, [big, small]).committedMonthly).toBeCloseTo(3.2);
  });
});