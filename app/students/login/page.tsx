"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { api, ApiError } from "@/lib/api";

const field =
  "w-full rounded-xl border border-green-900/15 bg-white px-4 py-3 text-green-950 outline-none transition-colors placeholder:text-green-900/35 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20";

function StudentLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // "Forgot password / never got the email" box.
  const [linkEmail, setLinkEmail] = useState<string | null>(null);
  const [link, setLink] = useState<"idle" | "sending" | "sent">("idle");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const linkAddress = (linkEmail ?? form.email).trim();

  useEffect(() => {
    api
      .get("/students/me")
      .then(() => router.replace("/students/dashboard"))
      .catch(() => {
        // Not signed in as a student.
      });
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/students/login", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      const rawNext = searchParams.get("next");
      const next =
        rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : null;
      router.push(next || "/students/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign in failed. Please try again.");
      setLoading(false);
    }
  };

  const sendLink = async () => {
    setLinkError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(linkAddress)) {
      setLinkError("Enter the email you registered with.");
      return;
    }
    setLink("sending");
    try {
      const out = await api.post<{ ok: boolean; setupUrl?: string }>(
        "/students/send-link",
        { email: linkAddress.toLowerCase() }
      );
      setDevUrl(out.setupUrl ?? null);
      setLink("sent");
    } catch (err) {
      setLink("idle");
      setLinkError(err instanceof ApiError ? err.message : "Couldn't send the link. Please try again.");
    }
  };

  return (
    <main className="bg-cream">
      <Navbar />
      <section className="relative min-h-screen overflow-hidden bg-green-950 pt-32 pb-20 texture-grain">
        <div className="pointer-events-none absolute -right-32 -top-24 h-112 w-md rounded-full bg-green-700/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl" />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-green-900/60 px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              <span className="text-xs font-medium uppercase tracking-[0.15em] text-gold-400">
                Students
              </span>
            </div>
            <h1
              className="animate-fade-up mt-6 font-display text-5xl font-semibold leading-[1.05] text-cream sm:text-6xl"
              style={{ animationDelay: "0.1s" }}
            >
              Student <span className="italic text-gold-400">sign in</span>
            </h1>
            <p
              className="animate-fade-up mt-6 max-w-md text-lg leading-relaxed text-cream/70"
              style={{ animationDelay: "0.2s" }}
            >
              Sign in to see the contributions you&apos;ve made and give again.
            </p>
            <p className="animate-fade-up mt-6 text-sm text-cream/60" style={{ animationDelay: "0.3s" }}>
              A Full Member?{" "}
              <Link href="/login" className="font-semibold text-gold-400 hover:underline">
                Use Member Login
              </Link>
            </p>
          </div>

          <div className="animate-fade-up lg:col-span-6" style={{ animationDelay: "0.15s" }}>
            <div className="rounded-3xl border border-cream/10 bg-cream p-8 shadow-2xl shadow-black/30 sm:p-10">
              <form onSubmit={submit} noValidate className="space-y-4">
                <h2 className="font-display text-2xl font-semibold text-green-950">
                  Student Sign In
                </h2>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-green-900">Email Address</label>
                  <input
                    type="email"
                    autoComplete="email"
                    className={field}
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-green-900">Password</label>
                  <div className="relative">
                    <input
                      type={showPw ? "text" : "password"}
                      autoComplete="current-password"
                      className={`${field} pr-14`}
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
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

                {error && (
                  <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 font-semibold text-green-950 shadow-lg shadow-gold-500/20 transition-all hover:-translate-y-0.5 hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Signing in…" : "Sign In"}
                </button>

                <p className="text-center text-sm text-green-900/70">
                  Not registered yet?{" "}
                  <Link href="/students/register" className="font-semibold text-green-800 hover:text-gold-600">
                    Register as a student
                  </Link>
                </p>
              </form>

              <div className="mt-6 rounded-2xl border border-gold-400/50 bg-gold-400/10 p-5">
                <div className="font-display text-base font-semibold text-green-950">
                  Forgot your password, or never got the email?
                </div>
                <p className="mt-1 text-sm text-green-900/70">
                  We&apos;ll email you a link to set your password.
                </p>
                {link === "sent" ? (
                  <p className="mt-3 text-sm font-medium text-emerald-700">
                    If {linkAddress} is registered, the link is on its way. Check
                    your spam folder too.
                    {devUrl && (
                      <a href={devUrl} className="mt-2 block break-all text-xs text-amber-800 underline">
                        Dev mode: open the link
                      </a>
                    )}
                  </p>
                ) : (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      autoComplete="email"
                      className={`${field} sm:flex-1`}
                      placeholder="Email you registered with"
                      value={linkEmail ?? form.email}
                      onChange={(e) => setLinkEmail(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={sendLink}
                      disabled={link === "sending"}
                      className="rounded-xl bg-green-900 px-5 py-3 text-sm font-semibold text-cream transition-colors hover:bg-green-800 disabled:opacity-60"
                    >
                      {link === "sending" ? "Sending…" : "Email me a link"}
                    </button>
                  </div>
                )}
                {linkError && <p className="mt-2 text-sm text-red-700">{linkError}</p>}
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}

export default function StudentLogin() {
  return (
    <Suspense>
      <StudentLoginContent />
    </Suspense>
  );
}
