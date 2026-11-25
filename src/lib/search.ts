export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

type SearchField = string | number;

/** Filters only the collection passed in, so categories never leak into each other. */
export function searchCategory<T>(
  items: readonly T[],
  query: string,
  fields: (item: T) => SearchField[],
): T[] {
  const q = normalizeSearch(query.trim());
  if (!q) return [...items];
  return items.filter((item) => normalizeSearch(fields(item).join(" ")).includes(q));
}
