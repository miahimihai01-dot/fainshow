import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { profileHandleFromSegment } from "@/lib/library";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("FainShow menu pages", () => {
  it.each([
    "/cautare",
    "/creeaza",
    "/mesaje",
    "/profil",
    "/animeuri",
    "/desene",
    "/desene-adulti",
    "/muzica",
    "/stiri",
  ])("matches a page for %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
  });
});

describe("FainShow top menu sections", () => {
  it.each([
    ["/filme", "/filme/"],
    ["/manga", "/manga/"],
    ["/filme/umbra-rosie", "/filme/$id"],
    ["/manga/regele-arenei", "/manga/$id"],
  ])("matches %s", (path, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(routeId);
  });
});

describe("Own profile link", () => {
  it("opens the profile page for /@numeutilizator", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = router.matchRoutes("/@ana.filme").at(-1);
    expect(match?.routeId).toBe("/$username");
    expect(match?.params).toMatchObject({ username: "@ana.filme" });
  });

  it("keeps a link without @ a 404 instead of a profile", () => {
    expect(profileHandleFromSegment("ana")).toBeNull();
    expect(profileHandleFromSegment("@")).toBeNull();
    expect(profileHandleFromSegment("@ana")).toBe("ana");
  });
});
