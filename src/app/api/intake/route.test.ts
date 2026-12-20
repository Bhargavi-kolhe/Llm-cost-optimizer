
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../lib/supabase-server", () => ({
  supabase: {
    rpc: vi.fn().mockResolvedValue({
      data: true,
      error: null,
    }),
  },
}));

import { POST } from "./route";

const validWorkload = {
  name: "Customer Support Chatbot",
  requestsPerMonth: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good enough is fine",
  repeatedPrefixPercent: 50,
  batchEligiblePercent: 20,
  assumptions: ["Default token estimates were used."],
};

function mockGeminiResponse(workload: unknown) {
  vi.stubEnv("GEMINI_API_KEY", "test-api-key");

  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify(workload) }],
              },
            },
          ],
        }),
        { status: 200 }
      )
    )
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("LLM intake output validation", () => {
  it("accepts valid Gemini workload output", async () => {
    mockGeminiResponse(validWorkload);

    const request = new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: "I need a customer support chatbot for my website.",
      }),
    });

   const response = await POST(request);
const data = await response.json();

console.log("API ERROR:", data);

expect(response.status, JSON.stringify(data)).toBe(200);
expect(data.workload).toEqual(validWorkload);

    expect(response.status).toBe(200);
    expect(data.workload).toEqual(validWorkload);
  });

  it("rejects workload output with percentage above 100", async () => {
    mockGeminiResponse({
      ...validWorkload,
      repeatedPrefixPercent: 150,
    });

    const request = new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: "I need a customer support chatbot for my website.",
      }),
    });

    const response = await POST(request);

    expect(response.status).toBe(500);
  });

  it("rejects workload output with an unsupported task type", async () => {
    mockGeminiResponse({
      ...validWorkload,
      taskType: "unsupported-task",
    });

    const request = new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: "I need a customer support chatbot for my website.",
      }),
    });

    const response = await POST(request);

    expect(response.status).toBe(500);
  });
});
