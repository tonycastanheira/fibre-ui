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
