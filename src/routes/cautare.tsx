import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Search } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/cautare")({
  head: () => ({
    meta: [
      { title: "Căutare pe categorii — FainShow" },
      {
        name: "description",
        content: "Alege o categorie și caută doar în conținutul ei pe FainShow.",
      },
      { property: "og:title", content: "Căutare pe categorii — FainShow" },
      {
        property: "og:description",
        content: "Alege o categorie și caută doar în conținutul ei pe FainShow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

const categories = [
  { to: "/", title: "Reels", description: "Doar videoclipuri scurte" },
  { to: "/filme", title: "Filme", description: "Doar filme" },
  { to: "/animeuri", title: "Anime", description: "Doar anime" },
  { to: "/desene", title: "Desene", description: "Doar desene pentru copii" },
  { to: "/desene-adulti", title: "Desene pentru adulți", description: "Doar desene pentru adulți" },
  { to: "/manga", title: "Manga", description: "Doar manga" },
] as const;

function SearchPage() {
  return (
    <div className="mx-auto min-h-screen max-w-md pb-nav">
      <PageHeader title="Căutare" />
      <div className="px-4 pt-4">
        <h1 className="font-display text-3xl">Alege categoria</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fiecare căutare arată rezultate doar din categoria aleasă.
        </p>
      </div>
      <ul className="mt-4 space-y-2 px-4">
        {categories.map((category) => (
          <li key={category.to}>
            <Link
              to={category.to}
              className="flex items-center gap-3 rounded-2xl bg-card p-4 transition-colors active:bg-secondary"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Search className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{category.title}</span>
                <span className="block text-xs text-muted-foreground">{category.description}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
