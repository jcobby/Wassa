import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getStudent, studentFetch } from "@/lib/studentAuth";
import { formatDate, money } from "@/lib/format";
import { giftDesignation, type ContributionView } from "@/lib/transactions";
import { StudentSignOut } from "./StudentSignOut";

export default async function StudentDashboard() {
  const me = await getStudent();
  if (!me) redirect("/students/login?next=/students/dashboard");

  const gifts = await studentFetch<ContributionView[]>(
    "/students/me/contributions"
  ).catch(() => null);

  // Totals per currency, in case giving currency is ever changed in Settings.
  const totals = new Map<string, number>();
  for (const g of gifts ?? []) {
    totals.set(g.currency, (totals.get(g.currency) ?? 0) + g.amount);
  }
  const totalText = [...totals].map(([c, a]) => money(c, a)).join(" + ");

  return (
    <main className="bg-cream">
      <Navbar />
      <section className="relative overflow-hidden bg-green-950 pt-40 pb-20 texture-grain">
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-green-700/30 blur-3xl" />
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
            Student Dashboard
          </div>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-tight text-cream sm:text-6xl">
            Welcome,{" "}
            <span className="italic text-gold-400">
              {me.fullName.trim().split(/\s+/)[0]}
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-cream/70">
            Thank you for supporting the Network. Here is everything you&apos;ve
            contributed.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-3xl border border-green-900/10 bg-white p-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              Your student account
            </div>
            <div className="mt-3 space-y-1.5 text-sm text-green-900/80">
              <div><span className="text-green-900/55">Name:</span> {me.fullName}</div>
              <div><span className="text-green-900/55">Email:</span> {me.email}</div>
              <div><span className="text-green-900/55">Institution:</span> {me.institution}</div>
              <div><span className="text-green-900/55">Programme:</span> {me.programme} · {me.levelOfStudy}</div>
              {me.expectedCompletionYear && (
                <div><span className="text-green-900/55">Completing:</span> {me.expectedCompletionYear}</div>
              )}
              {me.nativity && (
                <div><span className="text-green-900/55">Nativity:</span> {me.nativity}</div>
              )}
              <div><span className="text-green-900/55">Registered:</span> {formatDate(me.registeredAt)}</div>
            </div>
            <div className="mt-5">
              <StudentSignOut />
            </div>
          </div>

          <div className="rounded-3xl border-2 border-gold-400/40 bg-white p-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              Contributions
            </div>
            <h2 className="mt-1 font-display text-xl font-semibold text-green-950">
              {gifts && gifts.length ? totalText : "No contributions yet"}
            </h2>
            <p className="mt-1 text-sm text-green-900/65">
              Student accounts have no registration fee and no dues. Give any
              amount, whenever you choose.
            </p>
            <Link
              href="/contribute"
              className="mt-4 inline-flex rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-green-950 transition-all hover:-translate-y-0.5 hover:bg-gold-400"
            >
              Make a contribution &rarr;
            </Link>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-green-900/10 bg-white p-7">
          <div className="text-xs font-semibold uppercase tracking-wider text-gold-600">
            Contribution history
          </div>
          {gifts === null ? (
            <p className="mt-4 text-sm text-red-700">
              We couldn&apos;t load your contributions just now. Please refresh.
            </p>
          ) : gifts.length === 0 ? (
            <p className="mt-4 text-sm text-green-900/65">
              Contributions you make while signed in will appear here.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto rounded-2xl border border-green-900/10">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-green-900/10 bg-cream/60 text-xs uppercase tracking-wider text-green-900/55">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">For</th>
                    <th className="px-4 py-3 font-semibold">Reference</th>
                    <th className="px-4 py-3 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-900/10">
                  {gifts.map((g) => (
                    <tr key={g.id}>
                      <td className="px-4 py-3 text-green-900/80">{formatDate(g.completedAt ?? g.createdAt)}</td>
                      <td className="px-4 py-3 text-green-900/80">{giftDesignation(g) || "—"}</td>
                      <td className="px-4 py-3 font-mono text-xs text-green-900/60">{g.reference}</td>
                      <td className="px-4 py-3 text-right font-semibold text-green-950">{money(g.currency, g.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
