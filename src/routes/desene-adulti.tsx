import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EmptyCategory } from "@/components/CategorySearch";
import { PosterRow } from "@/components/PosterRow";
import { SectionLayout } from "@/components/SectionLayout";
import { audienceLabel, cartoons } from "@/lib/content";
import { searchCategory } from "@/lib/search";

export const Route = createFileRoute("/desene-adulti")({
  head: () => ({
    meta: [
      { title: "Desene pentru adulți — FainShow" },
      {
        name: "description",
        content: "Caută și vezi doar desene animate pentru adulți pe FainShow.",
      },
      { property: "og:title", content: "Desene pentru adulți — FainShow" },
      {
        property: "og:description",
        content: "Caută și vezi doar desene animate pentru adulți pe FainShow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdultCartoonsPage,
});

function AdultCartoonsPage() {
  const [query, setQuery] = useState("");
  const adultsOnly = cartoons.filter((cartoon) => cartoon.audience === "adulti");
  const list = searchCategory(adultsOnly, query, (cartoon) => [cartoon.title, cartoon.description]);

  return (
    <SectionLayout title="Desene pentru adulți" search={{ value: query, onChange: setQuery }}>
      {list.length === 0 ? (
        <EmptyCategory />
      ) : (
        <ul className="space-y-3 px-4 pt-3">
          {list.map((cartoon) => (
            <PosterRow
              key={cartoon.id}
              image={cartoon.poster}
              alt={`Afiș ${cartoon.title}`}
              title={cartoon.title}
              rating={cartoon.rating}
              meta={`${cartoon.episodes} episoade`}
            >
              <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                {cartoon.description}
              </p>
              <span className="mt-auto w-fit rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                {audienceLabel[cartoon.audience]}
              </span>
            </PosterRow>
          ))}
        </ul>
      )}
    </SectionLayout>
  );
}
