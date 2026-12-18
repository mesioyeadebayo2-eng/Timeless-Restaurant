import { NextResponse } from "next/server";
import { getBrevoConfig, sendEnquiryEmails } from "@/lib/brevo";
import { validateEnquiryInput } from "@/lib/validation";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateEnquiryInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the highlighted enquiry fields.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const referenceId = `ENQ-${Date.now().toString(36).toUpperCase()}`;
  const brevo = getBrevoConfig();

  if (!brevo.isConfigured) {
    return NextResponse.json({
      ok: true,
      mode: "prototype",
      emailSent: false,
      referenceId,
      message:
        "Prototype mode: your enquiry passed validation, but Brevo email credentials are not configured yet so no email was sent.",
    });
  }

  try {
    await sendEnquiryEmails(validation.data, referenceId);
    return NextResponse.json({
      ok: true,
      mode: "live",
      emailSent: true,
      referenceId,
      message: "Your enquiry has been sent and a confirmation copy was emailed to you.",
    });
  } catch (error) {
    console.error("Failed to send Brevo enquiry email:", error);
    return NextResponse.json(
      {
        ok: false,
        emailSent: false,
        message:
          "We could not deliver your enquiry by email right now. Please use the call or WhatsApp button below.",
      },
      { status: 502 }
    );
  }
}
