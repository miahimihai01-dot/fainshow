import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EmptyCategory } from "@/components/CategorySearch";
import { PosterRow } from "@/components/PosterRow";
import { SectionLayout } from "@/components/SectionLayout";
import { mangas } from "@/lib/content";
import { searchCategory } from "@/lib/search";

export const Route = createFileRoute("/manga/")({
  head: () => ({
    meta: [
      { title: "Manga — FainShow" },
      {
        name: "description",
        content: "Caută și citește doar manga, cu capitole și rating, pe FainShow.",
      },
      { property: "og:title", content: "Manga — FainShow" },
      {
        property: "og:description",
        content: "Caută și citește doar manga, cu capitole și rating, pe FainShow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MangaPage,
});

function MangaPage() {
  const [query, setQuery] = useState("");
  const list = searchCategory(mangas, query, (manga) => [
    manga.title,
    manga.genre,
    manga.description,
    manga.chapters,
  ]);

  return (
    <SectionLayout title="Manga" search={{ value: query, onChange: setQuery }}>
      {list.length === 0 ? (
        <EmptyCategory />
      ) : (
        <ul className="space-y-3 px-4 pt-3">
          {list.map((manga) => (
            <PosterRow
              key={manga.id}
              image={manga.cover}
              alt={`Copertă ${manga.title}`}
              title={manga.title}
              rating={manga.rating}
              meta={manga.genre}
            >
              <p className="mt-1.5 text-xs font-bold">{manga.chapters} capitole</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{manga.description}</p>
              <Link
                to="/manga/$id"
                params={{ id: manga.id }}
                className="mt-auto inline-flex h-9 w-fit items-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground"
              >
                Citește
              </Link>
            </PosterRow>
          ))}
        </ul>
      )}
    </SectionLayout>
  );
}
