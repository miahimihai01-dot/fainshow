import { Link } from "@tanstack/react-router";

import { useLang } from "@/hooks/useLang";
import { NEWS_COPY } from "@/lib/news-copy";

const tabs = [
  { to: "/", label: "Reels" },
  { to: "/stiri", label: "Știri" },
  { to: "/filme", label: "Filme" },
  { to: "/animeuri", label: "Anime" },
  { to: "/desene", label: "Desene" },
  { to: "/desene-adulti", label: "Desene adulți" },
  { to: "/manga", label: "Manga" },
  { to: "/muzica", label: "Muzică" },
] as const;

/** Separate top-menu categories; each page searches only its own content. */
export function TopTabs({ overlay = false }: { overlay?: boolean }) {
  const lang = useLang();
  return (
    <nav aria-label="Secțiuni">
      <ul className="flex items-center gap-1 overflow-x-auto px-2">
        {tabs.map(({ to, label }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              className={`relative block whitespace-nowrap px-2 py-2 text-[15px] font-bold transition-colors ${
                overlay ? "text-foreground/70 text-shadow-soft" : "text-muted-foreground"
              }`}
              activeProps={{
                className:
                  "!text-foreground after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary",
                "aria-current": "page",
              }}
            >
              {to === "/stiri" ? NEWS_COPY[lang].news : label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
