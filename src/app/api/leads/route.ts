import { checkRateLimit } from "@/lib/api-security";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    const allowed = await checkRateLimit(request, "lead", 5, 600);

if (!allowed) {
  return NextResponse.json(
    { error: "Too many submissions. Please try again later." },
    { status: 429 }
  );
}
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const company = String(body.company ?? "").trim();

    if (!name || !email || !company) {
      return NextResponse.json(
        { error: "Name, email, and company are required." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (name.length > 100 || email.length > 254 || company.length > 150) {
      return NextResponse.json(
        { error: "One or more fields are too long." },
        { status: 400 }
      );
    }

    // Save lead in Supabase
    const { data, error } = await supabase
      .from("leads")
      .insert([{ name, email, company }])
      .select("id")
      .single();

    if (error) {
      console.error("Supabase lead insert failed:", error);
      return NextResponse.json(
        { error: "Unable to save your details. Please try again." },
        { status: 500 }
      );
    }

    // Send confirmation email through Resend
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey) {
      console.error("RESEND_API_KEY is missing.");
      return NextResponse.json(
        {
          success: true,
          emailSent: false,
          message: "Your details were saved, but email is not configured.",
        },
        { status: 201 }
      );
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "TokenWise <onboarding@resend.dev>",
        to: [email],
        subject: "Thank you for connecting with TokenWise",
        html: `
          <h2>Thank you, ${name}!</h2>
          <p>We have received your details.</p>
          <p>Our team will be in touch regarding AI workload cost optimization.</p>
          <p><strong>Company:</strong> ${company}</p>
          <p>Regards,<br/>TokenWise Team</p>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const emailError = await emailResponse.text();
      console.error("Resend email failed:", emailError);

      return NextResponse.json(
        {
          success: true,
          emailSent: false,
          message: "Your details were saved, but the confirmation email could not be sent.",
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        emailSent: true,
        leadId: data.id,
        message: "Your details were saved and confirmation email was sent.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lead submission failed:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
