import { MAX_SHORT_SECONDS } from "@/lib/content";

export type PostKind = "reel" | "video" | "photo" | "music";

export const POST_KINDS: { id: PostKind; label: string; accept: string; mime: string }[] = [
  { id: "reel", label: "Reels", accept: "video/*", mime: "video/" },
  { id: "video", label: "Video", accept: "video/*", mime: "video/" },
  { id: "photo", label: "Poză", accept: "image/*", mime: "image/" },
  { id: "music", label: "Muzică", accept: "audio/*", mime: "audio/" },
];

export const MAX_POST_BYTES = 200 * 1024 * 1024;

/** Returns an error message, or null when the file can be posted as that kind. */
export function validatePost(kind: PostKind, file: { type: string; size: number }, durationSec?: number): string | null {
  const def = POST_KINDS.find((k) => k.id === kind)!;
  if (!file.type.startsWith(def.mime)) {
    return kind === "photo" ? "Alege o poză." : kind === "music" ? "Alege un fișier audio." : "Alege un videoclip.";
  }
  if (file.size > MAX_POST_BYTES) return "Fișierul poate avea maxim 200 MB.";
  if (kind === "reel" && durationSec !== undefined && !(durationSec > 0 && Math.round(durationSec) <= MAX_SHORT_SECONDS)) {
    return "Un Reel poate avea maxim 3 minute. Alege „Video” pentru clipuri mai lungi.";
  }
  return null;
}
