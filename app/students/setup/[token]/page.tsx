"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { api, ApiError } from "@/lib/api";

type Status = {
  valid: boolean;
  purpose: "verify" | "reset" | null;
  fullName: string | null;
};

const field =
  "w-full rounded-xl border border-green-900/15 bg-white px-4 py-3 text-green-950 outline-none transition-colors placeholder:text-green-900/35 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20";

// The one page behind every student email link: first-time setup (confirms the
// address and sets a password) and password resets.
export default function StudentSetupPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();
  const [status, setStatus] = useState<Status | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Status>(`/students/setup/${encodeURIComponent(token)}/status`)
      .then(setStatus)
      .catch(() => setStatus({ valid: false, purpose: null, fullName: null }));
  }, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The passwords don't match.");
    setSaving(true);
    try {
      await api.post("/students/setup", { token, password });
      router.push("/students/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't save your password. Please try again."
      );
      setSaving(false);
    }
  };

  const first = status?.purpose === "verify";

  return (
    <main className="bg-cream">
      <Navbar />
      <section className="relative min-h-screen overflow-hidden bg-green-950 pt-32 pb-20 texture-grain">
        <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-green-700/35 blur-3xl" />
        <div className="mx-auto flex max-w-5xl items-center justify-center px-6">
          <div className="w-full max-w-md rounded-3xl border border-cream/10 bg-cream p-8 shadow-2xl shadow-black/30 sm:p-10">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
              WPN Students
            </div>

            {status === null && (
              <div className="mt-8 flex justify-center">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-green-900/20 border-t-green-800" />
              </div>
            )}

            {status && !status.valid && (
              <>
                <h1 className="mt-3 font-display text-3xl font-semibold text-green-950">
                  This link has expired
                </h1>
                <p className="mt-3 text-sm text-green-900/70">
                  It may already have been used, or it&apos;s past its expiry.
                  You can have a fresh one emailed from the sign-in page.
                </p>
                <Link
                  href="/students/login"
                  className="mt-7 inline-flex rounded-full bg-gold-500 px-7 py-3 text-sm font-semibold text-green-950 transition-all hover:-translate-y-0.5 hover:bg-gold-400"
                >
                  Go to student sign in
                </Link>
              </>
            )}

            {status?.valid && (
              <form onSubmit={submit} noValidate>
                <h1 className="mt-3 font-display text-3xl font-semibold text-green-950">
                  {first ? "Create your password" : "Choose a new password"}
                </h1>
                <p className="mt-2 text-sm text-green-900/70">
                  {first
                    ? `Welcome${status.fullName ? `, ${status.fullName.split(/\s+/)[0]}` : ""}! Your email is confirmed once you set a password.`
                    : "Enter a new password for your student account."}
                </p>

                <div className="mt-6 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-green-900">Password</label>
                    <div className="relative">
                      <input
                        type={showPw ? "text" : "password"}
                        autoComplete="new-password"
                        className={`${field} pr-14`}
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute inset-y-0 right-3 flex items-center text-xs font-semibold uppercase tracking-wider text-green-900/60 hover:text-green-900"
                      >
                        {showPw ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-green-900">Confirm password</label>
                    <input
                      type={showPw ? "text" : "password"}
                      autoComplete="new-password"
                      className={field}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                    />
                  </div>
                </div>

                {error && (
                  <div className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 font-semibold text-green-950 shadow-lg shadow-gold-500/20 transition-all hover:-translate-y-0.5 hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? "Saving…" : first ? "Finish registration" : "Save password"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
