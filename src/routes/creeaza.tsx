import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Film, Image as ImageIcon, Music2, Clapperboard, Upload } from "lucide-react";
import { useEffect, useState } from "react";

import { AuthPanel } from "@/components/chat/AuthPanel";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { POST_KINDS, validatePost, type PostKind } from "@/lib/posts";

export const Route = createFileRoute("/creeaza")({
  head: () => ({
    meta: [
      { title: "Creează — FainShow" },
      { name: "description", content: "Postează Reels, videoclipuri, poze și muzică pe FainShow." },
      { property: "og:title", content: "Creează — FainShow" },
      { property: "og:description", content: "Postează Reels, videoclipuri, poze și muzică pe FainShow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreatePage,
});

const ICONS: Record<PostKind, typeof Film> = { reel: Clapperboard, video: Film, photo: ImageIcon, music: Music2 };

function readDuration(file: File, kind: PostKind): Promise<number> {
  if (kind === "photo") return Promise.resolve(0);
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement(kind === "music" ? "audio" : "video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(el.duration) ? el.duration : 0);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(-1);
    };
    el.src = url;
  });
}

function describeError(err: unknown): string {
  if (err && typeof err === "object") {
    const e = err as { message?: unknown; statusCode?: unknown; status?: unknown; code?: unknown };
    const parts = [e.statusCode ?? e.status, e.code, e.message].filter((x) => x !== undefined && x !== null && x !== "");
    if (parts.length) return parts.map(String).join(" · ").slice(0, 300);
  }
  return String(err).slice(0, 300);
}

/** Turns the raw failure into the real reason, so the user knows what to do. */
function publishErrorMessage(detail: string): string {
  const d = detail.toLowerCase();
  if (/jwt|token|unauthori|not authenticated|401|403|row-level security|42501/.test(d)) return "Sesiunea a expirat. Ieși din cont, intră din nou și încearcă iar.";
  if (/payload too large|413|maximum allowed size|exceeded/.test(d)) return "Fișierul poate avea maxim 200 MB.";
  if (/mime|content type|invalid_mime|415/.test(d)) return "Formatul acestui fișier nu e acceptat. Încearcă alt fișier.";
  if (/check constraint|23514/.test(d)) return "Un Reel poate avea între 1 secundă și 3 minute. Alege „Video” pentru clipuri mai lungi.";
  if (/failed to fetch|network|load failed|timeout|aborted/.test(d)) return "Conexiunea s-a întrerupt. Verifică internetul și încearcă din nou.";
  return "Nu am putut publica. Încearcă din nou.";
}

function CreatePage() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [kind, setKind] = useState<PostKind>("reel");
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const reset = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    setErrorDetail(null);
  };

  async function onFile(f: File | undefined) {
    if (!f) return;
    reset();
    const d = await readDuration(f, kind);
    if (d < 0) return setError("Nu am putut citi fișierul. Încearcă altul.");
    const msg = validatePost(kind, f, kind === "photo" ? undefined : d);
    if (msg) return setError(msg);
    setDuration(d);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function publish() {
    if (!user || !file) return;
    if (kind === "music" && !title.trim()) return setError("Scrie titlul melodiei.");
    setBusy(true);
    setError(null);
    setErrorDetail(null);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const up = await supabase.storage.from("videos").upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      const ins = await supabase.from("videos").insert({
        user_id: user.id,
        storage_path: path,
        kind,
        title: title.trim().slice(0, 100),
        description: description.trim().slice(0, 300),
        duration_sec: Math.round(duration),
      });
      if (ins.error) throw ins.error;
      await qc.invalidateQueries();
      navigate({ to: kind === "music" ? "/muzica" : "/profil" });
    } catch (err) {
      const detail = describeError(err);
      console.error("Publish failed:", detail);
      setError(publishErrorMessage(detail));
      setErrorDetail(detail);
    } finally {
      setBusy(false);
    }
  }

  const def = POST_KINDS.find((k) => k.id === kind)!;

  return (
    <div className="mx-auto min-h-screen max-w-md pb-nav">
      <PageHeader title="Creează" />
      {loading ? null : !user ? (
        <div className="pt-4">
          <p className="px-6 text-center text-sm text-muted-foreground">Intră în cont ca să postezi.</p>
          <AuthPanel next="/creeaza" />
        </div>
      ) : (
        <div className="px-4 pt-6">
          <h1 className="font-display text-4xl">Postare nouă</h1>
          <div role="tablist" aria-label="Tip postare" className="mt-4 grid grid-cols-4 gap-2">
            {POST_KINDS.map((k) => {
              const Icon = ICONS[k.id];
              const on = k.id === kind;
              return (
                <button
                  key={k.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => {
                    setKind(k.id);
                    reset();
                  }}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
                >
                  <Icon className="size-6" />
                  {k.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {kind === "reel" ? "Video vertical, de la 1 secundă până la 3 minute." : "Fișier de maxim 200 MB."}
          </p>

          <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-2xl bg-gradient-brand p-6 text-center font-bold text-primary-foreground shadow-glow">
            <Upload className="size-8" />
            Alege {def.label.toLowerCase()}
            <input key={kind} type="file" accept={def.accept} className="sr-only" aria-label={`Alege ${def.label}`} onChange={(e) => onFile(e.target.files?.[0])} />
          </label>

          {error && (
            <p role="alert" className="mt-4 rounded-xl border border-primary bg-accent p-3 text-sm font-semibold">
              {error}
              {errorDetail && <span className="mt-1 block text-xs font-normal opacity-80">Detalii: {errorDetail}</span>}
            </p>
          )}

          {preview && file && (
            <div className="mt-6 space-y-3">
              {kind === "photo" ? (
                <img src={preview} alt="Previzualizare" className="w-full rounded-2xl object-cover" />
              ) : kind === "music" ? (
                <audio src={preview} controls className="w-full" />
              ) : (
                <video src={preview} controls playsInline className="aspect-[9/16] w-full rounded-2xl bg-overlay object-cover" />
              )}
              {kind === "music" && (
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titlul melodiei" aria-label="Titlul melodiei" maxLength={100} />
              )}
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={300}
                rows={3}
                placeholder="Descriere"
                aria-label="Descriere"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="button" onClick={publish} disabled={busy} className="w-full">
                {busy ? "Se publică..." : "Publică"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
