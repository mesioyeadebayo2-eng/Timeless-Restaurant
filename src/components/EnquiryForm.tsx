"use client";

import { useState, type FormEvent } from "react";
import { buildWhatsAppUrl, RESTAURANT } from "@/data/restaurant";
import {
  validateEnquiryInput,
  type EnquiryInput,
  type ValidationErrors,
} from "@/lib/validation";

interface ApiResult {
  ok: boolean;
  mode?: "live" | "prototype";
  emailSent?: boolean;
  referenceId?: string;
  whatsappUrl?: string;
  message: string;
}

const INITIAL_FORM: EnquiryInput = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export function EnquiryForm() {
  const [form, setForm] = useState<EnquiryInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors<keyof EnquiryInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  const updateField = (field: keyof EnquiryInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setResult(null);

    const check = validateEnquiryInput(form as unknown as Record<string, unknown>);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    const waUrl = buildWhatsAppUrl(
      [
        "Hello TIMELESS RESTAURANT, I have a general enquiry:",
        `Name: ${check.data.name}`,
        `Email: ${check.data.email}`,
        check.data.phone ? `Phone: ${check.data.phone}` : null,
        `Message: ${check.data.message}`,
      ]
        .filter(Boolean)
        .join("\n")
    );

    window.open(waUrl, "_blank", "noopener,noreferrer");

    setSubmitting(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });
      const payload = (await response.json()) as ApiResult & {
        errors?: ValidationErrors<keyof EnquiryInput>;
      };

      if (!response.ok && payload.errors) {
        setErrors(payload.errors);
      }
      setResult({
        ok: true,
        whatsappUrl: waUrl,
        emailSent: payload.emailSent,
        message:
          "Your enquiry has been opened in WhatsApp with your message prefilled. If WhatsApp did not launch automatically, tap Continue on WhatsApp below.",
      });

      if (check.valid) {
        setForm(INITIAL_FORM);
      }
    } catch {
      setResult({
        ok: true,
        whatsappUrl: waUrl,
        emailSent: false,
        message:
          "Your enquiry has been opened in WhatsApp. If WhatsApp did not launch automatically, use the button below.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="enq-name" className="eyebrow mb-2 block text-white/85">
            Your Name *
          </label>
          <input
            id="enq-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Your full name"
            aria-invalid={Boolean(errors.name)}
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
          />
          {errors.name && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="enq-email" className="eyebrow mb-2 block text-white/85">
            Email Address *
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
          />
          {errors.email && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="enq-phone" className="eyebrow mb-2 block text-white/85">
            Phone Number (Optional)
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="0803 000 0000"
            aria-invalid={Boolean(errors.phone)}
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
          />
          {errors.phone && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="eyebrow mb-2 block text-white/85">
          Message *
        </label>
        <textarea
          id="enq-message"
          name="message"
          rows={5}
          required
          value={form.message}
          onChange={(e) => updateField("message", e.target.value)}
          placeholder="How can TIMELESS RESTAURANT help you?"
          aria-invalid={Boolean(errors.message)}
          className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
        />
        {errors.message && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.message}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#f4161c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Opening WhatsApp..." : "General Enquiry"}
        </button>

        <a
          href={RESTAURANT.phoneHref}
          className="inline-flex items-center justify-center border border-white/20 bg-[#010200] px-5 py-3.5 text-sm font-medium text-[#f8f2f2] transition-colors hover:border-white/50"
        >
          Call Us
        </a>
      </div>

      {result && (
        <div
          role="status"
          className={`border p-5 text-sm leading-relaxed ${
            !result.ok
              ? "border-[#f4161c] bg-[#f4161c]/10 text-white"
              : "border-emerald-500/60 bg-emerald-950/30 text-white"
          }`}
        >
          <p className="font-medium">
            {result.ok ? "Enquiry Ready on WhatsApp" : "Submission Issue"}
          </p>
          <p className="mt-1.5 text-[#c7c7c7]">{result.message}</p>
          {result.referenceId && (
            <p className="mt-2 text-xs uppercase tracking-[0.12em] text-white/75">
              Reference: {result.referenceId}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={result.whatsappUrl ?? RESTAURANT.whatsappEnquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#f4161c] bg-[#a40b07] px-4 py-2 text-xs uppercase tracking-[0.1em] text-white hover:bg-[#f4161c]"
            >
              Continue on WhatsApp ↗
            </a>
            <a
              href={RESTAURANT.phoneHref}
              className="border border-white/25 bg-[#010200] px-4 py-2 text-xs uppercase tracking-[0.1em] text-white hover:border-white"
            >
              Call Us
            </a>
          </div>
        </div>
      )}
    </form>
  );
}
