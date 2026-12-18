import { expect, test } from "@playwright/test"

// Moving between component pages should feel like moving within one page: the
// sidebar stays where it was, and the page draws before its docs arrive.

test("the sidebar keeps its place when another component is opened", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 })
  await page.goto("components/button.html")
  const sidebar = page.getByRole("navigation", { name: "Component pages" })
  for (const name of ["toast", "dialog"]) {
    const link = sidebar.locator(`a[href="${name}.html"]`)
    await link.scrollIntoViewIfNeeded()
    const before = await link.evaluate((a) => a.getBoundingClientRect().top)
    await link.click()
    await expect(page).toHaveURL(new RegExp(`/${name}\\.html$`))
    await expect(sidebar.locator("[aria-current=page]")).toHaveAttribute("href", `${name}.html`)
    // Within a pixel or two, as scroll positions can be fractional: it moved thousands before.
    const after = await sidebar.locator(`a[href="${name}.html"]`).evaluate((a) => a.getBoundingClientRect().top)
    expect(Math.abs(after - before)).toBeLessThanOrEqual(2)
  }
})

test("arriving from elsewhere, the sidebar shows the current component", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 })
  await page.goto("components/tooltip.html")
  const current = page.getByRole("navigation", { name: "Component pages" }).locator("[aria-current=page]")
  await expect(current).toHaveAttribute("href", "tooltip.html")
  await expect(current).toBeInViewport()
})

test("a component page draws its demo without waiting for its docs", async ({ page }) => {
  let release!: () => void
  const held = new Promise<void>((resolve) => release = resolve)
  await page.route("**/api/button.json", async (route) => {
    await held
    await route.continue()
  })
  await page.goto("components/button.html")
  await expect(page.locator("#demo")).toBeVisible()
  await expect(page.getByRole("heading", { name: "API reference", exact: true })).toHaveCount(0)
  await expect(page.locator("article")).toHaveAttribute("aria-busy", "true")
  release()
  await expect(page.getByRole("heading", { name: "API reference", exact: true })).toBeVisible()
  await expect(page.locator("article")).toHaveAttribute("aria-busy", "false")
})
