import { Link, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/hooks/useLang";
import { navLabel } from "@/lib/languages";
import { Home, MessageCircle, Plus, Search, User } from "lucide-react";

const items = [
  { to: "/", key: "home", label: "Acasă", icon: Home },
  { to: "/cautare", key: "search", label: "Căutare", icon: Search },
  { to: "/creeaza", key: "create", label: "Creează", icon: Plus },
  { to: "/mesaje", key: "messages", label: "Mesaje", icon: MessageCircle },
  { to: "/profil", key: "profile", label: "Profil", icon: User },
] as const;

/** Acasă stays highlighted on every separate content category. */
const homeSections = ["/filme", "/animeuri", "/desene", "/desene-adulti", "/manga", "/muzica"];

export function BottomNav() {
  const lang = useLang();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onHomeSection = homeSections.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  return (
    <nav
      aria-label="Meniu principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-nav safe-bottom"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {items.map(({ to, key, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: true, includeSearch: false }}
              className={`flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                to === "/" && onHomeSection ? "text-foreground" : "text-muted-foreground"
              }`}
              activeProps={{ className: "text-foreground", "aria-current": "page" }}
            >
              {to === "/creeaza" ? (
                <span className="flex h-8 w-11 items-center justify-center rounded-lg bg-gradient-brand text-primary-foreground shadow-glow">
                  <Icon className="size-5" strokeWidth={3} />
                </span>
              ) : (
                <Icon className="size-6" strokeWidth={2.2} />
              )}
              <span>{navLabel(lang, key)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
