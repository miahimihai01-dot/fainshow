export type LangCode =
  | "ro" | "en" | "fr" | "de" | "es" | "it" | "pt" | "tr" | "uk" | "ar" | "hi" | "zh" | "ja" | "ko" | "pl";

/** Romanian (default) plus the 14 languages offered in Setări. */
export const LANGUAGES: { code: LangCode; label: string; native: string }[] = [
  { code: "ro", label: "Română", native: "Română" },
  { code: "en", label: "Engleză", native: "English" },
  { code: "fr", label: "Franceză", native: "Français" },
  { code: "de", label: "Germană", native: "Deutsch" },
  { code: "es", label: "Spaniolă", native: "Español" },
  { code: "it", label: "Italiană", native: "Italiano" },
  { code: "pt", label: "Portugheză", native: "Português" },
  { code: "tr", label: "Turcă", native: "Türkçe" },
  { code: "uk", label: "Ucraineană", native: "Українська" },
  { code: "ar", label: "Arabă", native: "العربية" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "zh", label: "Chineză", native: "中文" },
  { code: "ja", label: "Japoneză", native: "日本語" },
  { code: "ko", label: "Coreeană", native: "한국어" },
  { code: "pl", label: "Poloneză", native: "Polski" },
];

type NavKey = "home" | "search" | "create" | "messages" | "profile";

const NAV: Record<LangCode, Record<NavKey, string>> = {
  ro: { home: "Acasă", search: "Căutare", create: "Creează", messages: "Mesaje", profile: "Profil" },
  en: { home: "Home", search: "Search", create: "Create", messages: "Messages", profile: "Profile" },
  fr: { home: "Accueil", search: "Recherche", create: "Créer", messages: "Messages", profile: "Profil" },
  de: { home: "Start", search: "Suche", create: "Erstellen", messages: "Nachrichten", profile: "Profil" },
  es: { home: "Inicio", search: "Buscar", create: "Crear", messages: "Mensajes", profile: "Perfil" },
  it: { home: "Home", search: "Cerca", create: "Crea", messages: "Messaggi", profile: "Profilo" },
  pt: { home: "Início", search: "Pesquisar", create: "Criar", messages: "Mensagens", profile: "Perfil" },
  tr: { home: "Ana Sayfa", search: "Ara", create: "Oluştur", messages: "Mesajlar", profile: "Profil" },
  uk: { home: "Головна", search: "Пошук", create: "Створити", messages: "Повідомлення", profile: "Профіль" },
  ar: { home: "الرئيسية", search: "بحث", create: "إنشاء", messages: "الرسائل", profile: "الملف" },
  hi: { home: "होम", search: "खोज", create: "बनाएँ", messages: "संदेश", profile: "प्रोफ़ाइल" },
  zh: { home: "首页", search: "搜索", create: "创作", messages: "消息", profile: "我" },
  ja: { home: "ホーム", search: "検索", create: "作成", messages: "メッセージ", profile: "プロフィール" },
  ko: { home: "홈", search: "검색", create: "만들기", messages: "메시지", profile: "프로필" },
  pl: { home: "Start", search: "Szukaj", create: "Utwórz", messages: "Wiadomości", profile: "Profil" },
};

export function navLabel(lang: LangCode, key: NavKey): string {
  return NAV[lang][key];
}

export function isLangCode(v: unknown): v is LangCode {
  return LANGUAGES.some((l) => l.code === v);
}

const KEY = "fainshow.lang";
export const LANG_EVENT = "fainshow-lang";

export function loadLang(): LangCode {
  if (typeof window === "undefined") return "ro";
  const v = localStorage.getItem(KEY);
  return isLangCode(v) ? v : "ro";
}

export function saveLang(code: LangCode) {
  localStorage.setItem(KEY, code);
  applyLang(code);
  window.dispatchEvent(new Event(LANG_EVENT));
}

export function applyLang(code: LangCode) {
  document.documentElement.lang = code;
  document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
}
