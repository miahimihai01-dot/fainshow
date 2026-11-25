import { describe, expect, it } from "vitest";

import { cartoons, movies } from "./content";
import { searchCategory } from "./search";

describe("Category-only search", () => {
  it("returns matching movies without bringing in another category", () => {
    const result = searchCategory(movies, "lupi", (movie) => [movie.title, movie.genre]);
    expect(result.map((movie) => movie.id)).toEqual(["noaptea-lupilor"]);
  });

  it("matches Romanian text without requiring diacritics", () => {
    const result = searchCategory(movies, "dincolo de ceata", (movie) => [movie.title]);
    expect(result.map((movie) => movie.id)).toEqual(["dincolo-de-ceata"]);
  });

  it("keeps adult cartoons out of the children's category search", () => {
    const children = cartoons.filter((cartoon) => cartoon.audience === "copii");
    const result = searchCategory(children, "", (cartoon) => [cartoon.title, cartoon.description]);
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((cartoon) => cartoon.audience === "copii")).toBe(true);
  });
});
