import { expect, test } from "@playwright/test"

// Billing with real focus and layout, which the unit tests' host doesn't run.

test("after an upgrade drops the banner, focus goes to the plan's Upgrade button", async ({ page }) => {
  await page.goto("components/billing.html")
  const preview = page.locator("section", { has: page.locator("h2#preview") })
  const upgrades = preview.getByRole("button", { name: "Upgrade" })

  await expect(upgrades).toHaveCount(2)
  await upgrades.first().click()
  await expect(upgrades).toHaveCount(1)
  await expect(upgrades).toBeFocused()
})

test("on a phone the invoices fit without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("components/billing.html")
  const preview = page.locator("section", { has: page.locator("h2#preview") })
  const box = preview.locator("table").locator("xpath=..")

  await expect(preview.getByRole("link", { name: "Download invoice of 9 Dec 2026" })).toBeVisible()
  expect(await box.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
})

test("on a phone every invoices table fits, the Portuguese one with \"Pagamento recusado\" too", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("components/billing.html")
  const tables = page.locator("main table").filter({ has: page.locator("[data-invoice]") })
  await expect(page.getByText("Pagamento recusado").first()).toBeVisible()
  const overflows = await tables.evaluateAll((all) => all.map((table) => table.parentElement!.scrollWidth - table.parentElement!.clientWidth))
  expect(overflows.length).toBeGreaterThanOrEqual(3)
  expect(overflows.filter((overflow) => overflow > 0)).toEqual([])
})
