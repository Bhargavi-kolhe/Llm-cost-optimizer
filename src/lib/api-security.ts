
import { createHash } from "node:crypto";
import { supabase } from "./supabase-server";


export async function checkRateLimit(
  request: Request,
  endpoint: string,
  maxRequests: number,
  windowSeconds: number
): Promise<boolean> {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip =
    request.headers.get("x-real-ip") ??
    forwardedFor?.split(",")[0]?.trim() ??
    "unknown";

  const ipHash = createHash("sha256").update(ip).digest("hex");

  const { data, error } = await supabase.rpc(
    "check_api_rate_limit",
    {
      p_bucket_key: `${endpoint}:${ipHash}`,
      p_max_requests: maxRequests,
      p_window_seconds: windowSeconds,
    }
  );

  if (error) {
    console.error("Rate-limit check failed:", error);
    return false;
  }

  return data === true;
}

export async function reserveLlmBudget(): Promise<boolean> {
  // Reserve $0.01 per intake request.
  // Maximum: 500 reservations ($5) per UTC calendar day.
  const { data, error } = await supabase.rpc("reserve_llm_budget", {
    p_amount_usd: 0.01,
  });

  if (error) {
    console.error("LLM budget reservation failed:", error);
    return false;
  }

  return data === true;
}

