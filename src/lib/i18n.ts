import type { LangCode } from "@/lib/languages";

/** Translations keyed by the Romanian text; `{0}` marks a name or number. */
type Dict = Record<string, string>;
const files = import.meta.glob<{ default: Dict }>("../locales/*.json");
const cache = new Map<string, Compiled>();

type Compiled = { exact: Map<string, string>; patterns: { re: RegExp; to: string }[] };

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function compile(dict: Dict): Compiled {
  const exact = new Map<string, string>();
  const patterns: Compiled["patterns"] = [];
  for (const [from, to] of Object.entries(dict)) {
    if (/\{\d\}/.test(from)) {
      const re = new RegExp("^" + escape(from).replace(/\\\{(\d)\\\}/g, "(?<p$1>.+?)") + "$");
      patterns.push({ re, to });
    } else exact.set(from, to);
  }
  return { exact, patterns };
}

export async function loadDict(lang: LangCode): Promise<Compiled | null> {
  if (lang === "ro") return null;
  const hit = cache.get(lang);
  if (hit) return hit;
  const load = files[`../locales/${lang}.json`];
  if (!load) return null;
  const c = compile((await load()).default);
  cache.set(lang, c);
  return c;
}

/** Translates one piece of Romanian text, keeping surrounding spaces; unknown text is returned unchanged. */
export function translate(c: Compiled, text: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
  const core = m?.[2] ?? text;
  if (!core) return text;
  let out = c.exact.get(core);
  if (out === undefined) {
    for (const p of c.patterns) {
      const r = p.re.exec(core);
      if (r) {
        out = p.to.replace(/\{(\d)\}/g, (_, i: string) => r.groups?.[`p${i}`] ?? "");
        break;
      }
    }
  }
  return out === undefined ? text : `${m?.[1] ?? ""}${out}${m?.[3] ?? ""}`;
}
