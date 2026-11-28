/** Readable one-line summary of a backend or network error (status · code · message). */
export function describeError(err: unknown): string {
  if (err && typeof err === "object") {
    const e = err as { message?: unknown; statusCode?: unknown; status?: unknown; code?: unknown };
    const parts = [e.statusCode ?? e.status, e.code, e.message].filter(
      (x) => x !== undefined && x !== null && x !== "",
    );
    if (parts.length) return parts.map(String).join(" · ").slice(0, 300);
  }
  return String(err).slice(0, 300);
}

/** Turns a raw save/upload failure into the real reason, so the user knows what to do. */
export function saveErrorMessage(
  detail: string,
  fallback: string,
  extra: { tooLarge?: string; invalid?: string } = {},
): string {
  const d = detail.toLowerCase();
  if (/jwt|token|unauthori|not authenticated|401|403|row-level security|42501/.test(d))
    return "Sesiunea a expirat. Ieși din cont, intră din nou și încearcă iar.";
  if (/payload too large|413|maximum allowed size|exceeded/.test(d))
    return extra.tooLarge ?? fallback;
  if (/mime|content type|invalid_mime|415/.test(d))
    return "Formatul acestui fișier nu e acceptat. Încearcă alt fișier.";
  if (/check constraint|23514/.test(d)) return extra.invalid ?? fallback;
  if (/failed to fetch|network|load failed|timeout|aborted/.test(d))
    return "Conexiunea s-a întrerupt. Verifică internetul și încearcă din nou.";
  return fallback;
}
