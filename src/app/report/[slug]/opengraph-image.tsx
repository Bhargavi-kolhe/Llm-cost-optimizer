
import { ImageResponse } from "next/og";
import { supabase } from "@/lib/supabase-server";

export const alt = "TokenWise AI Workload Cost Optimization Report";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

interface ImageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function OpenGraphImage({
  params,
}: ImageProps) {
  const { slug } = await params;

  const { data } = await supabase
    .from("reports")
    .select("report_data")
    .eq("slug", slug)
    .single();

  const report = data?.report_data as {
    workloads?: Array<{
      currentMonthly?: number | null;
      optimisedMonthly?: number | null;
    }>;
  } | undefined;

  const workloads = report?.workloads ?? [];

  const currentTotal = workloads.reduce(
    (total, workload) =>
      total + (workload.currentMonthly ?? 0),
    0
  );

  const optimisedTotal = workloads.reduce(
    (total, workload) =>
      total + (workload.optimisedMonthly ?? 0),
    0
  );

  const savings = currentTotal - optimisedTotal;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "65px",
          background: "#0f172a",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: "#a5b4fc",
              fontWeight: 700,
            }}
          >
            TOKENWISE
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 58,
              fontWeight: 800,
              marginTop: 35,
            }}
          >
            AI Workload Cost Report
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 25,
              color: "#cbd5e1",
              marginTop: 20,
            }}
          >
            Optimize your AI model spending.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 25,
          }}
        >
          <div
            style={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              padding: 25,
              background: "#1e293b",
              borderRadius: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                color: "#94a3b8",
                fontSize: 20,
              }}
            >
              Current monthly cost
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 38,
                fontWeight: 700,
                marginTop: 12,
              }}
            >
              ${currentTotal.toFixed(2)}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              padding: 25,
              background: "#1e293b",
              borderRadius: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                color: "#94a3b8",
                fontSize: 20,
              }}
            >
              Potential monthly savings
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 38,
                fontWeight: 700,
                marginTop: 12,
                color: "#86efac",
              }}
            >
              ${savings.toFixed(2)}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 18,
            color: "#94a3b8",
          }}
        >
          Generated with TokenWise AI Workload Cost Optimizer
        </div>
      </div>
    ),
    size
  );
}
