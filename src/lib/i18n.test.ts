import { describe, expect, it } from "vitest";

import de from "@/locales/de.json";
import { compile, translate } from "@/lib/i18n";

describe("translate", () => {
  const c = compile({ "Alege o poză.": "Choose a photo.", "{0} episoade": "{0} episodes" });
  it("keeps surrounding spaces", () => expect(translate(c, " Alege o poză. ")).toBe(" Choose a photo. "));
  it("fills in numbers and names", () => expect(translate(c, "12 episoade")).toBe("12 episodes"));
  it("leaves unknown text alone", () => expect(translate(c, "Naruto")).toBe("Naruto"));
  it("German has the Settings button", () => expect((de as Record<string, string>)["Setări"]).toBeTruthy());
});
