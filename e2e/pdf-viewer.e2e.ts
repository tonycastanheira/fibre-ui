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

test("scrolls each match into view as find steps through them, even zoomed in", async ({ page }) => {
  const demo = await open(page)
  await demo.getByRole("combobox", { name: "Zoom" }).selectOption("4")
  const pages = demo.getByRole("region", { name: "Ward handbook" })
  await pages.focus()
  await page.keyboard.press("Control+f")
  const field = demo.getByRole("searchbox", { name: "Find" })
  await field.fill("extension")
  const count = demo.getByRole("search").getByRole("status")
  // The current match's line is inside the scroll box's view, top to bottom,
  // and it starts in view: at 400% a line can be wider than the box.
  const shown = () =>
    pages.evaluate((box) => {
      const match = box.querySelector("[data-current]")
      if (match === null) return false
      const outer = box.getBoundingClientRect()
      const inner = match.getBoundingClientRect()
      return inner.top >= outer.top - 1 && inner.bottom <= outer.bottom + 1 && inner.left >= outer.left - 1 && inner.left < outer.right
    })
  await expect(count).toHaveText("1 of 2")
  await expect.poll(shown).toBe(true)
  await field.press("Enter")
  await expect(count).toHaveText("2 of 2")
  await expect.poll(shown).toBe(true)
  await field.press("Enter")
  await expect(count).toHaveText("1 of 2")
  await expect.poll(shown).toBe(true)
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

// Drawn from the parts: the playground's own button, and an example's
// bookmark tool that goes back through the `page` prop.
test("the playground's own toolbar button hears the page, and its tool toggles take parts away", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("components/pdf-viewer.html")
  const preview = page.locator("#playground-pdf-viewer")
  await expect(preview.locator("canvas").first()).toBeVisible({ timeout: 15_000 })
  const said = preview.locator("[data-playground-status]")
  await preview.getByRole("button", { name: "Next page" }).click()
  await expect(said).toHaveText("On page 2 of 4")
  await preview.getByRole("button", { name: "Print" }).click()
  await expect(said).toHaveText("Sent to the printer: page 2")
  const controls = page.getByRole("group", { name: "Controls" })
  await expect(preview.getByRole("button", { name: "Rotate clockwise" })).toHaveCount(1)
  await controls.getByLabel("Rotate").click()
  await expect(preview.getByRole("button", { name: "Rotate clockwise" })).toHaveCount(0)
  await controls.getByLabel("Download").click()
  await expect(preview.getByRole("link", { name: "Download" })).toHaveCount(0)
  // The starting page restarts the viewer there.
  await controls.getByRole("radio", { name: "3", exact: true }).click()
  await expect(preview.locator("p.sr-only[role=status]")).toHaveText("Page 2 (3 of 4)", { timeout: 15_000 })
  expect(errors).toEqual([])
})

test("an example's own bookmark tool, and the page prop taking it back", async ({ page }) => {
  await page.goto("components/pdf-viewer.html")
  const example = page.locator("div.mt-8", { has: page.locator("#example-a-tool-of-your-own") })
  await expect(example.locator("canvas").first()).toBeVisible({ timeout: 15_000 })
  await expect(example.getByRole("combobox", { name: "Zoom" })).toHaveCount(0)
  await example.getByRole("button", { name: "Next page" }).click()
  await example.getByRole("button", { name: "Bookmark this page" }).click()
  const marks = example.getByRole("navigation", { name: "Bookmarks" })
  await expect(marks.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page")
  await example.getByRole("region", { name: "Ward handbook, with bookmarks" }).evaluate((box) => box.scrollTo(0, box.scrollHeight))
  await expect(marks.getByRole("button", { name: "Page 2" })).not.toHaveAttribute("aria-current", "page")
  await marks.getByRole("button", { name: "Page 2" }).click()
  await expect(example.locator("p.sr-only[role=status]")).toHaveText("Page 1 (2 of 4)")
})

// A citation previews its passage, and "Open source" opens the viewer at the
// page with the passage highlighted: the sources page's example.
test("a citation's preview opens the viewer on its passage", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("components/sources.html")
  const example = page.locator("div.mt-8", { has: page.locator("#example-open-the-passage-in-a-pdf") })
  const citation = example.getByRole("link", { name: "Source 1: Ward handbook: shift pattern" })
  const quote = example.locator("blockquote")
  await citation.hover()
  await expect(quote).toHaveText("Night shifts run from 19:30 to 08:00. Handover takes thirty minutes.")
  await expect(example.getByText("Page 2", { exact: true })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(quote).toHaveCount(0)
  // By keyboard: focus opens it, and Tab reaches "Open source".
  await page.mouse.move(0, 0)
  await citation.focus()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Tab")
  await expect(quote).toBeVisible()
  await page.keyboard.press("Tab")
  await expect(example.getByRole("button", { name: "Open source" })).toBeFocused()
  await page.keyboard.press("Enter")
  const viewer = example.getByRole("group", { name: "Ward handbook" })
  await expect(viewer.locator("p.sr-only[role=status]")).toHaveText("Page 1 (2 of 4)", { timeout: 15_000 })
  const marked = viewer.locator('[data-page="2"] [data-highlight]')
  await expect(marked).toHaveCount(2)
  await expect(marked.first()).toHaveText("Night shifts run from 19:30 to 08:00.")
  await expect(marked.first()).toBeInViewport()
  expect(errors).toEqual([])
})
