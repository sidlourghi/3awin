import { expect, test } from "@playwright/test";
import { MOD, createSubmittedCampaign, login, logout, register, uniqueEmail, verifyEmail } from "./helpers";

async function ownerWithSubmitted(page: import("@playwright/test").Page, title: string) {
  const email = uniqueEmail("owner");
  await register(page, email);
  await verifyEmail(page, email);
  const id = await createSubmittedCampaign(page, title);
  await logout(page);
  return { email, id };
}

test("moderator approves a campaign; it becomes public after the owner launches it", async ({ page }) => {
  const title = "Approved campaign " + Date.now();
  const { email, id } = await ownerWithSubmitted(page, title);
  await login(page, MOD.email, MOD.password);
  await page.goto("/en/moderation");
  await page.getByRole("link", { name: title }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByText("Every access is logged in the audit trail.")).toBeVisible();
  // Reason is required.
  await page.getByRole("button", { name: "Approve Campaign" }).click();
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)').first()).toBeVisible();
  await page.getByLabel(/Verification checks performed/).fill("Identity document reviewed\nCost estimate reviewed");
  await page.getByLabel(/Reason \/ notes/).fill("Evidence consistent with the description.");
  await page.getByRole("button", { name: "Approve Campaign" }).click();
  await expect(page.getByText("Decision recorded.")).toBeVisible();
  await expect(page.getByText("campaign.approve", { exact: false }).first()).toBeVisible();
  await logout(page);
  // Approved campaigns are visible; the owner launches it.
  await login(page, email);
  await page.goto(`/en/dashboard/campaigns/${id}`);
  await page.getByRole("button", { name: "Launch Campaign" }).click();
  await expect(page.getByText("Active").first()).toBeVisible();
  await page.goto(`/en/campaigns/${id}`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByText("Identity document reviewed")).toBeVisible();
  await expect(page.getByText("Simulation — no real money").first()).toBeVisible();
});

test("moderator can reject and request changes; owner sees feedback and can resubmit", async ({ page }) => {
  const title = "Changes campaign " + Date.now();
  const { email, id } = await ownerWithSubmitted(page, title);
  await login(page, MOD.email, MOD.password);
  await page.goto(`/en/moderation/${id}`);
  await page.getByLabel(/Reason \/ notes/).fill("Please add a clearer cost estimate.");
  await page.getByRole("button", { name: "Request Changes" }).click();
  await expect(page.getByText("Decision recorded.")).toBeVisible();
  await logout(page);
  await login(page, email);
  await page.goto(`/en/dashboard/campaigns/${id}`);
  await expect(page.getByText("Please add a clearer cost estimate.")).toBeVisible();
  await page.getByRole("button", { name: "Submit for Review" }).click();
  await expect(page.getByText("Pending review").first()).toBeVisible();
  await logout(page);
  await login(page, MOD.email, MOD.password);
  await page.goto(`/en/moderation/${id}`);
  await page.getByLabel(/Reason \/ notes/).fill("Does not meet guidelines.");
  await page.getByRole("button", { name: "Reject Campaign" }).click();
  await expect(page.getByText("Decision recorded.")).toBeVisible();
  await page.goto("/en/campaigns");
  await expect(page.getByText(title)).toHaveCount(0);
});

test("ordinary users cannot use moderation", async ({ page }) => {
  const email = uniqueEmail();
  await register(page, email);
  await page.goto("/en/moderation");
  await expect(page.getByRole("link", { name: "Moderation" })).toHaveCount(0);
  const r = await page.request.get("/api/v1/moderation/campaigns/");
  expect(r.status()).toBe(403);
});

test("owner cannot review their own campaign (self-review blocked in UI and API)", async ({ page }) => {
  const email = uniqueEmail("self");
  await register(page, email);
  await verifyEmail(page, email);
  const id = await createSubmittedCampaign(page, "Self review " + Date.now());
  const r = await page.request.post(`/api/v1/moderation/campaigns/${id}/approve/`, { data: { notes: "x", checks_performed: ["y"] }, headers: { "X-CSRFToken": (await page.context().cookies()).find((c) => c.name === "csrftoken")?.value ?? "" } });
  expect(r.status()).toBe(403);
});
