export function StatusPill({ status, verified }: { status: string; verified: boolean }) {
  const [label, cls] = !verified
    ? ["Unconfirmed", "bg-slate-100 text-slate-600"]
    : status === "active"
      ? ["Active", "bg-emerald-100 text-emerald-800"]
      : ["Suspended", "bg-red-100 text-red-700"];
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>
  );
}
