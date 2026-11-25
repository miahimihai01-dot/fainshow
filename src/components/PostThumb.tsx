import { Link } from "@tanstack/react-router";
import { Music2 } from "lucide-react";

import type { FeedClip } from "@/lib/library";

/** One tile in a profile grid: videos open their page, photos show, songs go to Muzică. */
export function PostThumb({ c }: { c: FeedClip }) {
  if (c.kind === "photo")
    return <img src={c.src} alt={c.description || "Poză"} loading="lazy" decoding="async" className="aspect-[9/16] w-full object-cover" />;
  if (c.kind === "music")
    return (
      <Link to="/muzica" aria-label={c.title || "Muzică"} className="flex aspect-[9/16] w-full flex-col items-center justify-center gap-2 bg-gradient-brand p-2 text-center text-primary-foreground">
        <Music2 className="size-8" />
        <span className="line-clamp-2 text-xs font-bold">{c.title || "Muzică"}</span>
      </Link>
    );
  return (
    <Link to="/video/$id" params={{ id: c.id }} aria-label={c.description || "Videoclip"}>
      {c.poster ? (
        <img src={c.poster} alt="" loading="lazy" decoding="async" className="aspect-[9/16] w-full object-cover" />
      ) : (
        <video src={c.src} preload="metadata" muted className="aspect-[9/16] w-full object-cover" />
      )}
    </Link>
  );
}
