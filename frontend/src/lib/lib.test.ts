import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { formatDzd, progressPct } from "./format";
import legal from "@/content/legal.json";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

const keys = (o: unknown, p = ""): string[] =>
  typeof o === "object" && o ? Object.entries(o).flatMap(([k, v]) => keys(v, p + k + ".")) : [p];

describe("format", () => {
  it("clamps progress and handles missing goal", () => {
    expect(progressPct("500.00", 1000)).toBe(50);
    expect(progressPct("5000.00", 1000)).toBe(100);
    expect(progressPct("0.00", 0)).toBe(0);
  });
  it("formats DZD", () => expect(formatDzd("2500.50", "en")).toContain("DZD"));
});

describe("ApiError", () => {
  it("flattens DRF error shapes", () => {
    expect(new ApiError(400, { amount: ["bad"] }).messages()).toEqual(["amount: bad"]);
    expect(new ApiError(403, { detail: "no" }).messages()).toEqual(["no"]);
    expect(new ApiError(400, ["x"]).messages()).toEqual(["x"]);
  });
});

describe("i18n completeness", () => {
  it("ar/fr/en have identical message keys", () => {
    expect(keys(ar).sort()).toEqual(keys(en).sort());
    expect(keys(fr).sort()).toEqual(keys(en).sort());
  });
  it("every legal doc exists in all three languages with sections", () => {
    for (const d of Object.values(legal as Record<string, Record<string, { sections: unknown[] }>>)) {
      for (const l of ["ar", "fr", "en"]) expect(d[l].sections.length).toBeGreaterThan(0);
    }
  });
  it("simulation label is never translated away in footer", () => expect(ar.footer.sim).toBe("Simulation — no real money"));
});
