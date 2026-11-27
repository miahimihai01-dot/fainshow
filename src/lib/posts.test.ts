import { describe, expect, it } from "vitest";

import { LANGUAGES } from "./languages";
import { POST_KINDS, validatePost } from "./posts";
import { REPORT_REASONS } from "./reports";

describe("Posting", () => {
  it("offers Reels, Video, Poze and Muzică", () => {
    expect(POST_KINDS.map((k) => k.id)).toEqual(["reel", "video", "photo", "music"]);
  });
  it("accepts each kind only with its own file type", () => {
    expect(validatePost("photo", { type: "image/jpeg", size: 10 })).toBeNull();
    expect(validatePost("music", { type: "audio/mpeg", size: 10 })).toBeNull();
    expect(validatePost("music", { type: "video/mp4", size: 10 })).not.toBeNull();
    expect(validatePost("photo", { type: "audio/mpeg", size: 10 })).not.toBeNull();
  });
  it("keeps Reels between 1 second and 3 minutes but allows longer Video", () => {
    expect(validatePost("reel", { type: "video/mp4", size: 10 }, 1)).toBeNull();
    expect(validatePost("reel", { type: "video/mp4", size: 10 }, 6)).toBeNull();
    expect(validatePost("reel", { type: "video/mp4", size: 10 }, 180)).toBeNull();
    expect(validatePost("reel", { type: "video/mp4", size: 10 }, 180.4)).toBeNull();
    expect(validatePost("reel", { type: "video/mp4", size: 10 }, 0.4)).not.toBeNull();
    expect(validatePost("reel", { type: "video/mp4", size: 10 }, 0)).not.toBeNull();
    expect(validatePost("reel", { type: "video/mp4", size: 10 }, 181)).not.toBeNull();
    expect(validatePost("video", { type: "video/mp4", size: 10 }, 600)).toBeNull();
  });
});

describe("Settings languages", () => {
  it("offers the 14 requested languages besides Română", () => {
    expect(LANGUAGES.filter((l) => l.code !== "ro").map((l) => l.label)).toEqual([
      "Engleză", "Franceză", "Germană", "Spaniolă", "Italiană", "Portugheză", "Turcă",
      "Ucraineană", "Arabă", "Hindi", "Chineză", "Japoneză", "Coreeană", "Poloneză",
    ]);
  });
});

describe("Reports", () => {
  it("has reasons to choose from", () => {
    expect(REPORT_REASONS.length).toBeGreaterThan(0);
  });
});
