import { expect, test } from "@playwright/test"
import { readFileSync } from "node:fs"

// The PDF viewer with pdf.js really drawing: what the unit tests answer by
// hand. The component page's demo opens a four-page sample whose first page
// is labelled "i", with an outline, a link to another page and one to a website.
const handbook = /ward-handbook[^/]*\.pdf$/

const open = async (page: import("@playwright/test").Page) => {
  await page.goto("components/pdf-viewer.html")
  const demo = page.locator("#demo")
  await expect(demo.locator("canvas").first()).toBeVisible({ timeout: 15_000 })
  return demo
}

test("draws the pages, with their text selectable and the current page said", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  const demo = await open(page)
  await expect(demo.getByRole("group", { name: "Ward handbook" })).toBeVisible()
  await expect(demo.getByRole("region", { name: "Page i (1 of 4)" })).toBeVisible()
  await expect(demo.locator('[data-page="1"] span', { hasText: "A guide for staff on the ward." })).toHaveCount(1)
  // Only the pages near the screen are drawn.
  expect(await demo.locator("canvas").count()).toBeLessThan(4)
  const pages = demo.getByRole("region", { name: "Ward handbook" })
  await pages.evaluate((box) => box.scrollTo(0, box.scrollHeight))
  await expect(demo.locator("p.sr-only[role=status]")).toHaveText("Page 3 (4 of 4)")
  await expect(demo.getByRole("toolbar").getByRole("textbox")).toHaveValue("3")
  expect(errors).toEqual([])
})

test("finds text across pages and steps through the matches", async ({ page }) => {
  const demo = await open(page)
  await demo.getByRole("region", { name: "Ward handbook" }).focus()
  await page.keyboard.press("Control+f")
  const field = demo.getByRole("searchbox", { name: "Find" })
  await expect(field).toBeFocused()
  await field.fill("extension")
  const count = demo.getByRole("search").getByRole("status")
  await expect(count).toHaveText("1 of 2")
  await expect(demo.locator("[data-current]")).toHaveCount(1)
  await expect(demo.locator("[data-match]")).toHaveCount(2)
  await field.press("Enter")
  await expect(count).toHaveText("2 of 2")
  await field.press("Escape")
  await expect(demo.getByRole("search")).toHaveCount(0)
})

test("goes to a section from the contents, and through a link on a page", async ({ page }) => {
  const demo = await open(page)
  await demo.getByRole("button", { name: "Contents" }).click()
  await demo.getByRole("navigation", { name: "Contents" }).getByRole("button", { name: "Contacts" }).click()
  await expect(demo.locator("p.sr-only[role=status]")).toHaveText("Page 2 (3 of 4)")
  await demo.getByRole("region", { name: "Ward handbook" }).evaluate((box) => box.scrollTo(0, 0))
  await demo.getByRole("link", { name: "Page 1 (2 of 4)" }).click()
  await expect(demo.locator("p.sr-only[role=status]")).toHaveText("Page 1 (2 of 4)")
  // The contents are still open.
  await demo.getByRole("navigation", { name: "Contents" }).getByRole("button", { name: "Further reading" }).click()
  await expect(demo.getByRole("link", { name: "https://mozilla.github.io/pdf.js/" })).toHaveAttribute("target", "_blank")
})

test("asks for a password, and opens the document with the right one", async ({ page }) => {
  await page.route(handbook, (route) => route.fulfill({ body: readFileSync("e2e/fixtures/locked.pdf"), contentType: "application/pdf" }))
  await page.goto("components/pdf-viewer.html")
  const demo = page.locator("#demo")
  const field = demo.getByLabel("This document needs a password.")
  await expect(field).toBeVisible({ timeout: 15_000 })
  // Asking doesn't pull focus on load.
  await expect(field).not.toBeFocused()
  await field.fill("wrong")
  await field.press("Enter")
  await expect(demo.getByRole("alert")).toHaveText("That password is wrong. Try again.")
  await expect(field).toBeFocused()
  await field.fill("ward")
  await field.press("Enter")
  await expect(demo.locator("[data-page] span", { hasText: "You opened it with the password." })).toHaveCount(1)
})

test("says when the document can't be opened", async ({ page }) => {
  await page.route(handbook, (route) => route.fulfill({ status: 404, body: "" }))
  await page.goto("components/pdf-viewer.html")
  await expect(page.locator("#demo").getByRole("alert")).toHaveText("The document couldn't be opened.", { timeout: 15_000 })
})
