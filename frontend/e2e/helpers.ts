import { expect, type Page } from "@playwright/test";
import fs from "fs";
import path from "path";

export const MOD = { email: "mod@e2e.test", password: "E2e-Mod-Passw0rd!" };
export const PASSWORD = "E2e-Passw0rd-Long!";
const mailDir = path.join(__dirname, ".tmp", "mail");
let n = 0;
export const uniqueEmail = (p = "user") => `${p}${Date.now()}${n++}@e2e.test`;

/** Newest e-mail sent to `to`, returned as text (the file backend writes one file per session). */
export function latestMail(to: string): string {
  const files = fs.readdirSync(mailDir).map((f) => path.join(mailDir, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  for (const f of files) {
    const text = fs.readFileSync(f, "utf-8");
    const parts = text.split(/\r?\n-{10,}\r?\n/);
    for (const part of parts.reverse()) if (part.includes(`To: ${to}`)) return part.replace(/=\r?\n/g, "");
  }
  throw new Error("no mail for " + to);
}
export function linkFrom(mail: string): string {
  const m = mail.match(/http:\/\/localhost:3100\/[^\s]+/);
  if (!m) throw new Error("no link in mail");
  return m[0].replace(/=3D/g, "=");
}

export async function register(page: Page, email: string, name = "Test User") {
  await page.goto("/en/register");
  await page.getByLabel("Full name (optional)").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel(/I accept the Terms/).check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
}
export async function verifyEmail(page: Page, email: string) {
  await expect.poll(() => { try { latestMail(email); return true; } catch { return false; } }).toBe(true);
  await page.goto(linkFrom(latestMail(email)).replace("/verify-email", "/en/verify-email"));
  await expect(page.getByText("Your email is verified.")).toBeVisible();
}
export async function login(page: Page, email: string, password = PASSWORD) {
  await page.goto("/en/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).last().click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
}
export async function logout(page: Page) {
  await page.getByRole("button", { name: "Log out" }).first().click();
  await expect(page.getByRole("link", { name: "Log in" }).first()).toBeVisible();
}
export const pdf = () => ({ name: "evidence.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n" + "x".repeat(200)) });

/** Create a draft with evidence, submit it, and return the campaign id. */
export async function createSubmittedCampaign(page: Page, title: string, category = "Education") {
  await page.goto("/en/dashboard/campaigns/new");
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Short summary").fill("A short summary of the need.");
  await page.getByLabel("Full description").fill("A longer description of the need and how the support will be used.");
  await page.getByLabel("Category").selectOption({ label: category });
  await page.getByLabel("Goal (DZD)").fill("50000");
  await page.getByRole("button", { name: "Create Campaign" }).click();
  await expect(page).toHaveURL(/\/dashboard\/campaigns\/[0-9a-f-]{36}/);
  const id = page.url().match(/campaigns\/([0-9a-f-]{36})/)![1];
  await page.locator('input[type="file"]').setInputFiles(pdf());
  await page.getByRole("button", { name: "Upload Documents" }).click();
  await expect(page.getByText(/Identity document · /)).toBeVisible();
  await page.getByRole("button", { name: "Submit for Review" }).click();
  await expect(page.getByText("Pending review").first()).toBeVisible();
  return id;
}

export async function activeCampaign(page: import("@playwright/test").Page, title: string) {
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

