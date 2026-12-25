"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";

export function StudentStatusToggle({
  id,
  status,
}: {
  id: string;
  status: "active" | "suspended";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const suspending = status === "active";

  const toggle = async () => {
    if (
      suspending &&
      !confirm("Suspend this student? They won't be able to sign in until reactivated.")
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.patch(`/students/${id}/status`, {
        status: suspending ? "suspended" : "active",
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't update the student.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="text-right">
      <button
        onClick={toggle}
        disabled={busy}
        className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 ${
          suspending
            ? "border border-red-200 text-red-700 hover:bg-red-50"
            : "bg-green-900 text-cream hover:bg-green-800"
        }`}
      >
        {busy ? "Saving…" : suspending ? "Suspend student" : "Reactivate student"}
      </button>
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
