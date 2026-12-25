import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { site } from "@/lib/site";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = {
  title: "Student Registration — Wassa Professionals Network",
  description:
    "Students can register with WPN to support the Network through voluntary contributions. No registration fee, no dues.",
};

const points = [
  {
    title: "Free to register",
    body: "There is no registration fee and no quarterly dues for students.",
  },
  {
    title: "Contribute when you can",
    body: "Give any amount, whenever you like, toward a cause you choose.",
  },
  {
    title: "Track your giving",
    body: "Every contribution you make while signed in is kept on your student dashboard.",
  },
];

export default function StudentRegisterPage() {
  return (
    <main className="bg-cream">
      <Navbar />

      <section className="relative overflow-hidden bg-green-950 pt-40 pb-20 texture-grain">
        <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-green-700/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="mx-auto max-w-7xl px-6">
          <div className="animate-fade-up text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
            WPN Students
          </div>
          <h1
            className="animate-fade-up mt-4 max-w-2xl font-display text-5xl font-semibold leading-tight text-cream sm:text-6xl"
            style={{ animationDelay: "0.1s" }}
          >
            Students who <span className="italic text-gold-400">give back</span>
          </h1>
          <p
            className="animate-fade-up mt-5 max-w-xl text-lg text-cream/70"
            style={{ animationDelay: "0.2s" }}
          >
            Register as a student supporter to contribute to the work of the
            Network. Student registration is separate from Full Membership
            &mdash; there is nothing to pay to join.
          </p>
          <p
            className="animate-fade-up mt-6 font-display text-xl italic text-gold-400"
            style={{ animationDelay: "0.3s" }}
          >
            &ldquo;{site.mantra}&rdquo;
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <RegisterForm />

          <div className="flex h-full flex-col gap-6">
            <div className="rounded-3xl border border-green-900/10 bg-linear-to-br from-green-800 to-green-950 p-8 texture-grain">
              <h3 className="font-display text-xl font-semibold text-cream">
                What student registration means
              </h3>
              <ul className="mt-5 space-y-4">
                {points.map((p) => (
                  <li key={p.title}>
                    <div className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                      {p.title}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-cream/70">
                      {p.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-green-900/10 bg-white p-8">
              <h3 className="font-display text-xl font-semibold text-green-950">
                Already registered?
              </h3>
              <p className="mt-2 text-sm text-green-900/65">
                Sign in to your student account to see your contributions.
              </p>
              <Link
                href="/students/login"
                className="mt-4 inline-flex rounded-full bg-green-900 px-6 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-green-800"
              >
                Student sign in
              </Link>
              <p className="mt-6 text-sm text-green-900/65">
                Working professional?{" "}
                <Link
                  href="/membership"
                  className="font-semibold text-green-800 underline decoration-gold-500 underline-offset-4"
                >
                  Apply for Full Membership
                </Link>{" "}
                instead.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
