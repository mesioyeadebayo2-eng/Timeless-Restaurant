import { NextResponse } from "next/server";
import { getBrevoConfig, sendReservationEmails } from "@/lib/brevo";
import {
  appendAdminNotification,
  readStore,
  writeStore,
  type StoredReservation,
} from "@/lib/store";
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

  const recordReservation = (emailSent: boolean) => {
    const store = readStore();
    const now = new Date().toISOString();
    const entry: StoredReservation = {
      id: crypto.randomUUID(),
      referenceId,
      createdAt: now,
      updatedAt: now,
      name: validation.data.name,
      email: validation.data.email,
      phone: validation.data.phone,
      date: validation.data.date,
      time: validation.data.time,
      guests: validation.data.guests,
      message: validation.data.message,
      status: "PENDING",
      emailSent,
      statusHistory: [
        {
          status: "PENDING",
          timestamp: now,
          actor: "Customer",
          note: `Reservation request submitted for ${validation.data.guests} guest(s) on ${validation.data.date} at ${validation.data.time}.`,
        },
      ],
    };
    store.reservations.unshift(entry);
    appendAdminNotification(store, {
      kind: "NEW_RESERVATION",
      targetId: entry.id,
      reference: entry.referenceId,
      title: `New Reservation Request · ${entry.referenceId}`,
      summary: `${entry.name} · ${entry.guests} guest(s) · ${entry.date} at ${entry.time}`,
      createdAt: now,
    });
    writeStore(store);
  };

  if (!brevo.isConfigured) {
    recordReservation(false);
    return NextResponse.json({
      ok: true,
      mode: "prototype",
      emailSent: false,
      referenceId,
      message:
        "Reservation request saved to Admin dashboard. Brevo email credentials are not configured yet, so automated email was not sent.",
    });
  }

  try {
    await sendReservationEmails(validation.data, referenceId);
    recordReservation(true);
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
    recordReservation(false);
    return NextResponse.json(
      {
        ok: false,
        emailSent: false,
        referenceId,
        message:
          "Your reservation request was saved for review, but we could not send the email notification right now. Please use the Call Us button below if urgent.",
      },
      { status: 502 }
    );
  }
}
