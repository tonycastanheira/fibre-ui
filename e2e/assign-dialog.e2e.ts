import { expect, test } from "@playwright/test"

// The assign dialog with real focus, which the unit tests' host doesn't run:
// the kit's Dialog gives focus back to the button that opened it.
test("focus returns to the opener when the dialog closes", async ({ page }) => {
  await page.goto("components/assign-dialog.html")
  const example = page.locator("div.mt-8", { has: page.locator("#example-assign-a-course") })
  const opener = example.getByRole("button", { name: "Assign Hand hygiene" })
  const dialog = page.getByRole("dialog", { name: "Assign Hand hygiene" })

  await opener.click()
  await expect(dialog).toBeVisible()
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()

  await opener.focus()
  await page.keyboard.press("Enter")
  await expect(dialog).toBeVisible()
  // Focus starts in the people field, where Escape is the field's own first.
  await expect(dialog.getByRole("combobox", { name: "People and groups" })).toBeFocused()
  await dialog.getByRole("switch", { name: "Send reminder emails" }).focus()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

// An error coming in above the buttons must not move them, or the pressed
// Assign button would lose focus to the dialog.
test("Assign keeps focus when the error shows", async ({ page }) => {
  await page.goto("components/assign-dialog.html")
  const example = page.locator("div.mt-8", { has: page.locator("#example-portuguese") })
  await example.getByRole("button", { name: "Atribuir Higiene das mãos" }).click()
  const dialog = page.getByRole("dialog", { name: "Atribuir Higiene das mãos" })
  const assign = dialog.getByRole("button", { name: "Atribuir", exact: true })

  await assign.click()
  await expect(dialog.getByRole("alert")).toBeVisible()
  await expect(assign).toBeFocused()
})
