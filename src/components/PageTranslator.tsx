import { useEffect } from "react";

import { useLang } from "@/hooks/useLang";
import { loadDict, translate } from "@/lib/i18n";

let hydrated = false;
/** Waits until the first page has fully hydrated, so React never sees changed text. */
function afterHydration(): Promise<void> {
  if (hydrated) return Promise.resolve();
  return new Promise((resolve) => {
    const go = () =>
      setTimeout(() => {
        hydrated = true;
        resolve();
      }, 600);
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  });
}

const ATTRS = ["placeholder", "aria-label", "title", "alt"] as const;

/**
 * Shows every page in the language chosen in Setări. The app is written in Romanian;
 * after it renders, visible text and form hints are swapped for the chosen language,
 * and anything that changes later is translated as it appears. Romanian restores the originals.
 */
export function PageTranslator() {
  const lang = useLang();

  useEffect(() => {
    let cancelled = false;
    let observer: MutationObserver | null = null;
    const texts = new WeakMap<Text, { orig: string; shown: string }>();
    const attrs = new WeakMap<Element, Record<string, { orig: string; shown: string }>>();
    const touched: (Text | Element)[] = [];

    void Promise.all([loadDict(lang), afterHydration()]).then(([dict]) => {
      if (cancelled || !dict) return;
      const doText = (n: Text) => {
        const cur = n.nodeValue ?? "";
        const prev = texts.get(n);
        if (prev && cur === prev.shown) return;
        const shown = translate(dict, cur);
        if (!prev) touched.push(n);
        texts.set(n, { orig: cur, shown });
        if (shown !== cur) n.nodeValue = shown;
      };
      const doEl = (el: Element) => {
        let rec = attrs.get(el);
        for (const a of ATTRS) {
          const cur = el.getAttribute(a);
          if (cur == null || rec?.[a]?.shown === cur) continue;
          const shown = translate(dict, cur);
          if (!rec) {
            rec = {};
            attrs.set(el, rec);
            touched.push(el);
          }
          rec[a] = { orig: cur, shown };
          if (shown !== cur) el.setAttribute(a, shown);
        }
      };
      const walk = (root: Node) => {
        if (root.nodeType === Node.TEXT_NODE) return doText(root as Text);
        if (root.nodeType !== Node.ELEMENT_NODE) return;
        const el = root as Element;
        if (el.closest("script,style,textarea,[data-no-translate]")) return;
        doEl(el);
        const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        for (let n = tw.nextNode(); n; n = tw.nextNode()) {
          if (n.nodeType === Node.TEXT_NODE) doText(n as Text);
          else if (!(n as Element).matches("script,style,textarea")) doEl(n as Element);
        }
      };
      walk(document.body);
      const title = document.title;
      document.title = translate(dict, title);
      observer = new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.type === "characterData") doText(m.target as Text);
          else if (m.type === "attributes") doEl(m.target as Element);
          else m.addedNodes.forEach(walk);
        }
        const t = translate(dict, document.title);
        if (t !== document.title) document.title = t;
      });
      observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
      observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      // Put the Romanian text back before switching to another language.
      for (const n of touched) {
        if (n instanceof Text) {
          const r = texts.get(n);
          if (r && n.nodeValue === r.shown) n.nodeValue = r.orig;
        } else {
          const r = attrs.get(n);
          for (const [a, v] of Object.entries(r ?? {})) if (n.getAttribute(a) === v.shown) n.setAttribute(a, v.orig);
        }
      }
    };
  }, [lang]);

  return null;
}
