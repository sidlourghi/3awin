import { expect, test } from "@playwright/test";
import { MOD, createSubmittedCampaign, login, logout, register, uniqueEmail, verifyEmail, pdf } from "./helpers";

test("campaign creation, evidence upload and submission; edit lock after submit", async ({ page }) => {
  const email = uniqueEmail();
  await register(page, email);
  // Unverified owners cannot submit.
  await page.goto("/en/dashboard/campaigns/new");
  await page.getByLabel("Title").fill("Books for a village school");
  await page.getByLabel("Short summary").fill("Textbooks for 40 pupils.");
  await page.getByLabel("Full description").fill("We need textbooks for the new school year.");
  await page.getByLabel("Category").selectOption({ label: "Education" });
  await page.getByLabel("Goal (DZD)").fill("80000");
  await page.getByRole("button", { name: "Create Campaign" }).click();
  await expect(page).toHaveURL(/\/dashboard\/campaigns\/[0-9a-f-]{36}/);
  await page.getByRole("button", { name: "Submit for Review" }).click();
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)').first()).toContainText(/evidence|email/i);
  await verifyEmail(page, email);
  await page.goBack();
  await page.reload();
  // Bad file types are refused.
  await page.locator('input[type="file"]').setInputFiles({ name: "x.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") });
  await page.getByRole("button", { name: "Upload Documents" }).click();
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)').first()).toContainText(/Allowed file types/);
  await page.locator('input[type="file"]').setInputFiles(pdf());
  await page.getByRole("button", { name: "Upload Documents" }).click();
  await expect(page.getByText(/Identity document · /)).toBeVisible();
  await page.getByRole("button", { name: "Submit for Review" }).click();
  await expect(page.getByText("Pending review").first()).toBeVisible();
  await expect(page.getByText("This campaign is locked while it is under review or live.")).toBeVisible();
  // Not public while pending.
  await page.goto("/en/campaigns");
  await expect(page.getByText("Books for a village school")).toHaveCount(0);
});

test("a user cannot open another user's campaign or evidence", async ({ page, browser }) => {
  const a = uniqueEmail("a");
  await register(page, a);
  await verifyEmail(page, a);
  const id = await createSubmittedCampaign(page, "Owner A private campaign");
  const docHref = await page.getByRole("link", { name: "Download" }).first().getAttribute("href");
  expect(docHref).toBeTruthy();
  await logout(page);
  const b = uniqueEmail("b");
  const ctx = await browser.newContext({ baseURL: "http://localhost:3100" });
  const p2 = await ctx.newPage();
  await register(p2, b);
  await p2.goto(`/en/dashboard/campaigns/${id}`);
  await expect(p2.locator('[role="alert"]:not(#__next-route-announcer__)').first()).toBeVisible();
  const res = await p2.request.get(docHref!);
  expect(res.status()).toBe(404);
  const anon = await (await browser.newContext({ baseURL: "http://localhost:3100" })).request.get(docHref!);
  expect([401, 403]).toContain(anon.status());
  void MOD; void login;
});
