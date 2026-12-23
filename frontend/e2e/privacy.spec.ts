import { expect, test } from "@playwright/test";
import { logout, register, uniqueEmail } from "./helpers";

test("cookie banner: equal choices, nothing pre-checked, choice persists and is changeable", async ({ page }) => {
  await page.goto("/en");
  const dialog = page.getByRole("dialog", { name: "Cookies" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Accept All" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Reject Non-Essential" })).toBeVisible();
  await dialog.getByRole("button", { name: "Customize Preferences" }).click();
  await expect(dialog.getByLabel(/Functional/)).not.toBeChecked();
  await expect(dialog.getByLabel(/Analytics/)).not.toBeChecked();
  await expect(dialog.getByLabel(/Necessary/)).toBeChecked();
  await expect(dialog.getByLabel(/Necessary/)).toBeDisabled();
  await dialog.getByLabel(/Analytics/).check();
  await dialog.getByRole("button", { name: "Save Preferences" }).click();
  await expect(dialog).toHaveCount(0);
  const cookie = (await page.context().cookies()).find((c) => c.name === "3awin_consent");
  expect(decodeURIComponent(cookie!.value)).toContain('"analytics":true');
  await page.reload();
  await expect(page.getByRole("dialog", { name: "Cookies" })).toHaveCount(0); // remembered
  await page.goto("/en/privacy-settings");
  await page.getByRole("button", { name: "Change cookie choices" }).click();
  await expect(page.getByRole("dialog", { name: "Cookies" }).getByLabel(/Analytics/)).toBeChecked();
});

test("reject non-essential stores no optional consent", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Reject Non-Essential" }).click();
  const cookie = (await page.context().cookies()).find((c) => c.name === "3awin_consent");
  const v = JSON.parse(decodeURIComponent(cookie!.value));
  expect(v.analytics).toBe(false); expect(v.functional).toBe(false);
});

test("privacy settings: marketing toggle, data request, export, correction", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Reject Non-Essential" }).click();
  const email = uniqueEmail("priv");
  await register(page, email, "Priv User");
  await page.goto("/en/privacy-settings");
  const marketing = page.getByLabel(/Marketing emails/);
  await expect(marketing).toBeEnabled();
  await expect(marketing).not.toBeChecked();
  await marketing.check();
  await expect(page.getByText("Saved.").first()).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(/Marketing emails/)).toBeChecked();
  await page.getByLabel("Full name").fill("Corrected Name");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText("Saved.").first()).toBeVisible();
  await page.getByLabel("Data requests").selectOption("access");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("Request received.")).toBeVisible();
  await expect(page.locator("li", { hasText: "Request a copy of my data" })).toContainText("Open");
  const exp = await page.request.get("/api/v1/me/privacy/export/");
  expect(exp.status()).toBe(200);
  const body = await exp.json();
  expect(body.profile.email).toBe(email); expect(body.profile.full_name).toBe("Corrected Name");
  page.once("dialog", (d) => d.accept());
  await page.getByLabel("Data requests").selectOption("deletion");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator("li", { hasText: "Request account deletion" })).toContainText("Open");
  await logout(page);
});

test("legal pages exist in ar, fr and en with correct direction and draft notice", async ({ page }) => {
  for (const [loc, dir, h1] of [["en", "ltr", "Privacy Policy"], ["fr", "ltr", "Politique de confidentialité"], ["ar", "rtl", "سياسة الخصوصية"]] as const) {
    await page.goto(`/${loc}/legal/privacy`);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    await expect(page.locator("html")).toHaveAttribute("lang", loc);
    await expect(page.getByRole("heading", { level: 1, name: h1 })).toBeVisible();
    await expect(page.getByText(/DRAFT|BROUILLON|مسودة/).first()).toBeVisible();
  }
  for (const slug of ["terms", "cookies", "refunds", "guidelines", "business", "verification", "copyright"]) {
    const r = await page.goto(`/en/legal/${slug}`);
    expect(r!.status()).toBe(200);
  }
  await page.goto("/en/legal/business");
  await expect(page.getByText(/\[LEGAL_ENTITY_NAME\]/)).toBeVisible();
  expect((await page.goto("/en/legal/nope"))!.status()).toBe(404);
});

test("how-it-works explains verification and simulation; contact uses placeholders", async ({ page }) => {
  await page.goto("/en/how-it-works");
  await expect(page.getByText("How campaigns are verified")).toBeVisible();
  await expect(page.getByText("About the payment simulation")).toBeVisible();
  await expect(page.getByText("Simulation — no real money").first()).toBeVisible();
  await page.goto("/en/contact");
  await expect(page.getByText("[OFFICIAL_EMAIL]")).toBeVisible();
});

test("@mobile mobile navigation and RTL layout", async ({ page }) => {
  await page.goto("/ar");
  await page.getByRole("button", { name: "رفض غير الضروري" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const menu = page.getByRole("button", { name: "القائمة" });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "التنقل الرئيسي" }).getByRole("link", { name: "استكشف" }).click();
  await expect(page).toHaveURL(/\/ar\/campaigns/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow).toBe(false);
});

test("keyboard: skip link and form reachable by Tab", async ({ page }) => {
  await page.goto("/en/login");
  await page.getByRole("button", { name: "Reject Non-Essential" }).click();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.getByLabel("Email").focus();
  await page.keyboard.type("a@e2e.test");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
});
