import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EmptyCategory } from "@/components/CategorySearch";
import { PosterRow } from "@/components/PosterRow";
import { SectionLayout } from "@/components/SectionLayout";
import { movies } from "@/lib/content";
import { searchCategory } from "@/lib/search";

export const Route = createFileRoute("/filme/")({
  head: () => ({
    meta: [
      { title: "Filme — FainShow" },
      {
        name: "description",
        content: "Caută și vezi doar filme, cu rating și descriere, pe FainShow.",
      },
      { property: "og:title", content: "Filme — FainShow" },
      {
        property: "og:description",
        content: "Caută și vezi doar filme, cu rating și descriere, pe FainShow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MoviesPage,
});

function MoviesPage() {
  const [query, setQuery] = useState("");
  const list = searchCategory(movies, query, (movie) => [
    movie.title,
    movie.genre,
    movie.year,
    movie.description,
  ]);

  return (
    <SectionLayout title="Filme" search={{ value: query, onChange: setQuery }}>
      {list.length === 0 ? (
        <EmptyCategory />
      ) : (
        <ul className="space-y-3 px-4 pt-3">
          {list.map((movie) => (
            <PosterRow
              key={movie.id}
              image={movie.poster}
              alt={`Afiș ${movie.title}`}
              title={movie.title}
              rating={movie.rating}
            >
              <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                {movie.description}
              </p>
              <Link
                to="/filme/$id"
                params={{ id: movie.id }}
                className="mt-auto inline-flex h-9 w-fit items-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground"
              >
                Vezi
              </Link>
            </PosterRow>
          ))}
        </ul>
      )}
    </SectionLayout>
  );
}
