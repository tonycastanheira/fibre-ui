import { expect, test } from "@playwright/test"

// Chart text in a real browser: it stays 12px on screen whatever the
// drawing's width, which the unit tests' host can't measure.

const pages = ["chart", "area-chart", "scatter-chart", "stacked-bar-chart", "radar-chart", "donut-chart", "calendar-heatmap"]

for (const width of [360, 1280]) {
  for (const name of pages) {
    test(`${name}: axis and label text is 12px or more at ${width}px wide, and stays inside its card`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`components/${name}.html`)
      await expect(page.locator("main figure[data-chart] svg text").first()).toBeAttached()
      const found = await page.locator("main figure[data-chart] svg").evaluateAll((svgs) =>
        svgs.filter((svg) => svg.getBoundingClientRect().width > 0).flatMap((svg) => {
          const figure = svg.closest("figure")!.getBoundingClientRect()
          // A drawing that scrolls sideways in its own region may run past the card.
          const scrolls = svg.parentElement?.getAttribute("role") === "region"
          return [...svg.querySelectorAll("text")].map((text) => {
            const matrix = text.getScreenCTM()!
            const box = text.getBoundingClientRect()
            return {
              text: text.textContent ?? "",
              size: parseFloat(getComputedStyle(text).fontSize) * Math.hypot(matrix.a, matrix.b),
              outside: !scrolls && (box.left < figure.left || box.right > figure.right)
            }
          })
        })
      )
      expect(found.length).toBeGreaterThan(0)
      expect(found.filter((each) => each.size < 11.9)).toEqual([])
      expect(found.filter((each) => each.outside)).toEqual([])
    })
  }
}
