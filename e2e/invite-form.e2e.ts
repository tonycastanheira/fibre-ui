import { expect, test } from "@playwright/test"

// The invite form with real focus, which the unit tests' host doesn't run.
// After a send the app gives the form a new id, so the pressed button goes
// with the old form: focus goes to the new form's tab, not to the page.
test("after a send, focus goes to the new form", async ({ page }) => {
  await page.goto("components/invite-form.html")
  const example = page.locator("div.mt-8", { has: page.locator("#example-people-page") })

  await example.getByRole("button", { name: "Send invites" }).click()
  await expect(example.getByRole("status").filter({ hasText: "invites sent" })).toBeVisible()
  await expect(example.getByRole("tab", { name: "Type emails" })).toBeFocused()
})
