import { expect, test } from "@playwright/test"

// The calendars' looks in a real browser: what the base styles and the
// theme's colours make of the day buttons.

test("a day from another month before `min` fades like any disabled day; one that can be picked doesn't", async ({ page }) => {
  await page.goto("components/calendar.html")
  const days = page.locator("main button[data-outside-month]")
  await expect(days.first()).toBeAttached()
  const opacities = await days.evaluateAll((buttons) =>
    buttons.map((button) => ({ disabled: (button as HTMLButtonElement).disabled, opacity: getComputedStyle(button).opacity }))
  )
  expect(opacities.some((day) => day.disabled)).toBe(true)
  expect(opacities.filter((day) => day.disabled && day.opacity !== "0.5")).toEqual([])
  expect(opacities.filter((day) => !day.disabled && day.opacity !== "1")).toEqual([])
})

for (const dark of [false, true]) {
  test(`a range's first and last days stand out from the days between, ${dark ? "dark" : "light"}`, async ({ page }) => {
    // Without the colour fade, so the fills are read at their end.
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("components/range-calendar.html")
    await page.evaluate((dark) => localStorage.setItem("fibre-site", JSON.stringify({ theme: "fibre", dark })), dark)
    await page.reload()
    const grid = page.locator("section[aria-labelledby=preview]").getByRole("grid").first()
    const enabled = grid.locator("button:not([disabled]):not([data-outside-month])")
    await enabled.nth(8).click()
    await enabled.nth(12).click()
    const fill = (selector: string) => grid.locator(selector).first().evaluate((button) => getComputedStyle(button).backgroundColor)
    const start = await fill("button[data-range-start]")
    const between = await fill("button[data-in-range]:not([data-range-start]):not([data-range-end])")
    const end = await fill("button[data-range-end]")
    expect(start).toBe(end)
    expect(between).not.toBe(start)
  })
}
