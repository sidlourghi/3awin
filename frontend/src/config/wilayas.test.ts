import { describe, expect, it } from "vitest";
import { wilayas } from "./wilayas";

describe("wilayas", () => {
  it("has exactly 69 entries", () => {
    expect(wilayas).toHaveLength(69);
  });

  it("has unique codes covering 1-69", () => {
    const codes = wilayas.map((w) => w.code).sort((a, b) => a - b);
    expect(new Set(codes).size).toBe(69);
    expect(codes).toEqual(Array.from({ length: 69 }, (_, i) => i + 1));
  });

  it("has non-empty Arabic and French names for every wilaya", () => {
    for (const w of wilayas) {
      expect(w.name_ar.length).toBeGreaterThan(0);
      expect(w.name_fr.length).toBeGreaterThan(0);
    }
  });
});
