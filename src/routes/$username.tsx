import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Flag, Share2, UserCheck, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";

import { PostThumb } from "@/components/PostThumb";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/profile/ProfileSheets";
import { ReportSheet } from "@/components/ReportSheet";
import { ShareSheet } from "@/components/ShareSheet";
import { useAuth } from "@/hooks/useAuth";
import { useLibrary } from "@/hooks/useLibrary";
import { formatCount } from "@/lib/content";
import {
  profileByUsernameQuery,
  profileHandleFromSegment,
  profileUrl,
  statsQuery,
  userVideosQuery,
  type FeedClip,
  type PublicProfileView,
} from "@/lib/library";

/**
 * Public profile page: fainshow.app/@numeutilizator opens that person's profile.
 * Only `@`-prefixed links are profiles; anything else stays a normal 404.
 */
export const Route = createFileRoute("/$username")({
  loader: ({ params }) => {
    const handle = profileHandleFromSegment(params.username);
    if (!handle) throw notFound();
    return { handle };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.handle ?? "";
    return {
      meta: [
        { title: `@${name} — FainShow` },
        {
          name: "description",
          content: `Profilul @${name} pe FainShow: videoclipuri, favorite și aprecieri.`,
        },
        { property: "og:title", content: `@${name} — FainShow` },
        { property: "og:description", content: `Urmărește @${name} pe FainShow.` },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: PublicProfilePage,
});

function PublicProfilePage() {
  const { handle } = Route.useLoaderData();
  const profile = useQuery(profileByUsernameQuery(handle));

  if (profile.isPending) return <div className="min-h-screen" />;

  const me = profile.data;
  if (!me)
    return (
      <div className="mx-auto min-h-screen max-w-md pb-nav">
        <PageHeader title="Profil" />
        <p role="status" className="px-6 py-14 text-center text-sm text-muted-foreground">
          Nimic aici încă.
        </p>
        <div className="px-6 text-center">
          <Link to="/" className="font-bold text-primary">
            Înapoi acasă
          </Link>
        </div>
      </div>
    );

  return <Profile key={me.id} me={me} />;
}

function Profile({ me }: { me: PublicProfileView }) {
  const { user } = useAuth();
  const lib = useLibrary(user?.id);
  const stats = useQuery(statsQuery(me.id));
  const videos = useQuery(userVideosQuery(me.id));
  const [share, setShare] = useState(false);
  const [report, setReport] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2200);
    return () => clearTimeout(t);
  }, [notice]);

  const s = stats.data ?? { followers: 0, following: 0, likes: 0 };
  const items: FeedClip[] = videos.data ?? [];
  const isMine = user?.id === me.id;
  const following = lib.followed.has(me.username);

  return (
    <div className="mx-auto min-h-screen max-w-md pb-nav">
      <PageHeader title={`@${me.username}`} />

      <div className="flex flex-col items-center px-4 pt-6 text-center">
        <Avatar me={me} size="size-24" />
        <h1 className="mt-3 text-lg font-bold">{me.display_name}</h1>
        <p className="text-sm text-muted-foreground">@{me.username}</p>

        <dl className="mt-5 grid w-full grid-cols-3 gap-2">
          {[
            { label: "Urmăriți", value: s.following },
            { label: "Urmăritori", value: s.followers },
            { label: "Like-uri", value: s.likes },
          ].map((x) => (
            <div key={x.label} className="flex flex-col-reverse">
              <dt className="text-xs text-muted-foreground">{x.label}</dt>
              <dd className="font-display text-2xl">{formatCount(x.value)}</dd>
            </div>
          ))}
        </dl>

        {me.bio && <p className="mt-4 text-sm">{me.bio}</p>}

        <div className="mt-5 grid w-full grid-cols-2 gap-2">
          {isMine ? (
            <Link
              to="/profil"
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card text-sm font-bold active:bg-primary/20"
            >
              Editează profilul
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!user) return setNotice("Intră în cont din Profil ca să folosești asta.");
                lib.toggleFollow(me.username);
                setNotice(following ? "Nu mai urmărești" : "Urmărești");
              }}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-bold text-primary-foreground active:bg-primary/80"
            >
              {following ? <UserCheck className="size-4" /> : <UserPlus className="size-4" />}
              {following ? "Urmărești" : "Urmărește"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShare(true)}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card text-sm font-bold active:bg-primary/20"
          >
            <Share2 className="size-4 text-primary" />
            Distribuie
          </button>
        </div>
        {!isMine && (
          <button
            type="button"
            onClick={() => (user ? setReport(true) : setNotice("Intră în cont din Profil ca să raportezi."))}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"
          >
            <Flag className="size-3.5" /> Raportează
          </button>
        )}
      </div>

      <h2 className="mt-6 border-b border-border px-4 py-2.5 text-sm font-bold">Videoclipuri</h2>
      {items.length === 0 ? (
        <p role="status" className="px-6 py-14 text-center text-sm text-muted-foreground">
          Nimic aici încă.
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-0.5 pt-0.5">
          {items.map((c) => (
            <li key={c.id} className="relative">
              <PostThumb c={c} />
            </li>
          ))}
        </ul>
      )}

      {report && <ReportSheet targetType="profile" targetId={me.id} onClose={() => setReport(false)} onNotice={setNotice} />}

      {share && (
        <ShareSheet
          title="Distribuie profilul"
          url={profileUrl(window.location.origin, me.username)}
          text={`Urmărește-l pe @${me.username} pe FainShow`}
          onClose={() => setShare(false)}
          onNotice={setNotice}
        />
      )}

      {notice && (
        <div
          role="status"
          className="fixed left-1/2 top-16 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
