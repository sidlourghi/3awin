import { expect, test } from "@playwright/test";
import { PASSWORD, latestMail, linkFrom, login, logout, register, uniqueEmail, verifyEmail } from "./helpers";

test("registration, email verification, logout and login", async ({ page }) => {
  const email = uniqueEmail();
  await register(page, email);
  await expect(page.getByText("Please verify your email to submit campaigns.")).toBeVisible();
  await verifyEmail(page, email);
  await page.goto("/en/dashboard");
  await expect(page.getByText("Please verify your email")).toHaveCount(0);
  await logout(page);
  await login(page, email);
});

test("registration requires accepting terms; marketing is optional", async ({ page }) => {
  await page.goto("/en/register");
  await page.getByLabel("Email").fill(uniqueEmail());
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  const terms = page.getByLabel(/I accept the Terms/);
  await expect(terms).not.toBeChecked();
  await expect(page.getByLabel(/Send me news/)).not.toBeChecked();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/en\/register/); // blocked by required checkbox
});

test("wrong password shows an error", async ({ page }) => {
  const email = uniqueEmail();
  await register(page, email);
  await logout(page);
  await page.goto("/en/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("Totally-wrong-pass1");
  await page.getByRole("button", { name: "Log in" }).last().click();
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)').first()).toContainText("Invalid credentials");
});

test("password reset", async ({ page }) => {
  const email = uniqueEmail();
  await register(page, email);
  await logout(page);
  await page.goto("/en/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(/If an account exists/)).toBeVisible();
  await expect.poll(() => { try { return latestMail(email).includes("reset-password"); } catch { return false; } }).toBe(true);
  await page.goto(linkFrom(latestMail(email)).replace("/reset-password", "/en/reset-password"));
  await page.getByLabel("New password").fill("Brand-New-Passw0rd!");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText("Password changed. You can log in now.")).toBeVisible();
  await login(page, email, "Brand-New-Passw0rd!");
});

test("private pages redirect anonymous visitors to login", async ({ page }) => {
  await page.goto("/en/dashboard");
  await expect(page).toHaveURL(/\/en\/login/);
});
