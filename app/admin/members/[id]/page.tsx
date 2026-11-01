import Link from "next/link";
import { notFound } from "next/navigation";
import { adminFetch } from "@/lib/adminAuth";
import { MemberActions } from "./MemberActions";
import { ResendEmail } from "./ResendEmail";
import { DuesManager } from "./DuesManager";
import { Statement } from "./Statement";
import { RecordContribution } from "../../contributions/RecordContribution";
import { PrintHeader } from "@/components/PrintHeader";

type MemberDetail = {
  _id: string;
  applicantId?: string | null;
  fullName: string;
  title: string;
  titleOther?: string;
  gender: string;
  dateOfBirth: string;
  mobileNumbers: string;
  email: string;
  postalAddress: string;
  cityOfResidence: string;
  countryOfResidence: string;
  homeCountry: string;
  hometown: string;
  fathersHometown: string;
  fathersEthnicGroup?: string;
  mothersHometown?: string;
  mothersEthnicGroup?: string;
  occupation: string;
  currentPlaceOfWork: string;
  jobTitle: string;
  educationalBackground: string[];
  workExperience: string;
  areasOfInterest: string[];
  nextOfKin: { fullName: string; relationship: string; contact: string };
  role: "member" | "admin";
  status: "active" | "suspended" | "terminated" | "pending_payment";
  hasPassword?: boolean;
  duesReminderSentAt?: string | null;
  joinedAt: string;
  lastLoginAt?: string;
};

export default async function MemberDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ txns?: string }>;
}) {
  const { id } = await params;
  const { txns } = await searchParams;
  let m: MemberDetail;
  try {
    m = await adminFetch<MemberDetail>(`/members/${id}`);
  } catch {
    notFound();
  }

  return (
    <div className="max-w-4xl">
      {/* Saving the statement as a PDF prints just the member's name and the
          statement — the profile and admin tools below stay off paper. */}
      <PrintHeader title="Payment statement" />
      <Link
        href="/admin/members"
        className="text-sm font-medium text-slate-500 hover:text-slate-900 print:hidden"
      >
        &larr; All members
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4 print:mt-0 print:mb-6">
        <div>
          {m.applicantId && (
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-green-700">
              {m.applicantId}
            </div>
          )}
          <h1 className="mt-1 font-display text-3xl font-semibold">
            {m.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{m.email}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-slate-500 print:hidden">
            Joined {new Date(m.joinedAt).toLocaleDateString()}
            {m.lastLoginAt
              ? ` · Last login ${new Date(m.lastLoginAt).toLocaleDateString()}`
              : " · Never signed in"}
          </p>
        </div>
        <StatusBadge status={m.status} />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 print:hidden">
        <Card title="Personal">
          <Row k="Title" v={m.title === "Other" ? m.titleOther : m.title} />
          <Row k="Gender" v={m.gender} />
          <Row k="Date of Birth" v={m.dateOfBirth} />
          <Row k="Role" v={m.role} />
        </Card>
        <Card title="Contact">
          <Row k="Mobile" v={m.mobileNumbers} />
          <Row k="Postal" v={m.postalAddress} />
          <Row
            k="Residence"
            v={`${m.cityOfResidence}, ${m.countryOfResidence}`}
          />
        </Card>
        <Card title="Origin">
          <Row k="Home Country" v={m.homeCountry} />
          <Row k="Hometown" v={m.hometown} />
          <Row k="Father's Hometown" v={m.fathersHometown} />
          <Row k="Father's Ethnic Group" v={m.fathersEthnicGroup} />
          <Row k="Mother's Hometown" v={m.mothersHometown} />
          <Row k="Mother's Ethnic Group" v={m.mothersEthnicGroup} />
        </Card>
        <Card title="Professional">
          <Row k="Occupation" v={m.occupation} />
          <Row k="Place of Work" v={m.currentPlaceOfWork} />
          <Row k="Job Title" v={m.jobTitle} />
          <Row k="Education" v={m.educationalBackground?.join(", ")} />
          <Row k="Areas of Interest" v={m.areasOfInterest?.join(", ")} />
        </Card>
        <Card title="Next of Kin" className="md:col-span-2">
          <Row k="Name" v={m.nextOfKin.fullName} />
          <Row k="Relationship" v={m.nextOfKin.relationship} />
          <Row k="Contact" v={m.nextOfKin.contact} />
        </Card>
      </div>

      <div className="print:hidden">
        {m.role !== "admin" && m.status === "pending_payment" && (
          <ResendEmail id={id} mode="payment" />
        )}
        {m.role !== "admin" && m.status === "active" && !m.hasPassword && (
          <ResendEmail id={id} mode="set_password" />
        )}
        {m.role !== "admin" &&
          (m.status === "active" ||
            m.status === "suspended" ||
            m.status === "terminated") && (
            <MemberActions id={id} status={m.status} />
          )}

        {m.role !== "admin" && (
          <DuesManager
            id={id}
            memberName={m.fullName}
            canRemind={m.status === "active"}
            lastRemindedAt={m.duesReminderSentAt ?? null}
          />
        )}

        {m.role !== "admin" && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-xl font-semibold">Contributions</h2>
            <p className="mt-1 mb-4 text-sm text-slate-600">
              Record a voluntary gift {m.fullName.split(/\s+/)[0]} made in cash
              or by transfer. It goes on the statement below and counts toward
              contribution totals.
            </p>
            <RecordContribution member={{ id, fullName: m.fullName }} />
          </div>
        )}
      </div>

      <Statement id={id} showAll={txns === "all"} />
    </div>
  );
}

function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-6 ${className}`}
    >
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </div>
      <div className="mt-3 space-y-2.5">{children}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v?: string }) {
  if (!v) return null;
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <span className="w-40 flex-none text-xs uppercase tracking-wider text-slate-500">
        {k}
      </span>
      <span className="text-sm text-slate-800 capitalize">{v}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    active: "bg-emerald-100 text-emerald-800",
    suspended: "bg-amber-100 text-amber-800",
    terminated: "bg-slate-200 text-slate-700",
    pending_payment: "bg-blue-100 text-blue-800",
  };
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
        colors[status] ?? "bg-slate-100 text-slate-700"
      }`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
