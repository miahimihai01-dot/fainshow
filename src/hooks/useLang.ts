import { useEffect, useState } from "react";

import { LANG_EVENT, applyLang, loadLang, type LangCode } from "@/lib/languages";

/** Chosen app language; read after hydration so the server render stays Romanian. */
export function useLang(): LangCode {
  const [lang, setLang] = useState<LangCode>("ro");
  useEffect(() => {
    const read = () => {
      const l = loadLang();
      setLang(l);
      applyLang(l);
    };
    read();
    window.addEventListener(LANG_EVENT, read);
    return () => window.removeEventListener(LANG_EVENT, read);
  }, []);
  return lang;
}
