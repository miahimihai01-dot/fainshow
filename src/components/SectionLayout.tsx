import type { ReactNode } from "react";

import { CategorySearch } from "@/components/CategorySearch";
import { TopTabs } from "@/components/TopTabs";

/** Shared shell for one content category and its own search. */
export function SectionLayout({
  title,
  search,
  children,
}: {
  title: string;
  search?: { value: string; onChange: (value: string) => void };
  children: ReactNode;
}) {
  return (
    <div className="mx-auto min-h-screen max-w-md pb-nav">
      <header className="sticky top-0 z-40 border-b border-border bg-nav">
        <TopTabs />
      </header>
      <h1 className="px-4 pt-4 font-display text-4xl">{title}</h1>
      {search && (
        <CategorySearch category={title} value={search.value} onChange={search.onChange} />
      )}
      {children}
    </div>
  );
}
