import { expect, test } from "@playwright/test"

// The data table with real focus, which the unit tests' host doesn't run.
// A bar button that goes away once pressed hands focus to the search, so it
// isn't lost to the page.
test("focus goes to the search when a pressed bar button goes away", async ({ page }) => {
  await page.goto("components/data-table.html")
  const preview = page.locator("section", { has: page.locator("h2#preview") })
  const search = preview.getByRole("searchbox")

  await preview.getByRole("button", { name: /^Status/ }).click()
  await page.getByRole("menuitemcheckbox").first().click()
  await page.keyboard.press("Escape")
  await preview.getByRole("button", { name: "Clear filters" }).click()
  await expect(preview.getByRole("button", { name: "Clear filters" })).toHaveCount(0)
  await expect(search).toBeFocused()

  await preview.getByRole("checkbox", { name: "Select every row on this page" }).click()
  await preview.getByRole("button", { name: "Clear selection" }).click()
  await expect(preview.getByRole("button", { name: "Clear selection" })).toHaveCount(0)
  await expect(search).toBeFocused()
})

test("rows move with the arrow keys and Space selects", async ({ page }) => {
  await page.goto("components/data-table.html")
  const preview = page.locator("section", { has: page.locator("h2#preview") })
  const rows = preview.locator("tbody tr")

  await rows.first().focus()
  await page.keyboard.press("ArrowDown")
  await expect(rows.nth(1)).toBeFocused()
  await page.keyboard.press("Space")
  await expect(rows.nth(1).getByRole("checkbox")).toHaveAttribute("aria-checked", "true")
  await expect(rows.nth(1)).toBeFocused()
})

// A link or a button in a cell keeps its own clicks and keys; the rest of the
// row opens it. TestHost can't tell where in a cell a click lands.
test("a link or a button in a cell is its own; a click elsewhere opens the row", async ({ page }) => {
  await page.goto("components/data-table.html")
  const table = page.locator("[data-data-table=\"example-open-a-row\"]")
  const said = page.locator("[data-example-said]")

  await table.getByRole("link", { name: "Ben Doyle" }).click()
  await expect(page).toHaveURL(/#learner-l2$/)
  await expect(said).toHaveText("")

  await table.getByRole("button", { name: "Remind" }).nth(2).click()
  await expect(said).toHaveText("Reminded Chloe Evans")

  await table.getByRole("cell", { name: "Renal" }).click()
  await expect(said).toHaveText("Opened Dev Fraser")

  await table.getByRole("link", { name: "Ana Costa" }).focus()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#learner-l1$/)
  await expect(said).toHaveText("Opened Dev Fraser")

  await table.getByRole("button", { name: "Remind" }).nth(1).focus()
  await page.keyboard.press(" ")
  await expect(said).toHaveText("Reminded Ben Doyle")

  await table.locator("tbody tr").nth(2).focus()
  await page.keyboard.press("Enter")
  await expect(said).toHaveText("Opened Chloe Evans")
})
