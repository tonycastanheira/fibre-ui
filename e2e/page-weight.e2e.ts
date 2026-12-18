import { expect, test } from "@playwright/test"

// Each page is its own HTML file, so moving to another component loads its
// scripts again. Left to itself the bundler split them into about 250 files,
// which took a second or more on a real connection even from the cache.
// `site/vite.config.ts` groups Effect and Fibre's source into one file each.
test("a component page loads a few dozen scripts, not hundreds", async ({ page }) => {
  for (const name of ["button", "data-table", "rich-text-editor"]) {
    await page.goto(`components/${name}.html`)
    await expect(page.locator("#demo").first()).toBeVisible()
    await page.waitForLoadState("networkidle")
    const scripts = await page.evaluate(() =>
      performance.getEntriesByType("resource").filter((entry) => /\.m?js(\?|$)/.test(entry.name)).length
    )
    expect(scripts, name).toBeLessThan(60)
  }
})
