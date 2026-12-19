import { expect, test } from "@playwright/test";
import { MOD, createSubmittedCampaign, login, logout, register, uniqueEmail, verifyEmail } from "./helpers";

async function activeCampaign(page: import("@playwright/test").Page, title: string) {
  const owner = uniqueEmail("own");
  await register(page, owner);
  await verifyEmail(page, owner);
  const id = await createSubmittedCampaign(page, title);
  await logout(page);
  await login(page, MOD.email, MOD.password);
  await page.goto(`/en/moderation/${id}`);
  await page.getByLabel(/Verification checks performed/).fill("Evidence reviewed");
  await page.getByLabel(/Reason \/ notes/).fill("ok");
  await page.getByRole("button", { name: "Approve Campaign" }).click();
  await expect(page.getByText("Decision recorded.")).toBeVisible();
  await logout(page);
  await login(page, owner);
  await page.goto(`/en/dashboard/campaigns/${id}`);
  await page.getByRole("button", { name: "Launch Campaign" }).click();
  await expect(page.getByText("Active").first()).toBeVisible();
  return { id, owner };
}

test("sandbox contribution: confirm, receipt, history, totals, labels, owner restriction", async ({ page, browser }) => {
  const title = "Contribution campaign " + Date.now();
  const { id } = await activeCampaign(page, title);
  // Owner cannot contribute to their own campaign: backend refuses.
  await page.goto(`/en/campaigns/${id}`);
  await page.getByLabel(/Amount/).fill("1500");
  await page.getByRole("button", { name: "Start simulated contribution" }).click();
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)').first()).toContainText(/own campaign/i);
  await logout(page);

  const donor = uniqueEmail("donor");
  await register(page, donor);
  await page.goto(`/en/campaigns/${id}`);
  await expect(page.getByText("Simulation — no real money").first()).toBeVisible();
  await page.getByLabel(/Amount/).fill("0.5");
  await page.getByRole("button", { name: "Start simulated contribution" }).click();
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)').first()).toBeVisible(); // invalid amount
  await page.getByLabel(/Amount/).fill("2500.50");
  await page.getByRole("button", { name: "Start simulated contribution" }).click();
  await expect(page.getByText("Contribution pending")).toBeVisible();
  await page.getByRole("button", { name: "Confirm (simulated success)" }).click();
  await expect(page.getByText(/Contribution recorded as: Succeeded/)).toBeVisible();
  await page.getByRole("link", { name: "View receipt" }).click();
  await expect(page.getByRole("heading", { name: "Contribution receipt" })).toBeVisible();
  await expect(page.getByText("Simulation — no real money").first()).toBeVisible();
  await expect(page.getByText(/No funds were collected/)).toBeVisible();
  await expect(page.getByText(/sbx_/)).toBeVisible();
  // Totals come from the server and count once.
  await page.goto(`/en/campaigns/${id}`);
  await expect(page.getByText(/2,500\.5 DZD/).first()).toBeVisible();
  await expect(page.getByText("1 simulated contributions")).toBeVisible();
  // History.
  await page.goto("/en/dashboard/contributions");
  await expect(page.getByRole("link", { name: title })).toBeVisible();
  await expect(page.getByText("Simulation — no real money").first()).toBeVisible();

  // Another user cannot read this receipt.
  const href = await page.getByRole("link", { name: title }).getAttribute("href");
  expect(href).toContain("/contributions/");
  const receiptApi = "/api/v1/contributions/" + href!.split("/").pop() + "/receipt/";
  const ctx = await browser.newContext({ baseURL: "http://localhost:3100" });
  const p2 = await ctx.newPage();
  await register(p2, uniqueEmail("snoop"));
  expect((await p2.request.get(receiptApi)).status()).toBe(404);
});

test("idempotency: repeating the same request never creates a second contribution", async ({ page }) => {
  const { id } = await activeCampaign(page, "Idem campaign " + Date.now());
  await logout(page);
  await register(page, uniqueEmail("idem"));
  const csrf = async () => (await page.context().cookies()).find((c) => c.name === "csrftoken")?.value ?? "";
  const post = (amount: string) => page.request.post(`/api/v1/campaigns/${id}/contributions/`, { data: { amount }, headers: { "Idempotency-Key": "e2e-idem-key-0001", "X-CSRFToken": "" } });
  void csrf;
  await page.goto("/en/dashboard"); // ensures csrf cookie exists
  const token = await csrf();
  const send = (amount: string) => page.request.post(`/api/v1/campaigns/${id}/contributions/`, { data: { amount }, headers: { "Idempotency-Key": "e2e-idem-key-0001", "X-CSRFToken": token } });
  void post;
  const a = await send("1000"); const b = await send("1000"); const c = await send("2000");
  expect(a.status()).toBe(201); expect(b.status()).toBe(200); expect(c.status()).toBe(409);
  expect((await a.json()).public_id).toBe((await b.json()).public_id);
  const hist = await (await page.request.get("/api/v1/me/contributions/")).json();
  expect(hist.count).toBe(1);
  // Double confirmation counts once.
  const cid = (await a.json()).public_id;
  const ok1 = await page.request.post(`/api/v1/contributions/${cid}/confirm/`, { data: { outcome: "success" }, headers: { "X-CSRFToken": token } });
  const ok2 = await page.request.post(`/api/v1/contributions/${cid}/confirm/`, { data: { outcome: "success" }, headers: { "X-CSRFToken": token } });
  expect(ok1.status()).toBe(200); expect(ok2.status()).toBe(200);
  const pub = await (await page.request.get(`/api/v1/campaigns/${id}/`)).json();
  expect(pub.raised_amount).toBe("1000.00"); expect(pub.contribution_count).toBe(1);
});

test("failed and cancelled contributions are not counted", async ({ page }) => {
  const { id } = await activeCampaign(page, "Fail campaign " + Date.now());
  await logout(page);
  await register(page, uniqueEmail("f"));
  await page.goto(`/en/campaigns/${id}`);
  await page.getByLabel(/Amount/).fill("700");
  await page.getByRole("button", { name: "Start simulated contribution" }).click();
  await page.getByRole("button", { name: "Simulate failure" }).click();
  await expect(page.getByText(/recorded as: Failed/)).toBeVisible();
  await page.getByRole("button", { name: "Start simulated contribution" }).click();
  await page.getByLabel(/Amount/).fill("800");
  await page.getByRole("button", { name: "Start simulated contribution" }).click();
  await page.getByRole("button", { name: "Cancel contribution" }).click();
  await expect(page.getByText(/recorded as: Cancelled/)).toBeVisible();
  const pub = await (await page.request.get(`/api/v1/campaigns/${id}/`)).json();
  expect(pub.raised_amount).toBe("0.00"); expect(pub.contribution_count).toBe(0);
});
