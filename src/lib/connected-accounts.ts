export const SOCIAL_PLATFORMS = ["Facebook", "TikTok", "Instagram", "X", "Google", "YouTube", "Snapchat", "Discord"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

const key = (userId: string) => `fainshow.connected-accounts:${userId}`;

/** Preference flags only: never OAuth credentials or proof of platform authorization. */
export function readConnections(userId: string, storage: Pick<Storage, "getItem">): SocialPlatform[] {
  try {
    const value: unknown = JSON.parse(storage.getItem(key(userId)) ?? "[]");
    if (!Array.isArray(value)) return [];
    return SOCIAL_PLATFORMS.filter((platform) => value.includes(platform));
  } catch {
    return [];
  }
}

export function saveConnection(userId: string, platform: SocialPlatform, connected: boolean, storage: Pick<Storage, "getItem" | "setItem">): SocialPlatform[] {
  const current = readConnections(userId, storage);
  const next = SOCIAL_PLATFORMS.filter((item) => item === platform ? connected : current.includes(item));
  storage.setItem(key(userId), JSON.stringify(next));
  return next;
}