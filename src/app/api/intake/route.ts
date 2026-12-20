import {
  checkRateLimit,
  reserveLlmBudget,
} from "../../../lib/api-security";
import { NextResponse } from "next/server";

const GEMINI_MODEL = "gemini-3.8-flash";

const TASK_TYPES = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
] as const;

const QUALITY_REQUIREMENTS = [
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
] as const;

export async function POST(request: Request) {
  try {
    const allowed = await checkRateLimit(request, "intake", 10, 60);

if (!allowed) {
  return NextResponse.json(
    { error: "Too many requests. Please try again in a minute." },
    { status: 429 }
  );
}
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("description" in body) ||
      typeof body.description !== "string"
    ) {
      return NextResponse.json(
        { error: "Please provide a workload description." },
        { status: 400 }
      );
    }

    const description = body.description.trim();

    if (description.length < 10 || description.length > 3000) {
      return NextResponse.json(
        { error: "Description must contain between 10 and 3000 characters." },
        { status: 400 }
      );
    }
    const budgetAvailable = await reserveLlmBudget();

if (!budgetAvailable) {
  return NextResponse.json(
    {
      error: "The daily AI processing budget has been reached. Please try again tomorrow.",
    },
    { status: 429 }
  );
}

    const prompt = `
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
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                name: { type: "STRING" },
                requestsPerMonth: { type: "INTEGER" },
                inputTokens: { type: "INTEGER" },
                outputTokens: { type: "INTEGER" },
                taskType: {
                  type: "STRING",
                  enum: [...TASK_TYPES],
                },
                qualityRequirement: {
                  type: "STRING",
                  enum: [...QUALITY_REQUIREMENTS],
                },
                repeatedPrefixPercent: { type: "INTEGER" },
                batchEligiblePercent: { type: "INTEGER" },
                assumptions: {
                  type: "ARRAY",
                  items: { type: "STRING" },
                },
              },
              required: [
                "name",
                "requestsPerMonth",
                "inputTokens",
                "outputTokens",
                "taskType",
                "qualityRequirement",
                "repeatedPrefixPercent",
                "batchEligiblePercent",
                "assumptions",
              ],
            },
          },
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.status);

      return NextResponse.json(
        { error: "Gemini could not process the description. Please try again." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const generatedText =
      data.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text ?? "")
        .join("") ?? "";

    if (!generatedText) {
      return NextResponse.json(
        { error: "Gemini returned an empty response." },
        { status: 502 }
      );
    }

    const result: unknown = JSON.parse(generatedText);

    if (
      typeof result !== "object" ||
      result === null ||
      !("name" in result) ||
      !("requestsPerMonth" in result) ||
      !("inputTokens" in result) ||
      !("outputTokens" in result) ||
      !("taskType" in result) ||
      !("qualityRequirement" in result) ||
      !("repeatedPrefixPercent" in result) ||
      !("batchEligiblePercent" in result) ||
      !("assumptions" in result)
    ) {
      throw new Error("Invalid workload response.");
    }

    const workload = result as {
      name: string;
      requestsPerMonth: number;
      inputTokens: number;
      outputTokens: number;
      taskType: string;
      qualityRequirement: string;
      repeatedPrefixPercent: number;
      batchEligiblePercent: number;
      assumptions: string[];
    };

    const validNumber = (value: number) =>
      Number.isSafeInteger(value) && value >= 0;

    if (
      typeof workload.name !== "string" ||
      workload.name.trim().length === 0 ||
      workload.name.length > 100 ||
      !validNumber(workload.requestsPerMonth) ||
      !validNumber(workload.inputTokens) ||
      !validNumber(workload.outputTokens) ||
      !validNumber(workload.repeatedPrefixPercent) ||
      !validNumber(workload.batchEligiblePercent) ||
      workload.repeatedPrefixPercent > 100 ||
      workload.batchEligiblePercent > 100 ||
      !TASK_TYPES.includes(workload.taskType as (typeof TASK_TYPES)[number]) ||
      !QUALITY_REQUIREMENTS.includes(
        workload.qualityRequirement as (typeof QUALITY_REQUIREMENTS)[number]
      ) ||
      !Array.isArray(workload.assumptions) ||
      !workload.assumptions.every(
        (item) => typeof item === "string"
      )
    ) {
      throw new Error("Gemini returned invalid workload values.");
    }

    return NextResponse.json({ workload });
  } catch (error) {
    console.error("Intake route error:", error);

    return NextResponse.json(
      { error: "Unable to process the workload description." },
      { status: 500 }
    );
  }
}
