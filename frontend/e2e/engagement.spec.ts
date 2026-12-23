import { expect, test } from "@playwright/test";
import { MOD, activeCampaign, login, logout, register, uniqueEmail } from "./helpers";

test("owner posts an update; backer is notified; public sees it; report reaches moderator", async ({ page }) => {
  const title = "Engage campaign " + Date.now();
  const { id, owner } = await activeCampaign(page, title);
  await logout(page);
  const backer = uniqueEmail("backer");
  await register(page, backer);
  await page.goto(`/en/campaigns/${id}`);
  await page.getByLabel(/Amount/).fill("1200");
  await page.getByRole("button", { name: "Start simulated contribution" }).click();
  await page.getByRole("button", { name: "Confirm (simulated success)" }).click();
  await expect(page.getByText(/recorded as: Succeeded/)).toBeVisible();
  // Backer reports the campaign.
  await page.getByRole("button", { name: "Report Campaign" }).click();
  await page.getByLabel("Details (optional)").fill("Photos look reused.");
  await page.getByRole("button", { name: "Send report" }).click();
  await expect(page.getByText(/A moderator will review your report/)).toBeVisible();
  await logout(page);

  await login(page, owner);
  await page.goto(`/en/dashboard/campaigns/${id}`);
  await page.getByLabel("Update title").fill("Books ordered");
  await page.getByLabel("What changed?").fill("We ordered the first 20 books.");
  await page.getByRole("button", { name: "Post Update" }).click();
  await expect(page.getByText(/Update published/)).toBeVisible();
  await logout(page);

  await page.goto(`/en/campaigns/${id}`);
  await expect(page.getByRole("heading", { name: "Books ordered" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Share" })).toBeVisible();

  await login(page, backer);
  await page.goto("/en/notifications");
  await expect(page.getByText("A campaign you supported posted an update.")).toBeVisible();
  await page.getByRole("button", { name: "Mark all as read" }).click();
  await expect(page.getByRole("button", { name: "Mark all as read" })).toHaveCount(0);
  await logout(page);

  await login(page, MOD.email, MOD.password);
  await page.goto("/en/moderation");
  await expect(page.getByText("Photos look reused.")).toBeVisible();
  await page.getByRole("button", { name: "Mark actioned" }).first().click();
  await expect(page.getByText("Photos look reused.")).toHaveCount(0);
});

test("owner is notified of a moderation decision", async ({ page }) => {
  const { owner } = await activeCampaign(page, "Notif campaign " + Date.now());
  await page.goto("/en/notifications");
  await expect(page.getByText("Your campaign was approved.")).toBeVisible();
  void owner;
});
