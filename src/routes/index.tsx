import { createFileRoute } from "@tanstack/react-router";

import { VideoFeed } from "@/components/VideoFeed";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Reels — FainShow" },
      {
        name: "description",
        content: "Caută și dă swipe doar prin Reels, videoclipuri scurte verticale pe FainShow.",
      },
      { property: "og:title", content: "Reels — FainShow" },
      {
        property: "og:description",
        content: "Caută și dă swipe doar prin Reels, videoclipuri scurte verticale pe FainShow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <VideoFeed />;
}
