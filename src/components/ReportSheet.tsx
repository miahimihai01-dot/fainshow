import { useState } from "react";

import { Sheet } from "@/components/profile/Sheet";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { REPORT_REASONS, submitReport, type ReportReason } from "@/lib/reports";

/** Report a profile or a post; the same thing can be reported only once per account. */
export function ReportSheet({
  targetType,
  targetId,
  onClose,
  onNotice,
}: {
  targetType: "profile" | "post";
  targetId: string;
  onClose: () => void;
  onNotice: (m: string) => void;
}) {
  const { user } = useAuth();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    if (!user) return setError("Intră în cont din Profil ca să raportezi.");
    if (!reason) return setError("Alege un motiv.");
    setBusy(true);
    setError(null);
    try {
      const r = await submitReport(user.id, targetType, targetId, reason, details);
      onNotice(r === "already" ? "Ai raportat deja asta" : "Raport trimis. Mulțumim!");
      onClose();
    } catch {
      setError("Nu am putut trimite raportul. Încearcă din nou.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title={targetType === "profile" ? "Raportează profilul" : "Raportează postarea"} onClose={onClose}>
      <ul className="space-y-2">
        {REPORT_REASONS.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => setReason(r.id)}
              aria-pressed={reason === r.id}
              className={`w-full rounded-lg border px-3 py-3 text-left text-sm font-semibold ${reason === r.id ? "border-primary bg-primary/10" : "border-border"}`}
            >
              {r.label}
            </button>
          </li>
        ))}
      </ul>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="Detalii (opțional)"
        aria-label="Detalii"
        className="mt-3 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      <Button type="button" onClick={send} disabled={busy} className="mt-3 w-full">
        {busy ? "Se trimite..." : "Trimite raportul"}
      </Button>
    </Sheet>
  );
}
