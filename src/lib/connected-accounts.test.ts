import { beforeEach, describe, expect, it } from "vitest";
import { SOCIAL_PLATFORMS, readConnections, saveConnection } from "./connected-accounts";

describe("connected account preferences", () => {
  beforeEach(() => localStorage.clear());
  it("offers exactly the eight requested platforms", () => {
    expect([...SOCIAL_PLATFORMS]).toEqual(["Facebook", "TikTok", "Instagram", "X", "Google", "YouTube", "Snapchat", "Discord"]);
  });
  it("persists each platform after connecting", () => {
    for (const platform of SOCIAL_PLATFORMS) saveConnection("a", platform, true, localStorage);
    expect(readConnections("a", localStorage)).toEqual([...SOCIAL_PLATFORMS]);
  });
  it("disconnects only the selected platform", () => {
    saveConnection("a", "Facebook", true, localStorage);
    saveConnection("a", "TikTok", true, localStorage);
    saveConnection("a", "Facebook", false, localStorage);
    expect(readConnections("a", localStorage)).toEqual(["TikTok"]);
  });
  it("keeps different FainShow accounts separate", () => {
    saveConnection("a", "Google", true, localStorage);
    expect(readConnections("b", localStorage)).toEqual([]);
    expect(readConnections("a", localStorage)).toEqual(["Google"]);
  });
  it("recovers safely from malformed stored data", () => {
    localStorage.setItem("fainshow.connected-accounts:a", "broken");
    expect(readConnections("a", localStorage)).toEqual([]);
  });
});