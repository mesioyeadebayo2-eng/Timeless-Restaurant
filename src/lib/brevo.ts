import { RESTAURANT } from "@/data/restaurant";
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

  // 1. Restaurant notification email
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
        <hr />
        <p style="font-size: 12px; color: #555;">Please contact the guest by phone or reply to this email to confirm availability.</p>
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

  // 2. Customer confirmation email (explicitly notes it is a request until confirmed)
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
        <p><strong>Important:</strong> Your booking is a <strong>request</strong> and is not confirmed until a member of our team contacts you to confirm table availability.</p>
        <hr />
        <p><strong>Reference:</strong> ${referenceId}</p>
        <p><strong>Date:</strong> ${safeDate}</p>
        <p><strong>Time:</strong> ${safeTime}</p>
        <p><strong>Guests:</strong> ${safeGuests}</p>
        <p><strong>Notes:</strong> ${safeMessage}</p>
        <hr />
        <p><strong>Location:</strong> ${RESTAURANT.address}</p>
        <p><strong>Phone:</strong> ${RESTAURANT.phoneDisplay}</p>
      </div>
    `,
    textContent: [
      `Hello ${input.name},`,
      ``,
      `Thank you for requesting a table at ${RESTAURANT.name}.`,
      `IMPORTANT: Your booking is a request only until our team confirms availability.`,
      ``,
      `Reference: ${referenceId}`,
      `Date: ${input.date}`,
      `Time: ${input.time}`,
      `Guests: ${input.guests}`,
      `Notes: ${input.message || "None provided"}`,
      ``,
      `Location: ${RESTAURANT.address}`,
      `Phone: ${RESTAURANT.phoneDisplay}`,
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
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message);

  // 1. Restaurant notification email
  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: config.notificationEmail, name: RESTAURANT.name }],
    replyTo: { email: input.email, name: input.name },
    subject: `Customer Enquiry (${referenceId}): ${input.subject} — ${input.name}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
        <h2 style="color: #a40b07;">New Customer Enquiry — ${RESTAURANT.name}</h2>
        <p><strong>Reference:</strong> ${referenceId}</p>
        <p><strong>Topic:</strong> ${safeSubject}</p>
        <hr />
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Phone:</strong> ${safePhone}</p>
        <p><strong>Message:</strong><br />${safeMessage}</p>
      </div>
    `,
    textContent: [
      `New Customer Enquiry (${referenceId}) — ${RESTAURANT.name}`,
      `Topic: ${input.subject}`,
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone || "Not provided"}`,
      `Message:\n${input.message}`,
    ].join("\n"),
  });

  // 2. Customer confirmation email
  await sendBrevoEmail({
    sender: { email: config.senderEmail, name: config.senderName },
    to: [{ email: input.email, name: input.name }],
    replyTo: { email: config.notificationEmail, name: RESTAURANT.name },
    subject: `Enquiry Received (${referenceId}) — ${RESTAURANT.name}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; color: #111; max-width: 600px;">
        <h2 style="color: #a40b07;">Thank You for Contacting ${RESTAURANT.name}</h2>
        <p>Hello ${safeName},</p>
        <p>We have received your message and will respond as soon as possible.</p>
        <hr />
        <p><strong>Reference:</strong> ${referenceId}</p>
        <p><strong>Topic:</strong> ${safeSubject}</p>
        <p><strong>Your Message:</strong><br />${safeMessage}</p>
        <hr />
        <p>Need an immediate reply? Call us on <strong>${RESTAURANT.phoneDisplay}</strong>.</p>
        <p>${RESTAURANT.address}</p>
      </div>
    `,
    textContent: [
      `Hello ${input.name},`,
      ``,
      `Thank you for contacting ${RESTAURANT.name}. We have received your message.`,
      `Reference: ${referenceId}`,
      `Topic: ${input.subject}`,
      ``,
      `Need an immediate reply? Call ${RESTAURANT.phoneDisplay}.`,
      `${RESTAURANT.address}`,
    ].join("\n"),
  });
}
