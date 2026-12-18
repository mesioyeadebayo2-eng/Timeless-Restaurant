import { NextResponse } from "next/server";
import { getPaystackConfig, initializePaystackPayment } from "@/lib/paystack";

export async function POST(request: Request) {
  const config = getPaystackConfig();
  if (!config.isConfigured) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "Paystack online payment is not activated yet. It will be enabled once the restaurant authorizes and configures its Paystack keys.",
      },
      { status: 503 }
    );
  }

  let body: { email?: string; amountNaira?: number; orderReference?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.email || !body.amountNaira || !body.orderReference) {
    return NextResponse.json(
      { ok: false, message: "Missing email, amountNaira, or orderReference." },
      { status: 400 }
    );
  }

  try {
    const origin = new URL(request.url).origin;
    const init = await initializePaystackPayment({
      email: body.email,
      amountNaira: body.amountNaira,
      orderReference: body.orderReference,
      callbackUrl: `${origin}/checkout?ref=${encodeURIComponent(body.orderReference)}`,
    });
    return NextResponse.json({ ok: true, ...init });
  } catch (error) {
    console.error("Paystack init failed:", error);
    return NextResponse.json(
      { ok: false, message: "Could not initialize Paystack payment." },
      { status: 502 }
    );
  }
}
