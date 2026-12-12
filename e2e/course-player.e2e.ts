import { expect, type Page, test } from "@playwright/test"

// The course player's three layouts in a real browser, at 1280, 800 and
// 360px: a column, the lesson and the tutor; drawers from the top bar; and
// the same on a phone, with nothing wider than the screen. The page's first
// example follows the screen's width.
const open = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 900 })
  await page.goto("components/course-player.html")
  const example = page.locator("div.mt-8", { has: page.locator("#example-a-video-lesson") })
  const player = example.locator("[data-course-player=\"player-video\"]")
  await expect(player).toBeVisible({ timeout: 15_000 })
  return player
}

test("1280px: the outline column, the lesson, and the tutor beside it", async ({ page }) => {
  const player = await open(page, 1280)
  await expect(player).toHaveAttribute("data-layout", "wide")
  const column = player.locator("[data-outline-column]")
  await expect(column).toBeVisible()
  expect((await column.boundingBox())?.width).toBeCloseTo(280, 0)
  await expect(player.getByRole("navigation", { name: "Clean hands on the ward" })).toBeVisible()
  await expect(player.getByRole("heading", { level: 4, name: "The five moments" })).toBeVisible()

  // The outline button folds the column away and back.
  const toggle = player.getByRole("button", { name: "Course outline" })
  await toggle.click()
  await expect(column).toHaveCount(0)
  await toggle.click()
  await expect(column).toBeVisible()

  // The tutor opens beside the lesson, and closing it gives focus back.
  const tutor = player.getByRole("button", { name: "Ask the tutor" })
  await tutor.click()
  const panel = page.getByRole("region", { name: "Ask about clean hands" })
  await expect(panel).toBeVisible()
  await expect(panel.getByRole("textbox", { name: "Your question" })).toBeFocused()
  await panel.getByRole("button", { name: "Close" }).click()
  await expect(panel).toHaveCount(0)
  await expect(tutor).toBeFocused()

  // Next moves focus to the next lesson's heading.
  await player.getByRole("button", { name: /^Next/ }).click()
  const heading = player.getByRole("heading", { level: 4, name: "Gel or soap and water" })
  await expect(heading).toBeVisible()
  await expect(heading).toBeFocused()
})

test("800px: the outline and the tutor are drawers from the top bar", async ({ page }) => {
  const player = await open(page, 800)
  await expect(player).toHaveAttribute("data-layout", "narrow")
  await expect(player.locator("[data-outline-column]")).toHaveCount(0)

  const toggle = player.getByRole("button", { name: "Course outline" })
  await toggle.click()
  const drawer = page.getByRole("dialog", { name: "Course outline" })
  await expect(drawer).toBeVisible()
  // A lesson picked in the drawer closes it, and focus goes to its heading.
  await drawer.getByRole("button", { name: /Gel or soap and water/ }).click()
  await expect(drawer).toBeHidden()
  await expect(player.getByRole("heading", { level: 4, name: "Gel or soap and water" })).toBeFocused()

  await player.getByRole("button", { name: "Ask the tutor" }).click()
  const tutor = page.getByRole("dialog", { name: "Ask about clean hands" })
  await expect(tutor).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(tutor).toBeHidden()
  await expect(player.getByRole("button", { name: "Ask the tutor" })).toBeFocused()
})

test("360px: drawers, icon-only top bar buttons, and nothing wider than the screen", async ({ page }) => {
  const player = await open(page, 360)
  await expect(player).toHaveAttribute("data-layout", "narrow")
  // The words hide, but still name the buttons.
  const exit = player.getByRole("button", { name: "Exit course" })
  await expect(exit).toBeVisible()
  expect((await exit.boundingBox())?.width).toBeLessThan(40)
  // Nothing in the player overflows sideways.
  expect(await player.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
  // Touch targets are at least 24px.
  const footer = player.locator("[data-lesson-footer]")
  await footer.scrollIntoViewIfNeeded()
  const next = player.getByRole("button", { name: /^Next/ })
  expect((await next.boundingBox())?.height).toBeGreaterThanOrEqual(24)
  await player.getByRole("button", { name: "Course outline" }).click()
  await expect(page.getByRole("dialog", { name: "Course outline" })).toBeVisible()
})
