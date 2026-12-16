
export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Mistral"
  | "DeepSeek"
  | "Groq"
  | "Together";

export type TaskType =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export type QualityRequirement =
  | "must stay frontier"
  | "good enough is fine"
  | "cheapest that works";

export interface Workload {
  id: string;
  name: string;
  provider: Provider;
  model: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
}

export const createWorkload = (): Workload => ({
  id: crypto.randomUUID(),
  name: "New workload",
  provider: "OpenAI",
  model: "",
  requestsPerMonth: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good enough is fine",
  repeatedPrefixPercent: 0,
  batchEligiblePercent: 0,
});

export const TASK_TYPES: TaskType[] = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
];

export const QUALITY_REQUIREMENTS: QualityRequirement[] = [
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
];

export const PROVIDERS: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together",
];
