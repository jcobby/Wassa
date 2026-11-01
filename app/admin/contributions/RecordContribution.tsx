"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";

type RecordResult = {
  id: string;
  reference: string;
  receiptSent: boolean;
  receiptError?: string;
};

type Options = { currency: string; causes: string[] };

const METHODS = ["Cash", "Mobile money", "Bank transfer", "Cheque", "Other"];

// A "Record contribution" button for a gift received outside Paystack. With a
// member, the gift goes on their record under their own name and email;
// without one, the admin names the donor. Saving refreshes the page so the
// gift shows straight away in the ledger or statement around it.
export function RecordContribution({
  member,
}: {
  member?: { id: string; fullName: string };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const saved = (out: RecordResult) => {
    setOpen(false);
    setNotice(
      `Recorded contribution ${out.reference}.${
        out.receiptSent
          ? " Receipt emailed."
          : out.receiptError
            ? ` The receipt couldn't be emailed (${out.receiptError}).`
            : ""
      }`
    );
    router.refresh();
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setNotice(null);
          setOpen(true);
        }}
        className="rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
      >
        Record contribution
      </button>
      {notice && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {open && (
        <RecordContributionModal
          member={member}
          onClose={() => setOpen(false)}
          onSaved={saved}
        />
      )}
    </div>
  );
}

function RecordContributionModal({
  member,
  onClose,
  onSaved,
}: {
  member?: { id: string; fullName: string };
  onClose: () => void;
  onSaved: (result: RecordResult) => void;
}) {
  // Ghana time is UTC, so today's UTC date is WPN's today.
  const today = new Date().toISOString().slice(0, 10);
  const [options, setOptions] = useState<Options | null>(null);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [paidAt, setPaidAt] = useState(today);
  const [cause, setCause] = useState("");
  const [purpose, setPurpose] = useState("");
  const [method, setMethod] = useState("Cash");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [sendReceipt, setSendReceipt] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<Options>("/contributions/options")
      .then((o) => {
        if (!active) return;
        setOptions(o);
        setCause(o.causes[0] ?? "");
      })
      .catch(() => active && setOptions({ currency: "GHS", causes: [] }));
    return () => {
      active = false;
    };
  }, []);

  const isOther = cause.trim().toLowerCase() === "other";

  const save = async () => {
    const value = Number(amount);
    if (!member) {
      if (donorName.trim().length < 2) return setError("Enter the donor's name.");
      if (!/^\S+@\S+\.\S+$/.test(donorEmail.trim())) {
        return setError("Enter the donor's email address — it's where the receipt goes.");
      }
    }
    if (!Number.isFinite(value) || value <= 0) {
      return setError("Enter the amount received.");
    }
    if (isOther && purpose.trim().length < 3) {
      return setError("Say what the gift is for.");
    }
    setSaving(true);
    setError(null);
    try {
      const out = await api.post<RecordResult>("/contributions", {
        ...(member
          ? { memberId: member.id }
          : { donorName, donorEmail, donorPhone }),
        amount: value,
        cause,
        message: isOther ? purpose : "",
        anonymous,
        method,
        reference,
        notes,
        paidAt,
        sendReceipt,
      });
      onSaved(out);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save. Try again.");
      setSaving(false);
    }
  };

  const field =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/20";
  const label = "mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="font-display text-xl font-semibold">Record a contribution</h3>
        <p className="mt-1 text-sm text-slate-600">
          {member
            ? `A gift from ${member.fullName}, received in cash or by transfer.`
            : "A gift received in cash or by transfer, from a member or anyone else."}
        </p>

        <div className="mt-5 space-y-4">
          {!member && (
            <>
              <div>
                <label className={label}>Donor name</label>
                <input
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className={field}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={label}>Email</label>
                  <input
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className={field}
                  />
                </div>
                <div>
                  <label className={label}>Phone</label>
                  <input
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    placeholder="Optional"
                    className={field}
                  />
                </div>
              </div>
            </>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Amount ({options?.currency ?? "GHS"})</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <label className={label}>Date received</label>
              <input
                type="date"
                max={today}
                value={paidAt}
                onChange={(e) => setPaidAt(e.target.value)}
                className={field}
              />
            </div>
          </div>
          {options && options.causes.length > 0 && (
            <div>
              <label className={label}>Directed to</label>
              <select
                value={cause}
                onChange={(e) => setCause(e.target.value)}
                className={field}
              >
                {options.causes.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          )}
          {isOther && (
            <div>
              <label className={label}>What it&apos;s for</label>
              <input
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className={field}
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className={field}
              >
                {METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Receipt no.</label>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Optional"
                className={field}
              />
            </div>
          </div>
          <div>
            <label className={label}>Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional — e.g. collected at the AGM"
              className={`${field} resize-none`}
            />
          </div>
          <label className="flex items-start gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-green-800"
            />
            The donor asked not to be named publicly
          </label>
          <label className="flex items-start gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={sendReceipt}
              onChange={(e) => setSendReceipt(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-green-800"
            />
            Email the donor a receipt
          </label>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || !options}
            className="rounded-lg bg-green-900 px-5 py-2 text-sm font-semibold text-cream hover:bg-green-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Record contribution"}
          </button>
        </div>
      </div>
    </div>
  );
}
