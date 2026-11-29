import { describe, expect, it } from "vitest";

import { LANGUAGES } from "@/lib/languages";
import { NEWS_COPY, type NewsCopy } from "@/lib/news-copy";
import { canManageNews, validateNews } from "@/lib/news";

describe("news permissions", () => {
  it("allows only administrators to manage announcements", () => {
    expect(canManageNews("admin")).toBe(true);
    expect(canManageNews("moderator")).toBe(false);
    expect(canManageNews("user")).toBe(false);
    expect(canManageNews(null)).toBe(false);
  });
});

describe("news validation", () => {
  it("requires both a title and an announcement", () => {
    expect(validateNews("", "Text")).toBe("required");
    expect(validateNews("Title", " ")).toBe("required");
    expect(validateNews("Title", "Text")).toBeNull();
  });

  it("enforces the 120-character title and 5000-character body limits", () => {
    expect(validateNews("a".repeat(121), "Text")).toBe("titleTooLong");
    expect(validateNews("Title", "a".repeat(5001))).toBe("bodyTooLong");
    expect(validateNews("a".repeat(120), "a".repeat(5000))).toBeNull();
  });
});

describe("news translations", () => {
  it("provides every news interface string in all 15 app languages", () => {
    const requiredKeys = Object.keys(NEWS_COPY.ro) as (keyof NewsCopy)[];
    for (const { code } of LANGUAGES) {
      const copy = NEWS_COPY[code];
      for (const key of requiredKeys) expect(copy[key], `${code}.${key}`).toBeTruthy();
    }
  });
});
