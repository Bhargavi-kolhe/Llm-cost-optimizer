
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabase } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const reportData = body.reportData;

    if (
      !reportData ||
      typeof reportData !== "object" ||
      Array.isArray(reportData)
    ) {
      return NextResponse.json(
        { error: "Invalid report data." },
        { status: 400 }
      );
    }

    const serialized = JSON.stringify(reportData);

    if (serialized.length > 50000) {
      return NextResponse.json(
        { error: "Report is too large." },
        { status: 400 }
      );
    }

    const slug = randomUUID();

    const { error } = await supabase
      .from("reports")
      .insert([
        {
          slug,
          report_data: reportData,
        },
      ]);

    if (error) {
      console.error("Report save failed:", error);
      return NextResponse.json(
        { error: "Unable to create shareable report." },
        { status: 500 }
      );
    }

    const reportUrl = `${request.headers.get("origin")}/report/${slug}`;

    return NextResponse.json(
      {
        success: true,
        slug,
        reportUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      { error: "Unable to process report." },
      { status: 400 }
    );
  }
}
