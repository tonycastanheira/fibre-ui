import { expect, test } from "@playwright/test"

// The live previews at the top of the component pages, from `site/gallery.ts`:
// where focus goes when a control goes away, and how a preview sits.

const preview = (page: import("@playwright/test").Page) => page.locator("section[aria-labelledby=preview]")

test("removing every file in the file list preview leaves focus on the note, not the page", async ({ page }) => {
  await page.goto("components/file-list.html")
  const files = preview(page).getByRole("button", { name: /^Remove / })
  await expect(files.first()).toBeVisible()
  const count = await files.count()
  for (let left = count; left > 1; left--) {
    await files.last().click()
    await expect(files).toHaveCount(left - 1)
    await expect(files.last()).toBeFocused()
  }
  await files.last().click()
  await expect(preview(page).getByText("Every file was removed.")).toBeFocused()
})

test("Try again in the quiz question preview moves focus to the question", async ({ page }) => {
  await page.goto("components/quiz-question.html")
  await preview(page).getByRole("radio").first().check()
  await preview(page).getByRole("button", { name: "Check" }).click()
  await preview(page).getByRole("button", { name: "Try again" }).click()
  await expect(preview(page).getByRole("button", { name: "Try again" })).toHaveCount(0)
  await expect(preview(page).locator("legend")).toBeFocused()
})

test("the flashcard preview is centred", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("components/flashcard.html")
  const box = (await preview(page).boundingBox())!
  const deck = (await preview(page).getByRole("region", { name: "Ward vocabulary" }).boundingBox())!
  expect(Math.abs(box.x + box.width / 2 - (deck.x + deck.width / 2))).toBeLessThan(2)
})

test("assigning in the assign dialog preview gives focus back to its button", async ({ page }) => {
  await page.goto("components/assign-dialog.html")
  const opener = preview(page).getByRole("button", { name: "Assign Fire safety" })
  await opener.click()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("combobox").fill("s")
  await dialog.getByRole("option").first().click()
  await dialog.getByRole("button", { name: "Assign", exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await expect(preview(page).getByRole("status")).toHaveText("Assigned to 1 person.")
  await expect(opener).toBeFocused()
})
