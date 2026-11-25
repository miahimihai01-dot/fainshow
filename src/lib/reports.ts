import { supabase } from "@/integrations/supabase/client";

export type ReportReason = "spam" | "harassment" | "inappropriate" | "copyright" | "other";

export const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: "spam", label: "Spam sau înșelătorie" },
  { id: "harassment", label: "Hărțuire sau bullying" },
  { id: "inappropriate", label: "Conținut nepotrivit" },
  { id: "copyright", label: "Drepturi de autor" },
  { id: "other", label: "Altceva" },
];

export type ReportResult = "sent" | "already";

/** Saves a report once; reporting the same thing again is treated as already sent. */
export async function submitReport(
  reporterId: string,
  targetType: "profile" | "post",
  targetId: string,
  reason: ReportReason,
  details: string,
): Promise<ReportResult> {
  const { error } = await supabase.from("reports").insert({
    reporter_id: reporterId,
    target_type: targetType,
    target_id: targetId,
    reason,
    details: details.trim().slice(0, 500),
  });
  if (!error) return "sent";
  if (error.code === "23505") return "already";
  throw error;
}
