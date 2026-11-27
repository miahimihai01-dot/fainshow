import { MAX_SHORT_SECONDS } from "@/lib/content";

export type PostKind = "reel" | "video" | "photo" | "music";

export const POST_KINDS: { id: PostKind; label: string; accept: string; mime: string }[] = [
  { id: "reel", label: "Reels", accept: "video/*", mime: "video/" },
  { id: "video", label: "Video", accept: "video/*", mime: "video/" },
  { id: "photo", label: "Poză", accept: "image/*", mime: "image/" },
  { id: "music", label: "Muzică", accept: "audio/*", mime: "audio/" },
];

export const MAX_POST_BYTES = 200 * 1024 * 1024;

/** A Reel can be anywhere from 1 second up to 3 minutes. */
export const MIN_REEL_SECONDS = 1;
export const MAX_REEL_SECONDS = MAX_SHORT_SECONDS;

/** Returns an error message, or null when the file can be posted as that kind. */
export function validatePost(kind: PostKind, file: { type: string; size: number }, durationSec?: number): string | null {
  const def = POST_KINDS.find((k) => k.id === kind)!;
  if (!file.type.startsWith(def.mime)) {
    return kind === "photo" ? "Alege o poză." : kind === "music" ? "Alege un fișier audio." : "Alege un videoclip.";
  }
  if (file.size > MAX_POST_BYTES) return "Fișierul poate avea maxim 200 MB.";
  if (kind === "reel" && durationSec !== undefined) {
    const secs = Math.round(durationSec);
    if (!(secs >= MIN_REEL_SECONDS && secs <= MAX_REEL_SECONDS)) {
      return "Un Reel poate avea între 1 secundă și 3 minute. Alege „Video” pentru clipuri mai lungi.";
    }
  }
  return null;
}
