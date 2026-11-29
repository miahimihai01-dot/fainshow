import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Megaphone, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { SectionLayout } from "@/components/SectionLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useLang } from "@/hooks/useLang";
import {
  adminRoleQuery,
  canManageNews,
  createNewsPost,
  deleteNewsPost,
  newsKeys,
  newsQuery,
  updateNewsPost,
  validateNews,
  type NewsPost,
} from "@/lib/news";
import { NEWS_COPY, formatNewsDate, type NewsCopy } from "@/lib/news-copy";

export const Route = createFileRoute("/stiri")({
  head: () => ({
    meta: [
      { title: "Știri — FainShow" },
      {
        name: "description",
        content: "Anunțuri și noutăți de la administratorii FainShow pentru comunitate.",
      },
      { property: "og:title", content: "Știri — FainShow" },
      {
        property: "og:description",
        content: "Anunțuri și noutăți de la administratorii FainShow pentru comunitate.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(newsQuery()),
  component: NewsPage,
  errorComponent: NewsError,
  notFoundComponent: NewsNotFound,
});

function NewsPage() {
  const { data: posts } = useSuspenseQuery(newsQuery());
  const { user } = useAuth();
  const role = useQuery({ ...adminRoleQuery(user?.id ?? "signed-out"), enabled: Boolean(user) });
  const isAdmin = Boolean(user) && canManageNews(role.data);
  const lang = useLang();
  const copy = NEWS_COPY[lang];
  const [editing, setEditing] = useState<NewsPost | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  return (
    <SectionLayout title={copy.news}>
      <div className="flex items-start justify-between gap-3 px-4 pt-2">
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{copy.subtitle}</p>
        {isAdmin && (
          <Button
            type="button"
            size="sm"
            className="shrink-0"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus /> {copy.newPost}
          </Button>
        )}
      </div>

      {isAdmin && formOpen && user && (
        <NewsForm
          key={editing?.id ?? "new"}
          userId={user.id}
          post={editing}
          copy={copy}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {posts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-20 text-center text-muted-foreground">
          <Megaphone className="size-10 text-primary" />
          <p>{copy.empty}</p>
        </div>
      ) : (
        <ul className="space-y-4 px-4 pt-5">
          {posts.map((post) => (
            <NewsCard
              key={post.id}
              post={post}
              copy={copy}
              lang={lang}
              isAdmin={isAdmin}
              confirming={confirmDelete === post.id}
              onConfirmDelete={(confirm) => setConfirmDelete(confirm ? post.id : null)}
              onEdit={() => {
                setEditing(post);
                setFormOpen(true);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          ))}
        </ul>
      )}
    </SectionLayout>
  );
}

function NewsForm({
  userId,
  post,
  copy,
  onClose,
}: {
  userId: string;
  post: NewsPost | null;
  copy: NewsCopy;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (validateNews(title, body)) {
      setError(copy.required);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (post) await updateNewsPost(post.id, title, body);
      else await createNewsPost(userId, title, body);
      await qc.invalidateQueries({ queryKey: newsKeys.all });
      onClose();
    } catch {
      setError(copy.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mx-4 mt-4 space-y-3 rounded-2xl border border-primary/50 bg-card p-4"
    >
      <h2 className="font-bold">{post ? copy.editPost : copy.newPost}</h2>
      <label className="block text-sm font-semibold">
        {copy.title}
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={copy.titlePlaceholder}
          maxLength={120}
          className="mt-1"
          autoFocus
        />
      </label>
      <label className="block text-sm font-semibold">
        {copy.body}
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={copy.bodyPlaceholder}
          maxLength={5000}
          rows={5}
          className="mt-1 resize-y"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={busy} className="flex-1">
          {busy ? (post ? copy.saving : copy.publishing) : post ? copy.save : copy.publish}
        </Button>
        <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
          {copy.cancel}
        </Button>
      </div>
    </form>
  );
}

function NewsCard({
  post,
  copy,
  lang,
  isAdmin,
  confirming,
  onConfirmDelete,
  onEdit,
}: {
  post: NewsPost;
  copy: NewsCopy;
  lang: Parameters<typeof formatNewsDate>[1];
  isAdmin: boolean;
  confirming: boolean;
  onConfirmDelete: (confirm: boolean) => void;
  onEdit: () => void;
}) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function remove() {
    setBusy(true);
    setError(false);
    try {
      await deleteNewsPost(post.id);
      await qc.invalidateQueries({ queryKey: newsKeys.all });
      onConfirmDelete(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Megaphone className="size-4" />
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-primary">
          <ShieldCheck className="size-3.5" />
          {copy.admin}
        </span>
        <span aria-hidden="true">·</span>
        <time dateTime={post.createdAt}>{formatNewsDate(post.createdAt, lang)}</time>
      </div>
      <h2 className="mt-3 text-lg font-bold leading-snug">{post.title}</h2>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-card-foreground/90">
        {post.body}
      </p>
      <Link
        to="/$username"
        params={{ username: `@${post.authorUsername}` }}
        className="mt-3 inline-block text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        {post.authorName} · @{post.authorUsername}
      </Link>
      {isAdmin && (
        <div className="mt-4 border-t border-border pt-3">
          {confirming ? (
            <div>
              <p className="text-sm font-semibold">{copy.confirmDelete}</p>
              <div className="mt-2 flex gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={busy}
                  onClick={remove}
                >
                  {busy ? copy.deleting : copy.delete}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => onConfirmDelete(false)}
                >
                  {copy.cancel}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onEdit}>
                <Pencil />
                {copy.edit}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => onConfirmDelete(true)}
              >
                <Trash2 />
                {copy.delete}
              </Button>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {copy.failed}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function NewsError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const copy = NEWS_COPY[useLang()];
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p role="alert">{copy.loadFailed}</p>
      <Button
        type="button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        {copy.retry}
      </Button>
      <Link to="/" className="text-sm text-muted-foreground">
        FainShow
      </Link>
    </div>
  );
}

function NewsNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      {NEWS_COPY[useLang()].empty}
    </div>
  );
}
