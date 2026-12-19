
import type { Model, Task, Tier } from "./engine";

export type ModelProvider =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Mistral"
  | "DeepSeek"
  | "Together";

export interface CatalogueEntry {
  provider: ModelProvider;
  name: string;
  model: Model;
  pricingSource: string;
  verifiedAt: string;
  pricingNote: string;
}

const tiers = (
  chat: Tier,
  classification: Tier,
  summarisation: Tier,
  code: Tier,
  rag: Tier,
  agentic: Tier
): Record<Task, Tier> => ({
  chat,
  classification,
  summarisation,
  code,
  rag,
  agentic,
});

const VERIFIED_AT = "2026-12-16";

export const MODEL_CATALOGUE: CatalogueEntry[] = [
  {
    provider: "OpenAI",
    name: "GPT-6.1 Terra",
    pricingSource: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: VERIFIED_AT,
    pricingNote: "Standard pricing. Cache and batch estimates use simplified engine assumptions.",
    model: {
      id: "gpt-6.1-terra",
      tier: tiers(2, 2, 2, 2, 2, 2),
      input: 1,
      output: 5,
      cacheRead: 0.05,
      cacheWrite: 1.25,
      cacheMinTokens: 0,
      batchMultiplier: 0.5,
      batchStacksWithCache: true,
    },
  },
  {
    provider: "Anthropic",
    name: "Claude Sonnet 5.5",
    pricingSource: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: VERIFIED_AT,
    pricingNote: "Uses 5-minute cache-write pricing. One-hour writes cost more.",
    model: {
      id: "claude-sonnet-5-5",
      tier: tiers(3, 3, 3, 3, 3, 3),
      input: 2,
      output: 10,
      cacheRead: 0.1,
      cacheWrite: 2.5,
      cacheMinTokens: 0,
      batchMultiplier: 0.5,
      batchStacksWithCache: true,
    },
  },
  {
    provider: "Google",
    name: "Gemini 4 Carbon",
    pricingSource: "https://cloud.google.com/model-garden/pricing",
    verifiedAt: VERIFIED_AT,
    pricingNote: "Global endpoint standard rates effective December 1, 2026. Caching and batch savings are excluded.",
    model: {
      id: "gemini-4-carbon",
      tier: tiers(3, 3, 3, 3, 3, 3),
      input: 4,
      output: 20,
      cacheRead: 0.2,
      cacheWrite: 4,
      cacheMinTokens: Number.MAX_SAFE_INTEGER,
      batchMultiplier: 1,
      batchStacksWithCache: false,
    },
  },
  {
    provider: "Mistral",
    name: "Mistral Large 4",
    pricingSource: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: VERIFIED_AT,
    pricingNote: "Standard and cached-input rates. Batch savings are not assumed.",
    model: {
      id: "mistral-large-4",
      tier: tiers(3, 2, 3, 3, 2, 3),
      input: 0.7,
      output: 2.1,
      cacheRead: 0.07,
      cacheWrite: 0.7,
      cacheMinTokens: 0,
      batchMultiplier: 1,
      batchStacksWithCache: false,
    },
  },
  {
    provider: "DeepSeek",
    name: "DeepSeek Flash",
    pricingSource: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedAt: VERIFIED_AT,
    pricingNote: "Uses peak-hour rates for conservative estimates. Off-peak rates are lower.",
    model: {
      id: "deepseek-flash",
      tier: tiers(2, 2, 2, 2, 2, 2),
      input: 0.3,
      output: 1.2,
      cacheRead: 0.006,
      cacheWrite: 0.3,
      cacheMinTokens: 0,
      batchMultiplier: 1,
      batchStacksWithCache: false,
    },
  },
  {
    provider: "Together",
    name: "GLM-5.3-Flash",
    pricingSource: "https://www.together.ai/pricing",
    verifiedAt: VERIFIED_AT,
    pricingNote: "Hosted model pricing. Cache writes are conservatively estimated at the standard input rate.",
    model: {
      id: "zai-org/GLM-5.3-Flash",
      tier: tiers(2, 2, 2, 2, 2, 2),
      input: 0.15,
      output: 0.5,
      cacheRead: 0.03,
      cacheWrite: 0.15,
      cacheMinTokens: 0,
      batchMultiplier: 1,
      batchStacksWithCache: false,
    },
  },
];

export const getModelsByProvider = (provider: ModelProvider) =>
  MODEL_CATALOGUE.filter((entry) => entry.provider === provider);

export const getCatalogueEntry = (modelId: string) =>
  MODEL_CATALOGUE.find((entry) => entry.model.id === modelId);
