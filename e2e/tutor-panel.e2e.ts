import { expect, test } from "@playwright/test"

// The tutor panel in a real browser: the drawer's own focus handling, which
// the unit tests' host doesn't run.

test("opening the drawer focuses the question field, and Escape gives focus back", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("components/tutor-panel.html")
  // The Portuguese example is always a drawer.
  const opener = page.getByRole("button", { name: "Perguntar ao tutor" })
  await opener.click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(page.getByRole("textbox", { name: "Sua pergunta" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(opener).toBeFocused()
  expect(errors).toEqual([])
})

test("beside the content, Escape closes the panel while focus is inside it, after a citation's preview", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("components/tutor-panel.html")
  const panel = page.getByRole("region", { name: "Ask about this lesson" })
  // It says "Hide tutor" while the panel is open.
  const opener = page.getByRole("button", { name: /^(Ask the tutor|Hide tutor)$/ })
  // With focus outside the panel, Escape leaves it open.
  await opener.click()
  await expect(panel).toBeVisible()
  // Opening moves focus to the question field; wait for it before moving it back out.
  await expect(panel.getByRole("textbox")).toBeFocused()
  await opener.focus()
  await page.keyboard.press("Escape")
  await expect(panel).toBeVisible()
  // A citation's preview takes the first Escape; the panel takes the next.
  await panel.getByRole("button", { name: "How long should I rub the gel in?" }).click()
  const citation = panel.getByRole("link", { name: /^Source 1/ }).first()
  await expect(citation).toBeVisible({ timeout: 10_000 })
  // Keyboard focus opens the preview: Tab back onto the citation.
  await citation.focus()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Tab")
  await expect(citation).toBeFocused()
  // The preview shows the passage; the same words are also hidden in the page as the citation's description.
  const preview = page.getByText("Rub the gel into every surface").filter({ visible: true })
  await expect(preview).toHaveCount(1)
  await page.keyboard.press("Escape")
  await expect(preview).toHaveCount(0)
  await expect(panel).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(panel).toHaveCount(0)
  await expect(opener).toHaveText("Ask the tutor")
  await expect(opener).toBeFocused()
  expect(errors).toEqual([])
})
