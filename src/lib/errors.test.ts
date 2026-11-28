import { describe, expect, it } from "vitest";
import { describeError, saveErrorMessage } from "./errors";

const FB = "Nu am putut publica. Încearcă din nou.";

describe("saveErrorMessage", () => {
  it("names an expired session instead of blaming the internet", () => {
    expect(saveErrorMessage(describeError({ statusCode: "403", message: "jwt expired" }), FB)).toBe(
      "Sesiunea a expirat. Ieși din cont, intră din nou și încearcă iar.",
    );
  });
  it("names a lost connection", () => {
    expect(saveErrorMessage(describeError(new TypeError("Failed to fetch")), FB)).toBe(
      "Conexiunea s-a întrerupt. Verifică internetul și încearcă din nou.",
    );
  });
  it("names a too-large file", () => {
    expect(
      saveErrorMessage(describeError({ statusCode: "413", message: "Payload too large" }), FB, {
        tooLarge: "Fișierul poate avea maxim 200 MB.",
      }),
    ).toBe("Fișierul poate avea maxim 200 MB.");
  });
  it("falls back to the screen's own message for unknown errors", () => {
    expect(saveErrorMessage("something odd", FB)).toBe(FB);
  });
});
