import { NextResponse } from "next/server";
import { getBrevoConfig, sendReservationEmails } from "@/lib/brevo";
import { validateReservationInput } from "@/lib/validation";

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

  const validation = validateReservationInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the highlighted reservation fields.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const referenceId = `TR-${Date.now().toString(36).toUpperCase()}`;
  const brevo = getBrevoConfig();

  if (!brevo.isConfigured) {
    return NextResponse.json({
      ok: true,
      mode: "prototype",
      emailSent: false,
      referenceId,
      message:
        "Prototype mode: your reservation request passed validation, but Brevo email credentials are not configured yet so no email was sent.",
    });
  }

  try {
    await sendReservationEmails(validation.data, referenceId);
    return NextResponse.json({
      ok: true,
      mode: "live",
      emailSent: true,
      referenceId,
      message:
        "Reservation request sent. Please note your table is a request until confirmed by TIMELESS RESTAURANT.",
    });
  } catch (error) {
    console.error("Failed to send Brevo reservation email:", error);
    return NextResponse.json(
      {
        ok: false,
        emailSent: false,
        message:
          "We could not send the email notification right now. Please call +234 916 742 5158 directly.",
      },
      { status: 502 }
    );
  }
}
