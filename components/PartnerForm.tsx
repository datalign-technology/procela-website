"use client";

import { useState } from "react";
import Link from "next/link";

// The partnership tracks shown on /partners, reused as the form's dropdown.
export const PARTNER_TYPES = [
  "Solution / implementation partner",
  "Technology / integration partner",
  "Reseller / channel partner",
  "Referral partner",
  "Not sure yet",
] as const;

export default function PartnerForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("sending");

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = { ...Object.fromEntries(fd.entries()), intent: "partner" };

    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="form-success" role="status">
        <h3>Thanks — we&apos;ll be in touch.</h3>
        <p>
          A member of the Procela partnerships team will reach out shortly to talk
          through how we&apos;d work together.
        </p>
      </div>
    );
  }

  return (
    <form className="form-wrap" aria-busy={status === "sending"} onSubmit={handleSubmit}>
      <div className="form-grid">
        <p className="form-legend">
          <span className="req" aria-hidden="true">*</span> Required
        </p>
        <div className="field">
          <label htmlFor="name">
            Full name <span className="req" aria-hidden="true">*</span>
          </label>
          <input id="name" name="name" type="text" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="email">
            Work email <span className="req" aria-hidden="true">*</span>
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="company">
              Company <span className="req" aria-hidden="true">*</span>
            </label>
            <input id="company" name="company" type="text" autoComplete="organization" required />
          </div>
          <div className="field">
            <label htmlFor="website">Company website</label>
            <input id="website" name="website" type="url" placeholder="https://" autoComplete="url" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="role">Job title / role</label>
            <input id="role" name="role" type="text" autoComplete="organization-title" />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="partnerType">
              Partnership type <span className="req" aria-hidden="true">*</span>
            </label>
            <select id="partnerType" name="partnerType" defaultValue="" required>
              <option value="" disabled>
                Select a partnership type
              </option>
              {PARTNER_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="companySize">Company size</label>
            <select id="companySize" name="companySize" defaultValue="">
              <option value="" disabled>
                Select a size
              </option>
              <option>1–50</option>
              <option>51–200</option>
              <option>201–1,000</option>
              <option>1,000+</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="message">How would you like to partner?</label>
          <textarea
            id="message"
            name="message"
            placeholder="Tell us about your firm, the clients or industries you serve, and how you'd want to work with Procela."
          />
        </div>

        {/* Honeypot: hidden from users, catches bots. */}
        <div className="hp" aria-hidden="true">
          <label htmlFor="company_website">Company website</label>
          <input
            id="company_website"
            name="company_website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn-primary-lg full"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending…" : "Apply to partner"}
        </button>
      </div>
      <p className="form-note">
        By submitting, you agree to our{" "}
        <Link href="/terms">Terms of Service</Link> and{" "}
        <Link href="/privacy">Privacy Policy</Link>. We&apos;ll only use your details to
        contact you about partnering with Procela.
      </p>
    </form>
  );
}
