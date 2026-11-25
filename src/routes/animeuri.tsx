import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EmptyCategory } from "@/components/CategorySearch";
import { PosterRow } from "@/components/PosterRow";
import { SectionLayout } from "@/components/SectionLayout";
import { animes } from "@/lib/content";
import { searchCategory } from "@/lib/search";

export const Route = createFileRoute("/animeuri")({
  head: () => ({
    meta: [
      { title: "Anime — FainShow" },
      {
        name: "description",
        content: "Caută și vezi doar anime, cu episoade și rating, pe FainShow.",
      },
      { property: "og:title", content: "Anime — FainShow" },
      {
        property: "og:description",
        content: "Caută și vezi doar anime, cu episoade și rating, pe FainShow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnimePage,
});

function AnimePage() {
  const [query, setQuery] = useState("");
  const list = searchCategory(animes, query, (anime) => [anime.title, anime.genre, anime.episodes]);

  return (
    <SectionLayout title="Anime" search={{ value: query, onChange: setQuery }}>
      {list.length === 0 ? (
        <EmptyCategory />
      ) : (
        <ul className="space-y-3 px-4 pt-3">
          {list.map((anime) => (
            <PosterRow
              key={anime.id}
              image={anime.poster}
              alt={`Afiș ${anime.title}`}
              title={anime.title}
              rating={anime.rating}
            >
              <p className="mt-1.5 text-xs text-muted-foreground">{anime.genre}</p>
              <span className="mt-auto w-fit rounded-md bg-accent px-2.5 py-1 text-xs font-bold">
                {anime.episodes} episoade
              </span>
            </PosterRow>
          ))}
        </ul>
      )}
    </SectionLayout>
  );
}
