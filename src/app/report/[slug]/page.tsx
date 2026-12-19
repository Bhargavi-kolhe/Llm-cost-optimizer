import { notFound } from "next/navigation";

import { supabase } from "@/lib/supabase-server";
import type { Metadata } from "next";

export const instant = false;
interface ReportPageProps {
  params: Promise<{
    slug: string;
  }>;
}
export async function generateMetadata({
  params,
}: ReportPageProps): Promise<Metadata> {
  const { slug } = await params;

  const { data } = await supabase
    .from("reports")
    .select("report_data")
    .eq("slug", slug)
    .single();

  const title = "TokenWise | AI Workload Cost Optimization Report";
  const description =
    "View this AI workload cost optimization report, compare model costs, and explore potential savings.";

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const reportUrl = `${baseUrl}/report/${slug}`;

 
return {
  title,
  description,
  openGraph: {
    title,
    description,
    url: reportUrl,
    siteName: "TokenWise",
    type: "article",
    images: [
      {
        url: `${reportUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "TokenWise AI Workload Cost Optimization Report",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [`${reportUrl}/opengraph-image`],
  },
};

}

export default async function ReportPage({
  params,
}: ReportPageProps) {
  const { slug } = await params;

  const { data, error } = await supabase
    .from("reports")
    .select("report_data, created_at")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    console.error("Report retrieval failed:", error);
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            TokenWise
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            AI Workload Cost Optimization Report
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Created on{" "}
            {new Date(data.created_at).toLocaleDateString("en-IN")}
          </p>

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">
              Optimization Report Details
            </h2>

            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-5 text-sm text-slate-700">
              {JSON.stringify(data.report_data, null, 2)}
            </pre>
          </div>

          <p className="mt-8 text-sm text-slate-500">
            Generated with TokenWise — AI Workload Cost Optimizer.
          </p>
        </div>
      </div>
    </main>
  );
}
