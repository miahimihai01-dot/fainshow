import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { listNews } from "@/lib/news.functions";

export type NewsPost = {
  id: string;
  authorId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  authorUsername: string;
  authorName: string;
};

export const newsKeys = {
  all: ["news"] as const,
  admin: (userId: string) => ["news", "admin", userId] as const,
};

export const newsQuery = () =>
  queryOptions({
    queryKey: newsKeys.all,
    staleTime: 30_000,
    queryFn: () => listNews(),
  });

export const adminRoleQuery = (userId: string) =>
  queryOptions({
    queryKey: newsKeys.admin(userId),
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return data?.role ?? null;
    },
  });

/** UI mirror of the database policy: only the admin role opens the composer. */
export function canManageNews(role: string | null | undefined): boolean {
  return role === "admin";
}

export type NewsValidation = "required" | "titleTooLong" | "bodyTooLong" | null;

export function validateNews(title: string, body: string): NewsValidation {
  if (!title.trim() || !body.trim()) return "required";
  if (title.trim().length > 120) return "titleTooLong";
  if (body.trim().length > 5000) return "bodyTooLong";
  return null;
}

export async function createNewsPost(authorId: string, title: string, body: string): Promise<void> {
  const { error } = await supabase.from("news_posts").insert({
    author_id: authorId,
    title: title.trim(),
    body: body.trim(),
  });
  if (error) throw error;
}

export async function updateNewsPost(id: string, title: string, body: string): Promise<void> {
  const { error } = await supabase
    .from("news_posts")
    .update({ title: title.trim(), body: body.trim(), updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteNewsPost(id: string): Promise<void> {
  const { error } = await supabase.from("news_posts").delete().eq("id", id);
  if (error) throw error;
}
