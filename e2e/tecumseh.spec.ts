import { expect, test, type Page } from "@playwright/test";

/** The default district is Tecumseh Public Schools (MI). These run against BASE_URL with live NWS data. */

async function waitForReceipt(page: Page): Promise<void> {
  await expect(page.getByTestId("probability")).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId("receipt")).toBeVisible();
}

test("Tecumseh loads by default with a live probability and a full receipt", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Snow Day Calculator/ })).toBeVisible();
  await expect(page.getByTestId("district-select")).toHaveValue("tecumseh-mi");
  await expect(page.getByTestId("place-profile")).toContainText("Tecumseh Public Schools");
  await waitForReceipt(page);

  const pct = await page.getByTestId("probability").innerText();
  expect(pct).toMatch(/^\d{1,2}%$/);
  const n = Number(pct.replace("%", ""));
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(95);

  // Every factor of the model is listed with its arithmetic.
  const receipt = page.getByTestId("receipt");
  for (const label of [
    "Base rate",
    "Snow in the decision window",
    "Ice accumulation",
    "Wind chill during bus runs",
    "NWS alert covering the window",
    "Timing: how much falls after midnight",
    "Warm ground the day before",
    "Snow falling above freezing",
    "Blowing and drifting",
    "Day of the week",
    "Snow days already used",
  ]) {
    await expect(receipt.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(page.getByTestId("formula")).toContainText("total log-odds =");
  await expect(page.getByTestId("formula")).toContainText("probability = 1 ÷ (1 + e");
  await expect(page.getByTestId("confidence")).toContainText(/Confidence (LOW|MEDIUM|HIGH)/i);

  // Data provenance points at the exact NWS grid for Tecumseh.
  const sources = page.getByTestId("sources");
  await expect(sources).toContainText("Tecumseh, MI");
  await expect(sources).toContainText("Grid DTX 37,16");
  await expect(sources).toContainText("zone MIZ082");
  await expect(sources.getByRole("link", { name: /gridpoints\/DTX\/37,16/ })).toBeVisible();

  await page.getByTestId("window-table").locator("summary").click();
  expect(await page.getByTestId("window-table").locator("tbody tr").count()).toBeGreaterThan(10);
});

test("day tabs switch the receipt and the URL remembers it", async ({ page }) => {
  await page.goto("/");
  await waitForReceipt(page);
  const tabs = page.getByTestId("day-tabs").getByRole("button");
  expect(await tabs.count()).toBe(3);
  const second = await tabs.nth(1).innerText();
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/day=1/);
  await expect(page.locator("section[aria-live]")).toContainText(second.split(" · ")[0]);
});

test("moving an assumption recomputes the receipt and persists in the URL", async ({ page }) => {
  await page.goto("/");
  await waitForReceipt(page);
  const receipt = page.getByTestId("receipt");
  await expect(receipt).toContainText("÷ 4 in threshold");
  await page.locator("#threshold").fill("8");
  await expect(page).toHaveURL(/t=8/);
  await expect(receipt).toContainText("÷ 8 in threshold");
  await page.locator("#used").fill("6");
  await expect(receipt).toContainText("6 or more → −1.0");
  await page.getByRole("button", { name: /Reset to our defaults/ }).click();
  await expect(receipt).toContainText("÷ 4 in threshold");
});

test("a ZIP code outside the presets uses generic assumptions", async ({ page }) => {
  await page.goto("/");
  await waitForReceipt(page);
  await page.getByTestId("zip-input").fill("80401");
  await page.getByRole("button", { name: "Go" }).click();
  await expect(page.getByTestId("place-profile")).toContainText("Golden, CO 80401", { timeout: 30_000 });
  await expect(page.getByTestId("place-profile")).toContainText("Generic Midwest assumptions");
  await waitForReceipt(page);
  await expect(page.getByTestId("sources")).toContainText(", CO ("); // NWS names the grid cell, not the ZIP
  await expect(page.getByTestId("sources")).toContainText("Grid BOU");
});

test("twin days panel shows real past mornings for Tecumseh with their outcome", async ({ page }) => {
  await page.goto("/?day=1");
  await waitForReceipt(page);
  const twins = page.getByTestId("twins");
  await expect(twins).toBeVisible();
  await expect(page.getByTestId("twins-table")).toBeVisible({ timeout: 45_000 });
  const rows = page.getByTestId("twins-table").locator("tbody tr");
  expect(await rows.count()).toBeGreaterThanOrEqual(5);
  await expect(rows.first()).toContainText(/20(1|2)\d/); // a real past year
  await expect(page.getByTestId("twins-summary")).toContainText(/History covers \d+ winters since 2014/);
  // Default scope is the fully checked winters: every row has a real outcome and a rate is shown.
  await expect(page.getByTestId("scope-complete")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("twins-summary")).toContainText(/observed closure rate of \d+%/);
  await expect(page.getByTestId("twins-table")).not.toContainText("no record");
  await page.getByTestId("scope-all").click();
  await expect(page.getByTestId("scope-all")).toHaveAttribute("aria-pressed", "true", { timeout: 30_000 });
  await expect(page.getByTestId("twins-summary")).toContainText(/most similar past mornings on file/);
  await page.getByTestId("twins-method").locator("summary").click();
  await expect(page.getByTestId("twins-method")).toContainText("distance = sqrt(");
  await expect(page.getByTestId("twins-method")).toContainText("USC00208080");
});

test("a ZIP code has no twin-day history and says so", async ({ page }) => {
  await page.goto("/?zip=80401");
  await waitForReceipt(page);
  await expect(page.getByTestId("twins-none")).toContainText("No decision history is loaded for this location");
});
