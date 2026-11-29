import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { NewsPost } from "@/lib/news";

/** Public, read-only announcements; writes remain protected by RLS in the browser client. */
export const listNews = createServerFn({ method: "GET" }).handler(async (): Promise<NewsPost[]> => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabasePublic = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const { data, error } = await supabasePublic
    .from("news_posts")
    .select("id, author_id, title, body, created_at, updated_at, profiles(username, display_name)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("News could not be loaded");

  return (data ?? []).map((row) => ({
    id: row.id,
    authorId: row.author_id,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    authorUsername: row.profiles?.username ?? "fainshow",
    authorName: row.profiles?.display_name ?? "FainShow",
  }));
});
