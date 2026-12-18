import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { normalizePhoneForMatch } from "@/lib/orderLifecycle";
import { buildPublicOrderView, readStore } from "@/lib/store";

function safeTokenMatch(expected: string | undefined, provided: string): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference")?.trim() ?? "";
  const token = searchParams.get("token")?.trim() ?? "";
  const phone = searchParams.get("phone")?.trim() ?? "";

  if (!reference) {
    return NextResponse.json(
      { ok: false, message: "Please enter an order reference (e.g. ORD-...)." },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  if (!token && !phone) {
    return NextResponse.json(
      {
        ok: false,
        requiresVerification: true,
        message: "Verification required. Enter the phone number used at checkout or open your direct tracking link.",
      },
      { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const store = readStore();
  const order = store.orders.find(
    (entry) => entry.reference.toUpperCase() === reference.toUpperCase()
  );

  let verified = false;
  if (order) {
    if (token && safeTokenMatch(order.trackingToken, token)) {
      verified = true;
    } else if (phone) {
      const normalizedProvided = normalizePhoneForMatch(phone);
      const normalizedStored = normalizePhoneForMatch(order.customerPhone);
      if (normalizedProvided.length >= 7 && normalizedProvided === normalizedStored) {
        verified = true;
      }
    }
  }

  if (!order || !verified) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "We could not match that order reference with your verification details. Please check your reference and phone number.",
      },
      { status: 404, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      order: buildPublicOrderView(order),
      realtimeConfigured: false,
      pollingIntervalSeconds: 15,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
