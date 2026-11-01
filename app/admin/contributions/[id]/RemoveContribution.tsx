"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";

// Undo a contribution recorded by hand in error. Gifts made on Paystack have
// no such button — that money was actually collected.
export function RemoveContribution({
  id,
  reference,
}: {
  id: string;
  reference: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    if (
      !window.confirm(
        `Remove contribution ${reference}? It will no longer count in any total or appear on the donor's statement.`
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.delete(`/contributions/${id}`);
      router.push("/admin/contributions");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't remove. Try again.");
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 print:hidden">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Recorded by hand
      </div>
      <p className="mt-2 text-sm text-slate-600">
        An admin entered this gift. If it was recorded by mistake, remove it.
      </p>
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        className="mt-3 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60"
      >
        {busy ? "Removing…" : "Remove this record"}
      </button>
      {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
    </div>
  );
}
