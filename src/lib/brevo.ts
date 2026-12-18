import { RESTAURANT } from "@/data/restaurant";
import type { StoredOrder, StoredReservation } from "./store";
import type { EnquiryInput, ReservationInput } from "./validation";

interface BrevoRecipient {
  email: string;
  name?: string;
}

interface BrevoEmailPayload {
  sender: BrevoRecipient;
  to: BrevoRecipient[];
  replyTo?: BrevoRecipient;
  subject: string;
  htmlContent: string;
  textContent: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function getBrevoConfig() {
  const apiKey = process.env.BREVO_API_KEY?.trim() ?? "";
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() ?? "";
  const senderName =
    process.env.BREVO_SENDER_NAME?.trim() || RESTAURANT.name;
  const notificationEmail =
    process.env.RESTAURANT_NOTIFICATION_EMAIL?.trim() ?? "";

  const isConfigured = Boolean(apiKey && senderEmail && notificationEmail);

  return {
    apiKey,
    senderEmail,
    senderName,
    notificationEmail,
    isConfigured,
  };
}

async function sendBrevoEmail(payload: BrevoEmailPayload): Promise<void> {
  const { apiKey } = getBrevoConfig();
  if (!apiKey) {
    throw new Error("BREVO_API_KEY is not configured.");
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${detail}`);
  }
}

export async function sendReservationEmails(
  input: ReservationInput,
  referenceId: string
): Promise<void> {
  const config = getBrevoConfig();
  if (!config.isConfigured) {
    throw new Error("Brevo environment variables are incomplete.");
  }

  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safePhone = escapeHtml(input.phone);
  const safeDate = escapeHtml(input.date);
  const safeTime = escapeHtml(input.time);
  const safeGuests = escapeHtml(input.guests);
  const safeMessage = escapeHtml(input.message || "None provided");

  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: config.notificationEmail, name: RESTAURANT.name }],
    replyTo: { email: input.email, name: input.name },
    subject: `New Table Reservation Request (${referenceId}) — ${input.name}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
        <h2 style="color: #a40b07;">New Reservation Request — ${RESTAURANT.name}</h2>
        <p><strong>Reference:</strong> ${referenceId}</p>
        <p><strong>Status:</strong> Pending restaurant confirmation</p>
        <hr />
        <p><strong>Guest Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Phone:</strong> ${safePhone}</p>
        <p><strong>Preferred Date:</strong> ${safeDate}</p>
        <p><strong>Preferred Time:</strong> ${safeTime}</p>
        <p><strong>Number of Guests:</strong> ${safeGuests}</p>
        <p><strong>Additional Notes:</strong><br />${safeMessage}</p>
      </div>
    `,
    textContent: [
      `New Reservation Request (${referenceId}) — ${RESTAURANT.name}`,
      `Status: Pending restaurant confirmation`,
      `Guest Name: ${input.name}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone}`,
      `Preferred Date: ${input.date}`,
      `Preferred Time: ${input.time}`,
      `Number of Guests: ${input.guests}`,
      `Additional Notes: ${input.message || "None provided"}`,
    ].join("\n"),
  });

  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: input.email, name: input.name }],
    replyTo: { email: config.notificationEmail, name: RESTAURANT.name },
    subject: `Reservation Request Received (${referenceId}) — ${RESTAURANT.name}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
        <h2 style="color: #a40b07;">We Received Your Reservation Request</h2>
        <p>Hello ${safeName},</p>
        <p>Thank you for requesting a table at <strong>${RESTAURANT.name}</strong>.</p>
        <p><strong>Important:</strong> Your booking is a <strong>request</strong> and is not confirmed until our team contacts you.</p>
        <hr />
        <p><strong>Reference:</strong> ${referenceId}</p>
        <p><strong>Date:</strong> ${safeDate}</p>
        <p><strong>Time:</strong> ${safeTime}</p>
        <p><strong>Guests:</strong> ${safeGuests}</p>
        <p><strong>Notes:</strong> ${safeMessage}</p>
        <hr />
        <p><strong>Location:</strong> ${RESTAURANT.address}</p>
        <p><strong>Contact:</strong> ${RESTAURANT.phoneDisplay}</p>
      </div>
    `,
    textContent: [
      `Hello ${input.name},`,
      ``,
      `Thank you for requesting a table at ${RESTAURANT.name}.`,
      `IMPORTANT: Your booking is a request only until our team confirms availability.`,
      `Reference: ${referenceId}`,
      `Date: ${input.date} at ${input.time} (${input.guests} guests)`,
      `Location: ${RESTAURANT.address}`,
    ].join("\n"),
  });
}

export async function sendReservationDecisionEmail(
  reservation: StoredReservation
): Promise<void> {
  const config = getBrevoConfig();
  if (!config.isConfigured) {
    throw new Error("Brevo environment variables are incomplete.");
  }
  if (reservation.status !== "CONFIRMED" && reservation.status !== "DECLINED") {
    return;
  }

  const isApproved = reservation.status === "CONFIRMED";
  const safeName = escapeHtml(reservation.name);
  const safeDate = escapeHtml(reservation.date);
  const safeTime = escapeHtml(reservation.time);
  const safeGuests = escapeHtml(reservation.guests);
  const safeReason = escapeHtml(
    reservation.decisionReason || "We are unable to accommodate this time slot right now."
  );

  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: reservation.email, name: reservation.name }],
    replyTo: { email: config.notificationEmail, name: RESTAURANT.name },
    subject: isApproved
      ? `Table Reservation Approved (${reservation.referenceId}) — ${RESTAURANT.name}`
      : `Reservation Update — Declined (${reservation.referenceId}) — ${RESTAURANT.name}`,
    htmlContent: isApproved
      ? `
        <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
          <h2 style="color: #0f766e;">Your Table Reservation Is Approved</h2>
          <p>Hello ${safeName},</p>
          <p>Great news! Your table reservation request at <strong>${RESTAURANT.name}</strong> has been <strong>approved</strong>.</p>
          <hr />
          <p><strong>Reference:</strong> ${reservation.referenceId}</p>
          <p><strong>Date:</strong> ${safeDate}</p>
          <p><strong>Time:</strong> ${safeTime}</p>
          <p><strong>Guests:</strong> ${safeGuests}</p>
          ${
            reservation.decisionReason
              ? `<p><strong>Host Note:</strong> ${escapeHtml(reservation.decisionReason)}</p>`
              : ""
          }
          <hr />
          <p><strong>Location:</strong> ${RESTAURANT.address}</p>
          <p><strong>Hours:</strong> ${RESTAURANT.openingHoursSummary}</p>
        </div>
      `
      : `
        <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
          <h2 style="color: #a40b07;">Reservation Request Declined</h2>
          <p>Hello ${safeName},</p>
          <p>We are sorry — your table reservation request (<strong>${reservation.referenceId}</strong> for <strong>${safeDate} at ${safeTime}</strong>) could not be approved.</p>
          <div style="background: #fef2f2; border-left: 4px solid #a40b07; padding: 12px 16px; margin: 16px 0;">
            <p style="margin: 0;"><strong>Reason:</strong> ${safeReason}</p>
          </div>
          <p>Please feel free to submit a new reservation request for another time or call us directly (${RESTAURANT.phoneDisplay}).</p>
          <hr />
          <p><strong>Location:</strong> ${RESTAURANT.address}</p>
        </div>
      `,
    textContent: isApproved
      ? [
          `Hello ${reservation.name},`,
          ``,
          `Your table reservation at ${RESTAURANT.name} has been APPROVED.`,
          `Reference: ${reservation.referenceId}`,
          `Date: ${reservation.date} at ${reservation.time} (${reservation.guests} guests)`,
          reservation.decisionReason ? `Note: ${reservation.decisionReason}` : "",
          `Location: ${RESTAURANT.address}`,
        ]
          .filter(Boolean)
          .join("\n")
      : [
          `Hello ${reservation.name},`,
          ``,
          `Unfortunately, your reservation request (${reservation.referenceId} for ${reservation.date} at ${reservation.time}) was DECLINED.`,
          `Reason: ${reservation.decisionReason || "We are unable to accommodate this time slot right now."}`,
          `Please submit another date/time or call ${RESTAURANT.phoneDisplay}.`,
        ].join("\n"),
  });
}

export async function sendEnquiryEmails(
  input: EnquiryInput,
  referenceId: string
): Promise<void> {
  const config = getBrevoConfig();
  if (!config.isConfigured) {
    throw new Error("Brevo environment variables are incomplete.");
  }

  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safePhone = escapeHtml(input.phone || "Not provided");
  const safeMessage = escapeHtml(input.message);

  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: config.notificationEmail, name: RESTAURANT.name }],
    replyTo: { email: input.email, name: input.name },
    subject: `General Enquiry (${referenceId}) — ${input.name}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
        <h2 style="color: #a40b07;">General Enquiry — ${RESTAURANT.name}</h2>
        <p><strong>Reference:</strong> ${referenceId}</p>
        <hr />
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Phone:</strong> ${safePhone}</p>
        <p><strong>Message:</strong><br />${safeMessage}</p>
      </div>
    `,
    textContent: [
      `General Enquiry (${referenceId}) — ${RESTAURANT.name}`,
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone || "Not provided"}`,
      `Message:\n${input.message}`,
    ].join("\n"),
  });

  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: input.email, name: input.name }],
    replyTo: { email: config.notificationEmail, name: RESTAURANT.name },
    subject: `Enquiry Received (${referenceId}) — ${RESTAURANT.name}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
        <h2 style="color: #a40b07;">Thank You for Contacting ${RESTAURANT.name}</h2>
        <p>Hello ${safeName},</p>
        <p>We have received your general enquiry and will respond shortly.</p>
        <hr />
        <p><strong>Reference:</strong> ${referenceId}</p>
        <p><strong>Your Message:</strong><br />${safeMessage}</p>
        <hr />
        <p>${RESTAURANT.address}</p>
      </div>
    `,
    textContent: [
      `Hello ${input.name},`,
      ``,
      `Thank you for contacting ${RESTAURANT.name}. We have received your enquiry.`,
      `Reference: ${referenceId}`,
      `${RESTAURANT.address}`,
    ].join("\n"),
  });
}

export async function sendOrderEmails(order: StoredOrder): Promise<void> {
  const config = getBrevoConfig();
  if (!config.isConfigured) {
    throw new Error("Brevo environment variables are incomplete.");
  }

  const itemRows = order.items
    .map(
      (i) =>
        `<li>${escapeHtml(i.name)}${i.variationName ? ` (${escapeHtml(i.variationName)})` : ""} × ${i.quantity} — ₦${i.lineTotalNaira.toLocaleString("en-NG")}</li>`
    )
    .join("");

  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: config.notificationEmail, name: RESTAURANT.name }],
    replyTo: order.customerEmail
      ? { email: order.customerEmail, name: order.customerName }
      : undefined,
    subject: `New Order Request (${order.reference}) — ${order.customerName}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
        <h2 style="color: #a40b07;">New Order Request — ${RESTAURANT.name}</h2>
        <p><strong>Reference:</strong> ${order.reference}</p>
        <p><strong>Order Status:</strong> ${order.orderStatus} | <strong>Payment:</strong> ${order.paymentStatus}</p>
        <hr />
        <p><strong>Customer:</strong> ${escapeHtml(order.customerName)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(order.customerPhone)}</p>
        <p><strong>Fulfillment:</strong> ${escapeHtml(order.fulfillmentType)}</p>
        ${
          order.deliveryAddress
            ? `<p><strong>Delivery Address:</strong> ${escapeHtml(order.deliveryAddress)}</p>`
            : ""
        }
        <ul>${itemRows}</ul>
        <p><strong>Subtotal:</strong> ₦${order.subtotalNaira.toLocaleString("en-NG")}</p>
        ${
          order.takeawayFeeNaira > 0
            ? `<p><strong>Takeaway Pack × ${order.takeawayQuantity ?? 1}:</strong> ₦${order.takeawayFeeNaira.toLocaleString("en-NG")}</p>`
            : ""
        }
        <p><strong>Total:</strong> ₦${order.totalNaira.toLocaleString("en-NG")}</p>
      </div>
    `,
    textContent: [
      `New Order Request (${order.reference}) — ${RESTAURANT.name}`,
      `Customer: ${order.customerName} (${order.customerPhone})`,
      `Fulfillment: ${order.fulfillmentType}`,
      `Payment Status: ${order.paymentStatus}`,
      `Total: ₦${order.totalNaira.toLocaleString("en-NG")}`,
    ].join("\n"),
  });

  if (order.customerEmail) {
    await sendBrevoEmail({
      sender: { email: config.senderEmail, name: config.senderName },
      to: [{ email: order.customerEmail, name: order.customerName }],
      replyTo: { email: config.notificationEmail, name: RESTAURANT.name },
      subject: `Order Request Received (${order.reference}) — ${RESTAURANT.name}`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
          <h2 style="color: #a40b07;">Order Request Received</h2>
          <p>Hello ${escapeHtml(order.customerName)},</p>
          <p>We received your order request (<strong>${order.reference}</strong>). Payment status: <strong>${order.paymentStatus}</strong>.</p>
          <ul>${itemRows}</ul>
          <p><strong>Total:</strong> ₦${order.totalNaira.toLocaleString("en-NG")}</p>
          <p>${RESTAURANT.address}</p>
        </div>
      `,
      textContent: `Order request ${order.reference} received by ${RESTAURANT.name}. Total: ₦${order.totalNaira.toLocaleString("en-NG")}. Payment status: ${order.paymentStatus}.`,
    });
  }
}
