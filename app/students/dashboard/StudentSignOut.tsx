"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export function StudentSignOut() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const out = async () => {
    setLoading(true);
    try {
      await api.post("/students/logout");
    } catch {
      // Go to sign-in regardless.
    }
    router.push("/students/login");
    router.refresh();
  };

  return (
    <button
      onClick={out}
      disabled={loading}
      className="rounded-full border border-green-900/20 px-5 py-2 text-sm font-semibold text-green-900 transition-colors hover:border-green-700 disabled:opacity-60"
    >
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}
