
import {
  optimise,
  type Line,
  type Task,
  type Quality,
} from "./engine";

import type { Workload, TaskType, QualityRequirement } from "./workload";
import { MODEL_CATALOGUE, getCatalogueEntry } from "./model";

const TASK_MAP: Record<TaskType, Task> = {
  chat: "chat",
  "classification/extraction": "classification",
  summarisation: "summarisation",
  "code generation": "code",
  "RAG/Q&A": "rag",
  "agentic/multi-step": "agentic",
};

const QUALITY_MAP: Record<QualityRequirement, Quality> = {
  "must stay frontier": "frontier",
  "good enough is fine": "good",
  "cheapest that works": "cheapest",
};

export function optimiseWorkload(workload: Workload) {
  if (!workload.model) {
    throw new Error(`Please select a model for ${workload.name}`);
  }

  const selectedModel = getCatalogueEntry(workload.model);

  if (!selectedModel) {
    throw new Error(`Unknown model: ${workload.model}`);
  }
  if (selectedModel.provider !== workload.provider) {
  throw new Error(
    "Selected model does not match the current provider."
  );
}

  const line: Line = {
    modelId: workload.model,
    requests: workload.requestsPerMonth,
    inputTokens: workload.inputTokens,
    outputTokens: workload.outputTokens,
    task: TASK_MAP[workload.taskType],
    quality: QUALITY_MAP[workload.qualityRequirement],
    repeatedShare: workload.repeatedPrefixPercent / 100,
    batchShare: workload.batchEligiblePercent / 100,
  };

  const availableModels = MODEL_CATALOGUE.map(
    (entry) => entry.model
  );

  return optimise(line, availableModels);
  
}
