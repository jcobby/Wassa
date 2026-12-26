import Link from "next/link";
import { adminFetch } from "@/lib/adminAuth";
import { formatDate, money } from "@/lib/format";
import { StatusPill } from "./StatusPill";

type StudentRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  institution: string;
  programme: string;
  levelOfStudy: string;
  nativity: string;
  status: "active" | "suspended";
  emailVerified: boolean;
  registeredAt: string;
  giving: { total: number; count: number; currency: string } | null;
};

type Stats = {
  active: number;
  suspended: number;
  unconfirmed: number;
  totalRaised: number;
  totalGifts: number;
};

const TABS = [
  { key: "", label: "All" },
  { key: "active", label: "Active" },
  { key: "suspended", label: "Suspended" },
  { key: "unconfirmed", label: "Unconfirmed" },
] as const;

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>;
}) {
  const params = await searchParams;
  const search = params.search ?? "";
  const status = params.status ?? "";
  const q = new URLSearchParams();
  if (search) q.set("search", search);
  if (status) q.set("status", status);

  const [rows, stats] = await Promise.all([
    adminFetch<StudentRow[]>(`/students?${q}`).catch(() => [] as StudentRow[]),
    adminFetch<Stats>("/students/stats").catch(() => null),
  ]);

  return (
    <div className="max-w-6xl">
      <h1 className="font-display text-3xl font-semibold">Students</h1>
      <p className="mt-2 text-sm text-slate-600">
        Student supporters — a separate register from members. Students pay no
        registration fee or dues; they can only make contributions.
      </p>

      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Stat label="Active students" value={String(stats.active)} />
          <Stat label="Contributed by students" value={money("GHS", stats.totalRaised)} />
          <Stat label="Student gifts" value={String(stats.totalGifts)} />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-white p-1">
          {TABS.map((t) => {
            const tq = new URLSearchParams();
            if (search) tq.set("search", search);
            if (t.key) tq.set("status", t.key);
            return (
              <Link
                key={t.label}
                href={`/admin/students${tq.toString() ? `?${tq}` : ""}`}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                  status === t.key ? "bg-green-900 text-cream" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.label}
                {t.key === "unconfirmed" && stats?.unconfirmed ? ` (${stats.unconfirmed})` : ""}
              </Link>
            );
          })}
        </div>

        <form className="flex w-full gap-2 sm:w-auto" action="/admin/students">
          <input
            name="search"
            defaultValue={search}
            placeholder="Search name, email or school"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/20 sm:w-72 sm:flex-none"
          />
          {status && <input type="hidden" name="status" value={status} />}
          <button type="submit" className="rounded-lg bg-green-900 px-4 py-2 text-sm font-semibold text-cream hover:bg-green-800">
            Search
          </button>
        </form>
      </div>

      {status === "unconfirmed" && (
        <p className="mt-4 text-sm text-slate-500">
          These people registered but haven&apos;t used their email link yet.
          Unconfirmed registrations are removed automatically after about 8 days.
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        {rows.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-slate-500">No students found.</div>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Student</th>
                <th className="px-5 py-3 font-semibold">Institution</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Registered</th>
                <th className="px-5 py-3 text-right font-semibold">Contributed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <Link href={`/admin/students/${s.id}`} className="font-medium text-slate-900 hover:text-green-800">
                      {s.fullName}
                    </Link>
                    <div className="text-xs text-slate-500">{s.email}</div>
                    {s.nativity && <div className="text-xs text-slate-500">Native of {s.nativity}</div>}
                  </td>
                  <td className="px-5 py-3 text-slate-700">
                    {s.institution}
                    <div className="text-xs text-slate-500">{s.programme} · {s.levelOfStudy}</div>
                  </td>
                  <td className="px-5 py-3">
                    <StatusPill status={s.status} verified={s.emailVerified} />
                  </td>
                  <td className="px-5 py-3 text-slate-600">{formatDate(s.registeredAt)}</td>
                  <td className="px-5 py-3 text-right">
                    {s.giving ? (
                      <>
                        <div className="font-semibold text-slate-900">{money(s.giving.currency, s.giving.total)}</div>
                        <div className="text-xs text-slate-500">{s.giving.count} gift{s.giving.count === 1 ? "" : "s"}</div>
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-2 font-display text-2xl font-semibold text-slate-900">{value}</div>
    </div>
  );
}
