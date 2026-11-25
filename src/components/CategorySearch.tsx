import { Search, X } from "lucide-react";

export function CategorySearch({
  category,
  value,
  onChange,
  overlay = false,
}: {
  category: string;
  value: string;
  onChange: (value: string) => void;
  overlay?: boolean;
}) {
  return (
    <div className={overlay ? "px-3 pb-1 pt-1" : "px-4 pt-3"}>
      <label
        className={`flex h-10 items-center gap-2 rounded-full border px-3.5 focus-within:ring-2 focus-within:ring-ring ${
          overlay ? "border-border/60 bg-overlay/60 backdrop-blur-sm" : "border-border bg-secondary"
        }`}
      >
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onChange("");
          }}
          placeholder={`Caută doar în ${category}`}
          aria-label={`Caută în ${category}`}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        {value && (
          <button
            type="button"
            aria-label="Șterge căutarea"
            onClick={() => onChange("")}
            className="shrink-0 text-muted-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </label>
    </div>
  );
}

export function EmptyCategory() {
  return (
    <p role="status" className="px-4 py-12 text-center text-sm text-muted-foreground">
      Nimic aici încă.
    </p>
  );
}
