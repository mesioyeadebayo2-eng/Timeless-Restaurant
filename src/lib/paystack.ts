import crypto from "node:crypto";

export interface PaystackInitRequest {
  email: string;
  amountNaira: number;
  orderReference: string;
  callbackUrl: string;
}

export interface PaystackInitResponse {
  configured: boolean;
  authorizationUrl?: string;
  reference?: string;
  message: string;
}

export function getPaystackConfig() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim() ?? "";
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY?.trim() ?? "";
  const webhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET?.trim() || secretKey;

  return {
    secretKey,
    publicKey,
    webhookSecret,
    isConfigured: Boolean(secretKey && publicKey),
  };
}

/**
 * Future Paystack transaction initialization blueprint.
 * Remains inactive until client authorizes payment setup and supplies live keys.
 */
export async function initializePaystackPayment(
  request: PaystackInitRequest
): Promise<PaystackInitResponse> {
  const config = getPaystackConfig();
  if (!config.isConfigured) {
    return {
      configured: false,
      message:
        "Online payment via Paystack is not configured yet. Submit your order request or message us on WhatsApp.",
    };
  }

  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: request.email,
      amount: Math.round(request.amountNaira * 100), // kobo
      reference: request.orderReference,
      callback_url: request.callbackUrl,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Paystack initialization error (${response.status}): ${errorText}`);
  }

  const json = (await response.json()) as {
    status: boolean;
    message: string;
    data?: { authorization_url: string; reference: string };
  };

  if (!json.status || !json.data) {
    throw new Error(json.message || "Paystack failed to initialize transaction.");
  }

  return {
    configured: true,
    authorizationUrl: json.data.authorization_url,
    reference: json.data.reference,
    message: json.message,
  };
}

export async function verifyPaystackTransaction(reference: string): Promise<{
  verified: boolean;
  amountKobo: number;
  status: string;
}> {
  const config = getPaystackConfig();
  if (!config.isConfigured) {
    throw new Error("Paystack is not configured.");
  }

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Paystack verify error (${response.status})`);
  }

  const json = (await response.json()) as {
    status: boolean;
    data?: { status: string; amount: number };
  };

  return {
    verified: Boolean(json.status && json.data?.status === "success"),
    amountKobo: json.data?.amount ?? 0,
    status: json.data?.status ?? "unknown",
  };
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const config = getPaystackConfig();
  if (!config.webhookSecret || !signatureHeader) return false;

  const computed = crypto
    .createHmac("sha512", config.webhookSecret)
    .update(rawBody)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(computed),
      Buffer.from(signatureHeader)
    );
  } catch {
    return false;
  }
}
