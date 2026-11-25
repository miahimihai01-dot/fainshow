import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Flag, Music2 } from "lucide-react";
import { useEffect, useState } from "react";

import { EmptyCategory } from "@/components/CategorySearch";
import { ReportSheet } from "@/components/ReportSheet";
import { SectionLayout } from "@/components/SectionLayout";
import { musicQuery } from "@/lib/library";
import { searchCategory } from "@/lib/search";

export const Route = createFileRoute("/muzica")({
  head: () => ({
    meta: [
      { title: "Muzică — FainShow" },
      { name: "description", content: "Ascultă și caută doar muzica postată pe FainShow." },
      { property: "og:title", content: "Muzică — FainShow" },
      { property: "og:description", content: "Ascultă și caută doar muzica postată pe FainShow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MusicPage,
});

function MusicPage() {
  const [query, setQuery] = useState("");
  const [report, setReport] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const music = useQuery(musicQuery());
  const list = searchCategory(music.data ?? [], query, (s) => [s.title ?? "", s.username, s.description]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2200);
    return () => clearTimeout(t);
  }, [notice]);

  return (
    <SectionLayout title="Muzică" search={{ value: query, onChange: setQuery }}>
      {music.isPending ? null : list.length === 0 ? (
        <EmptyCategory />
      ) : (
        <ul className="space-y-3 px-4 pt-3">
          {list.map((s) => (
            <li key={s.id} className="rounded-xl border border-border bg-card p-3">
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-gradient-brand text-primary-foreground">
                  <Music2 className="size-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{s.title || "Fără titlu"}</p>
                  <Link to="/$username" params={{ username: `@${s.username}` }} className="text-xs text-muted-foreground">
                    @{s.username}
                  </Link>
                </div>
                <button type="button" aria-label="Raportează" onClick={() => setReport(s.id)} className="p-2 text-muted-foreground">
                  <Flag className="size-4" />
                </button>
              </div>
              {s.description && <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>}
              <audio src={s.src} controls preload="none" className="mt-2 w-full" />
            </li>
          ))}
        </ul>
      )}
      {report && <ReportSheet targetType="post" targetId={report} onClose={() => setReport(null)} onNotice={setNotice} />}
      {notice && (
        <div role="status" className="fixed left-1/2 top-16 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          {notice}
        </div>
      )}
    </SectionLayout>
  );
}
