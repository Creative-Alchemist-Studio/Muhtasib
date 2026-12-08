import { describe, expect, it } from "vitest";
import { artUrl } from "./artUrl";

describe("artUrl", () => {
  it("serves the PNG from the public root in dev and tests", () => {
    expect(artUrl("assets/booth/desk-surface.png")).toBe("booth/desk-surface.png");
  });

  it("asks for the WebP twin in a build", () => {
    expect(artUrl("assets/booth/desk-surface.png", true)).toBe("booth/desk-surface.webp");
  });
});
