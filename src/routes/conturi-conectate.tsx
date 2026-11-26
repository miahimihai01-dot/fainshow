import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { siFacebook, siTiktok, siInstagram, siX, siGoogle, siYoutube, siSnapchat, siDiscord } from "simple-icons";

import { AuthPanel } from "@/components/chat/AuthPanel";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useLang } from "@/hooks/useLang";
import { SOCIAL_PLATFORMS, readConnections, saveConnection, type SocialPlatform } from "@/lib/connected-accounts";
import type { LangCode } from "@/lib/languages";

export const Route = createFileRoute("/conturi-conectate")({
  head: () => ({ meta: [
    { title: "Conturi Conectate — FainShow" },
    { name: "description", content: "Preferințele tale pentru conturile sociale în FainShow." },
    { property: "og:title", content: "Conturi Conectate — FainShow" },
    { property: "og:description", content: "Preferințele tale pentru conturile sociale în FainShow." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ConnectedAccountsPage,
});

const icons = { Facebook: siFacebook, TikTok: siTiktok, Instagram: siInstagram, X: siX, Google: siGoogle, YouTube: siYoutube, Snapchat: siSnapchat, Discord: siDiscord };
type Copy = [string, string, string, string, string, string];
const copy: Record<LangCode, Copy> = {
  ro: ["Conturi Conectate", "Conectează", "Deconectează", "Conectat", "Alegeri salvate în acest browser. Fără autorizare pe platformele externe.", "Nu am putut salva alegerea. Încearcă din nou."],
  en: ["Connected Accounts", "Connect", "Disconnect", "Connected", "Choices saved in this browser. No external platform authorization.", "Could not save your choice. Try again."],
  fr: ["Comptes connectés", "Connecter", "Déconnecter", "Connecté", "Choix enregistrés dans ce navigateur. Aucune autorisation sur les plateformes externes.", "Impossible d’enregistrer. Réessayez."],
  de: ["Verbundene Konten", "Verbinden", "Trennen", "Verbunden", "Auswahl in diesem Browser gespeichert. Keine Autorisierung externer Plattformen.", "Speichern fehlgeschlagen. Bitte erneut versuchen."],
  es: ["Cuentas conectadas", "Conectar", "Desconectar", "Conectado", "Opciones guardadas en este navegador. Sin autorización en plataformas externas.", "No se pudo guardar. Inténtalo de nuevo."],
  it: ["Account collegati", "Collega", "Scollega", "Collegato", "Scelte salvate in questo browser. Nessuna autorizzazione sulle piattaforme esterne.", "Impossibile salvare. Riprova."],
  pt: ["Contas conectadas", "Conectar", "Desconectar", "Conectado", "Escolhas salvas neste navegador. Sem autorização em plataformas externas.", "Não foi possível salvar. Tente novamente."],
  tr: ["Bağlı hesaplar", "Bağlan", "Bağlantıyı kes", "Bağlandı", "Seçimler bu tarayıcıda kaydedilir. Harici platform yetkilendirmesi yoktur.", "Kaydedilemedi. Tekrar deneyin."],
  uk: ["Підключені облікові записи", "Підключити", "Відключити", "Підключено", "Вибір збережено в цьому браузері. Без авторизації на зовнішніх платформах.", "Не вдалося зберегти. Спробуйте ще раз."],
  ar: ["الحسابات المتصلة", "اتصال", "قطع الاتصال", "متصل", "تُحفظ الاختيارات في هذا المتصفح. دون تفويض على المنصات الخارجية.", "تعذّر الحفظ. حاول مجددًا."],
  hi: ["जुड़े हुए खाते", "जोड़ें", "डिस्कनेक्ट करें", "जुड़ा हुआ", "विकल्प इस ब्राउज़र में सहेजे गए हैं। बाहरी प्लेटफ़ॉर्म की अनुमति नहीं दी जाती।", "सहेज नहीं सके। फिर कोशिश करें।"],
  zh: ["已连接账户", "连接", "断开连接", "已连接", "选择保存在此浏览器中。不会授权外部平台。", "无法保存，请重试。"],
  ja: ["接続済みアカウント", "接続", "接続解除", "接続済み", "選択はこのブラウザーに保存されます。外部プラットフォームへの認証は行いません。", "保存できませんでした。再試行してください。"],
  ko: ["연결된 계정", "연결", "연결 해제", "연결됨", "선택 사항은 이 브라우저에 저장됩니다. 외부 플랫폼 인증은 하지 않습니다.", "저장하지 못했습니다. 다시 시도하세요."],
  pl: ["Połączone konta", "Połącz", "Rozłącz", "Połączono", "Wybory zapisane w tej przeglądarce. Bez autoryzacji na platformach zewnętrznych.", "Nie udało się zapisać. Spróbuj ponownie."],
};

function ConnectedAccountsPage() {
  const { user, loading } = useAuth();
  const lang = useLang();
  const labels = copy[lang];
  return (
    <div className="mx-auto min-h-screen max-w-md pb-nav">
      <PageHeader title={labels[0]} />
      <div className="px-4 py-4">
        <Button asChild variant="ghost" size="icon" className="mb-3" aria-label="Profil">
          <Link to="/profil"><ArrowLeft className="size-5" /></Link>
        </Button>
        <h1 className="text-xl font-bold" data-no-translate>{labels[0]}</h1>
        {loading ? <div role="status" className="py-12 text-center text-muted-foreground">…</div> : user ? (
          <Connections key={user.id} uid={user.id} labels={labels} />
        ) : <AuthPanel next="/conturi-conectate" />}
      </div>
    </div>
  );
}

function Connections({ uid, labels }: { uid: string; labels: Copy }) {
  const [connected, setConnected] = useState<SocialPlatform[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const read = () => { setConnected(readConnections(uid, window.localStorage)); setReady(true); };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [uid]);

  function toggle(platform: SocialPlatform) {
    try {
      setConnected(saveConnection(uid, platform, !connected.includes(platform), window.localStorage));
      setError(false);
    } catch { setError(true); }
  }

  return (
    <section className="mt-3" data-no-translate>
      <p className="mb-5 text-xs leading-relaxed text-muted-foreground">{labels[4]}</p>
      <ul className="divide-y divide-border">
        {SOCIAL_PLATFORMS.map((platform) => {
          const on = connected.includes(platform);
          return (
            <li key={platform} className="flex min-h-20 items-center gap-3 py-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                <svg viewBox="0 0 24 24" className="size-6 fill-current text-foreground" role="img" aria-label={platform}><path d={icons[platform].path} /></svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{platform}</p>
                <p className="flex h-5 items-center gap-1 text-xs text-success" role="status">
                  {on && <><CircleCheck className="size-3.5 shrink-0" />{labels[3]}</>}
                </p>
              </div>
              <Button variant={on ? "outline" : "default"} size="sm" disabled={!ready} onClick={() => toggle(platform)} aria-label={`${on ? labels[2] : labels[1]} ${platform}`} className="h-auto min-h-9 w-32 shrink-0 whitespace-normal py-2 text-center">
                {on ? labels[2] : labels[1]}
              </Button>
            </li>
          );
        })}
      </ul>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{labels[5]}</p>}
    </section>
  );
}