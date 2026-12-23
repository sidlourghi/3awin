import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/en", "/en/campaigns", "/en/login", "/en/register", "/en/how-it-works", "/en/faq", "/en/contact", "/en/legal/privacy", "/en/privacy-settings", "/ar", "/ar/campaigns", "/fr/legal/terms"];

for (const path of pages) {
  test(`axe: no serious/critical violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole("button", { name: /Reject Non-Essential|رفض غير الضروري|Refuser/ }).click();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  });
}

test("axe on the cookie banner itself", async ({ page }) => {
  await page.goto("/en");
  const results = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
});
