import { NextResponse } from "next/server";
import {
  getPaystackConfig,
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
} from "@/lib/paystack";
import { readStore, writeStore } from "@/lib/store";

export async function POST(request: Request) {
  const config = getPaystackConfig();
  if (!config.isConfigured) {
    return NextResponse.json(
      { ok: false, message: "Paystack webhook is not configured yet." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ ok: false, message: "Invalid signature." }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    const verification = await verifyPaystackTransaction(event.data.reference);
    if (verification.verified) {
      const store = readStore();
      const target = store.orders.find(
        (o) => o.reference === event.data?.reference
      );
      if (target && verification.amountKobo >= Math.round(target.totalNaira * 100)) {
        const now = new Date().toISOString();
        target.paymentStatus = "PAID";
        target.paymentReference = event.data.reference;
        if (target.orderStatus === "PENDING_CONFIRMATION") {
          target.orderStatus = "CONFIRMED";
          if (!target.estimatedTimeNote) {
            target.estimatedTimeNote = "Estimated 25–35 mins";
          }
        }
        target.updatedAt = now;
        target.statusHistory = [
          ...(target.statusHistory ?? []),
          {
            status: target.orderStatus,
            timestamp: now,
            actor: "Paystack Webhook",
            note: `Payment verified (${event.data.reference}).`,
          },
        ];
        writeStore(store);
      }
    }
  }

  return NextResponse.json({ ok: true });
}
