import Link from "next/link";
import { notFound } from "next/navigation";
import { adminFetch } from "@/lib/adminAuth";
import { formatDate, formatDateTime, money } from "@/lib/format";
import { giftDesignation, type ContributionView } from "@/lib/transactions";
import { StatusPill } from "../StatusPill";
import { StudentStatusToggle } from "./StudentStatusToggle";

type StudentDetail = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  institution: string;
  programme: string;
  levelOfStudy: string;
  expectedCompletionYear: number | null;
  hometown: string;
  fathersHometown: string;
  mothersHometown: string;
  nativity: string;
  aspirations: string;
  status: "active" | "suspended";
  emailVerified: boolean;
  registeredAt: string;
  lastLoginAt: string | null;
  contributions: ContributionView[];
};

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let s: StudentDetail;
  try {
    s = await adminFetch<StudentDetail>(`/students/${id}`);
  } catch {
    notFound();
  }

  const totals = new Map<string, number>();
  for (const g of s.contributions) totals.set(g.currency, (totals.get(g.currency) ?? 0) + g.amount);

  const rows: [string, string][] = [
    ["Email", s.email],
    ["Phone", s.phone],
    ["Institution", s.institution],
    ["Programme", s.programme],
    ["Level / Year", s.levelOfStudy],
    ["Expected completion", s.expectedCompletionYear ? String(s.expectedCompletionYear) : "—"],
    ["Nativity", s.nativity || "—"],
    ["Hometown", s.hometown || "—"],
    ["Father's hometown", s.fathersHometown || "—"],
    ["Mother's hometown", s.mothersHometown || "—"],
    ["Registered", formatDate(s.registeredAt)],
    ["Last sign-in", formatDateTime(s.lastLoginAt)],
  ];

  return (
    <div className="max-w-4xl">
      <Link href="/admin/students" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        &larr; All students
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">{s.fullName}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
            <StatusPill status={s.status} verified={s.emailVerified} />
            <span>Student supporter · no fees or dues</span>
          </div>
        </div>
        {s.emailVerified && <StudentStatusToggle id={s.id} status={s.status} />}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{k}</dt>
              <dd className="mt-0.5 text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Aspirations</div>
        <p className="mt-2 whitespace-pre-line text-sm text-slate-800">
          {s.aspirations || "— (registered before this was asked)"}
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-lg font-semibold">Contributions</h2>
          <div className="text-sm font-semibold text-slate-900">
            {s.contributions.length
              ? [...totals].map(([c, a]) => money(c, a)).join(" + ")
              : "None yet"}
          </div>
        </div>
        {s.contributions.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            This student hasn&apos;t made a contribution while signed in yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3 font-semibold">Date</th>
                <th className="px-6 py-3 font-semibold">For</th>
                <th className="px-6 py-3 font-semibold">Reference</th>
                <th className="px-6 py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {s.contributions.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 text-slate-600">{formatDate(g.completedAt ?? g.createdAt)}</td>
                  <td className="px-6 py-3 text-slate-700">{giftDesignation(g) || "—"}</td>
                  <td className="px-6 py-3">
                    <Link href={`/admin/contributions/${g.id}`} className="font-mono text-xs text-green-800 hover:underline">
                      {g.reference}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-right font-semibold">{money(g.currency, g.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
