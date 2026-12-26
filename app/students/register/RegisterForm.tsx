"use client";

import { useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";

type RegisterResponse = {
  ok: boolean;
  email: string;
  emailSent: boolean;
  setupUrl?: string; // dev only
};

const EMPTY = {
  fullName: "",
  email: "",
  phone: "",
  institution: "",
  programme: "",
  levelOfStudy: "",
  expectedCompletionYear: "",
  hometown: "",
  fathersHometown: "",
  mothersHometown: "",
  nativity: "",
  aspirations: "",
};

const field =
  "w-full rounded-xl border border-green-900/15 bg-white px-4 py-3 text-green-950 outline-none transition-colors placeholder:text-green-900/35 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20";

export function RegisterForm() {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<RegisterResponse | null>(null);

  const set = (k: keyof typeof EMPTY) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.fullName.trim().length < 2) return setError("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return setError("Enter a valid email address.");
    if (form.phone.trim().length < 5) return setError("Enter your phone number.");
    if (form.institution.trim().length < 2)
      return setError("Enter the school or institution you attend.");
    if (form.programme.trim().length < 2)
      return setError("Enter your programme or course of study.");
    if (!form.levelOfStudy.trim()) return setError("Enter your level or year of study.");
    if (form.nativity.trim().length < 2)
      return setError("Enter your nativity — the town or traditional area you are a native of.");
    if (form.fathersHometown.trim().length < 2)
      return setError("Enter your father's hometown.");
    if (form.mothersHometown.trim().length < 2)
      return setError("Enter your mother's hometown.");
    if (form.aspirations.trim().length < 10)
      return setError("Tell us a little about your aspirations (at least a sentence).");

    const year = form.expectedCompletionYear.trim()
      ? Number(form.expectedCompletionYear)
      : null;
    if (year !== null && (!Number.isInteger(year) || year < 2000 || year > 2100)) {
      return setError("Enter a valid completion year, e.g. 2028.");
    }

    setSubmitting(true);
    try {
      const out = await api.post<RegisterResponse>("/students/register", {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        institution: form.institution.trim(),
        programme: form.programme.trim(),
        levelOfStudy: form.levelOfStudy.trim(),
        expectedCompletionYear: year,
        hometown: form.hometown.trim(),
        fathersHometown: form.fathersHometown.trim(),
        mothersHometown: form.mothersHometown.trim(),
        nativity: form.nativity.trim(),
        aspirations: form.aspirations.trim(),
      });
      setDone(out);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "We couldn't complete your registration. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-3xl border border-green-900/10 bg-white p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-5 font-display text-3xl font-semibold text-green-950">
          Check your email
        </h2>
        <p className="mt-3 text-sm text-green-900/70">
          {done.emailSent ? (
            <>
              We&apos;ve sent a link to <strong>{done.email}</strong>. Open it to
              confirm your email and create your password. Check your spam folder
              if it isn&apos;t there in a few minutes.
            </>
          ) : (
            <>
              Your registration is saved, but we couldn&apos;t send the email to{" "}
              <strong>{done.email}</strong> just now. Use{" "}
              <Link href="/students/login" className="font-semibold underline">
                Student sign in
              </Link>{" "}
              to have the link sent again.
            </>
          )}
        </p>
        {done.setupUrl && (
          <p className="mt-5 rounded-xl border border-dashed border-amber-400 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Dev mode:{" "}
            <a href={done.setupUrl} className="break-all font-semibold underline">
              open the setup link
            </a>
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-green-900/10 bg-white p-8 sm:p-10"
      noValidate
    >
      <h2 className="font-display text-3xl font-semibold text-green-950">
        Register as a student
      </h2>
      <p className="mt-2 text-sm text-green-900/60">
        Takes a minute. We&apos;ll email you a link to confirm your address and
        choose a password.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-green-900">Full Name *</label>
          <input className={field} autoComplete="name" placeholder="Your full name" value={form.fullName} onChange={set("fullName")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Email *</label>
          <input type="email" className={field} autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Phone *</label>
          <input className={field} autoComplete="tel" placeholder="055 000 0000" value={form.phone} onChange={set("phone")} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-green-900">School / Institution *</label>
          <input className={field} placeholder="e.g. University of Mines and Technology" value={form.institution} onChange={set("institution")} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-green-900">Programme of Study *</label>
          <input className={field} placeholder="e.g. BSc Geomatic Engineering" value={form.programme} onChange={set("programme")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Level / Year *</label>
          <input className={field} placeholder="e.g. Level 200" value={form.levelOfStudy} onChange={set("levelOfStudy")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Expected Completion Year</label>
          <input type="number" inputMode="numeric" className={field} placeholder="e.g. 2028" value={form.expectedCompletionYear} onChange={set("expectedCompletionYear")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Nativity *</label>
          <input className={field} placeholder="e.g. Wassa Amenfi" value={form.nativity} onChange={set("nativity")} />
          <p className="mt-1 text-xs text-green-900/55">The town or traditional area you are a native of.</p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Your Hometown (optional)</label>
          <input className={field} placeholder="Your hometown" value={form.hometown} onChange={set("hometown")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Father&apos;s Hometown *</label>
          <input className={field} placeholder="Your father's hometown" value={form.fathersHometown} onChange={set("fathersHometown")} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-green-900">Mother&apos;s Hometown *</label>
          <input className={field} placeholder="Your mother's hometown" value={form.mothersHometown} onChange={set("mothersHometown")} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-green-900">Your Aspirations *</label>
          <textarea
            rows={4}
            maxLength={2000}
            className={`${field} resize-none`}
            placeholder="What do you hope to achieve in your studies and career, and how would you like to contribute to Wassa?"
            value={form.aspirations}
            onChange={set("aspirations")}
          />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-gold-400/50 bg-gold-400/10 px-5 py-4 text-sm text-green-900/80">
        Student accounts can make voluntary contributions only. They are not
        Full Membership: no registration fee, no dues, and no voting or
        office-holding rights.
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-4 text-base font-semibold text-green-950 shadow-lg shadow-gold-500/25 transition-all hover:-translate-y-0.5 hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {submitting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-green-950/30 border-t-green-950" />
            Registering…
          </>
        ) : (
          "Register"
        )}
      </button>
    </form>
  );
}
