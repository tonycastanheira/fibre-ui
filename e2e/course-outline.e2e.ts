import { expect, test } from "@playwright/test"

// The outline scrolls its current lesson into view inside the box it scrolls
// in, never the page: a page with outlines on it stays at the top on load.
for (const path of ["components/course-outline.html", "components/course-player.html"]) {
  test(`${path} doesn't scroll the page on load`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 })
    await page.goto(path)
    await expect(page.locator("[aria-current=\"page\"][data-lesson], [data-lesson] [aria-current=\"page\"]").first()).toBeAttached({ timeout: 15_000 })
    // Long enough for every outline's mount to have run.
    await page.waitForTimeout(1_000)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}
