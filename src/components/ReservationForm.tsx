"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { RESTAURANT } from "@/data/restaurant";
import {
  getLocalTodayIso,
  validateReservationInput,
  type ReservationInput,
  type ValidationErrors,
} from "@/lib/validation";

const TIME_SLOTS = [
  "08:30",
  "09:30",
  "10:30",
  "11:30",
  "12:30",
  "13:30",
  "14:30",
  "15:30",
  "16:30",
  "17:30",
  "18:30",
  "19:30",
  "20:30",
  "21:00",
];

interface ApiResult {
  ok: boolean;
  mode?: "live" | "prototype";
  emailSent?: boolean;
  referenceId?: string;
  message: string;
}

const INITIAL_FORM: ReservationInput = {
  name: "",
  email: "",
  phone: "",
  date: "",
  time: "18:30",
  guests: "2",
  message: "",
};

const subscribeNoop = () => () => {};

export function ReservationForm() {
  const [form, setForm] = useState<ReservationInput>(INITIAL_FORM);
  const todayIso = useSyncExternalStore(
    subscribeNoop,
    () => getLocalTodayIso(),
    () => ""
  );
  const effectiveDate = form.date || todayIso;
  const [errors, setErrors] = useState<ValidationErrors<keyof ReservationInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  const updateField = (field: keyof ReservationInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setResult(null);

    const check = validateReservationInput({
      ...form,
      date: effectiveDate,
    } as unknown as Record<string, unknown>);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });
      const payload = (await response.json()) as ApiResult & {
        errors?: ValidationErrors<keyof ReservationInput>;
      };

      if (!response.ok && payload.errors) {
        setErrors(payload.errors);
      }
      setResult(payload);

      if (payload.ok && payload.emailSent) {
        setForm({ ...INITIAL_FORM, date: todayIso });
      }
    } catch {
      setResult({
        ok: false,
        emailSent: false,
        message:
          "Network error while submitting your request. Please check your connection or call +234 916 742 5158.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="border border-[#a40b07]/60 bg-[#a40b07]/15 px-4 py-3 text-xs leading-relaxed text-[#f8f2f2]">
        <strong className="uppercase tracking-[0.12em] text-[#fdd835]">
          Request Notice:
        </strong>{" "}
        Submitting this form sends a <strong>reservation request</strong>. Your table is not
        confirmed until TIMELESS RESTAURANT replies or contacts you on {RESTAURANT.phoneDisplay}.
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="res-name" className="eyebrow mb-2 block text-white/85">
            Customer Name *
          </label>
          <input
            id="res-name"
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
          <label htmlFor="res-email" className="eyebrow mb-2 block text-white/85">
            Email Address *
          </label>
          <input
            id="res-email"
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
          <label htmlFor="res-phone" className="eyebrow mb-2 block text-white/85">
            Phone Number *
          </label>
          <input
            id="res-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="+234 ..."
            aria-invalid={Boolean(errors.phone)}
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
          />
          {errors.phone && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="res-guests" className="eyebrow mb-2 block text-white/85">
            Number of Guests *
          </label>
          <select
            id="res-guests"
            name="guests"
            value={form.guests}
            onChange={(e) => updateField("guests", e.target.value)}
            aria-invalid={Boolean(errors.guests)}
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white focus:border-[#f4161c] focus:outline-none"
          >
            {Array.from({ length: 12 }, (_, idx) => String(idx + 1)).map((count) => (
              <option key={count} value={count}>
                {count} {count === "1" ? "guest" : "guests"}
              </option>
            ))}
            <option value="15">15 guests (group)</option>
            <option value="20">20 guests (group)</option>
          </select>
          {errors.guests && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.guests}</p>}
        </div>

        <div>
          <label htmlFor="res-date" className="eyebrow mb-2 block text-white/85">
            Preferred Date *
          </label>
          <input
            id="res-date"
            name="date"
            type="date"
            required
            min={todayIso}
            value={effectiveDate}
            onChange={(e) => updateField("date", e.target.value)}
            aria-invalid={Boolean(errors.date)}
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white [color-scheme:dark] focus:border-[#f4161c] focus:outline-none"
          />
          {errors.date && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="res-time" className="eyebrow mb-2 block text-white/85">
            Preferred Time *
          </label>
          <select
            id="res-time"
            name="time"
            value={form.time}
            onChange={(e) => updateField("time", e.target.value)}
            aria-invalid={Boolean(errors.time)}
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white focus:border-[#f4161c] focus:outline-none"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-white/50">
            Note: Thu &amp; Sun open at 10:00 AM; other days open at 8:00 AM.
          </p>
          {errors.time && <p className="mt-1 text-xs text-[#f4161c]">{errors.time}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="res-message" className="eyebrow mb-2 block text-white/85">
          Additional Message (Optional)
        </label>
        <textarea
          id="res-message"
          name="message"
          rows={4}
          value={form.message}
          onChange={(e) => updateField("message", e.target.value)}
          placeholder="Seating preference, celebration note, dietary allergies, or timing details..."
          aria-invalid={Boolean(errors.message)}
          className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
        />
        {errors.message && <p className="mt-1.5 text-xs text-[#f4161c]">{errors.message}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center border border-[#f4161c] bg-[#a40b07] px-7 py-3.5 text-sm font-medium tracking-[0.02em] text-white transition-colors hover:bg-[#f4161c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting request..." : "Send reservation request"}
        </button>

        <a
          href={RESTAURANT.phoneHref}
          className="text-xs uppercase tracking-[0.12em] text-[#c7c7c7] underline decoration-white/25 underline-offset-4 hover:text-white"
        >
          Or call {RESTAURANT.phoneDisplay}
        </a>
      </div>

      {result && (
        <div
          role="status"
          className={`border p-5 text-sm leading-relaxed ${
            !result.ok
              ? "border-[#f4161c] bg-[#f4161c]/10 text-white"
              : result.emailSent
              ? "border-emerald-500/60 bg-emerald-950/30 text-white"
              : "border-[#fdd835]/60 bg-[#fdd835]/10 text-[#f8f2f2]"
          }`}
        >
          <p className="font-medium">
            {result.mode === "prototype"
              ? "Prototype Validation Passed — Email Not Sent Yet"
              : result.ok
              ? "Reservation Request Submitted"
              : "Submission Issue"}
          </p>
          <p className="mt-1.5 text-[#c7c7c7]">{result.message}</p>
          {result.referenceId && (
            <p className="mt-2 text-xs uppercase tracking-[0.12em] text-white/75">
              Reference: {result.referenceId}
            </p>
          )}
          {result.mode === "prototype" && (
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={RESTAURANT.phoneHref}
                className="border border-white/25 bg-[#010200] px-4 py-2 text-xs uppercase tracking-[0.1em] text-white hover:border-white"
              >
                Call {RESTAURANT.phoneDisplay}
              </a>
              <a
                href={RESTAURANT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/25 bg-[#010200] px-4 py-2 text-xs uppercase tracking-[0.1em] text-white hover:border-white"
              >
                Message on WhatsApp ↗
              </a>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
