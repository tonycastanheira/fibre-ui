import { expect, type Page, test } from "@playwright/test"

// The block editor's focus and announcements in a real browser, where its
// mount runs: Alt+Arrow says where a block went, the add button after the
// last block keeps focus, and a block added to an empty lesson, or brought
// back by Undo, takes focus. The page's first example is a lesson; the
// playground's last control empties it.
const open = async (page: Page) => {
  await page.goto("components/block-editor.html")
  const lesson = page.locator("div.mt-8", { has: page.locator("#example-a-lesson") }).locator("[data-block-editor]")
  await expect(lesson).toBeVisible({ timeout: 15_000 })
  return lesson
}

const blocks = (editor: ReturnType<Page["locator"]>) => editor.locator("[data-block]")

test("Alt+ArrowDown moves the block, keeps focus in it and says where it went", async ({ page }) => {
  const lesson = await open(page)
  const text = lesson.locator("[data-block]", { has: page.locator("[contenteditable=true]") }).first().locator("[contenteditable=true]")
  await text.click()
  await page.keyboard.press("Alt+ArrowDown")
  await expect(blocks(lesson).nth(1)).toHaveAttribute("aria-label", /^Text:/)
  await expect(text).toBeFocused()
  await expect(lesson.locator("[data-block-moved]")).toHaveText(/^Text: .* moved to 2 of 3\.$/)
})

// The toolbar's buttons, "More" and the + button take arrow keys of their
// own, so Alt+Arrow there reaches the block only through the editor's mount.
const controls = [
  ["More", (block: ReturnType<Page["locator"]>) => block.getByRole("button", { name: /^More for/ })],
  ["the + button after it", (block: ReturnType<Page["locator"]>) => block.getByRole("button", { name: /^Add a block after/ })]
] as const
controls.forEach(([where, control]) => {
  test(`Alt+ArrowDown on ${where} moves the block and keeps focus there`, async ({ page }) => {
    const lesson = await open(page)
    const label = (await blocks(lesson).first().getAttribute("aria-label")) ?? ""
    // Found by its name, so it is still this block once it has moved.
    const block = lesson.getByRole("listitem", { name: label, exact: true })
    const button = control(block)
    await block.hover()
    await button.focus()
    await page.keyboard.press("Alt+ArrowDown")
    await expect(blocks(lesson).nth(1)).toHaveAttribute("aria-label", label)
    await expect(button).toBeFocused()
    await expect(page.getByRole("menu")).toHaveCount(0)
    await expect(lesson.locator("[data-block-moved]")).toHaveText(/ moved to 2 of 3\.$/)
  })
})

test("the add button after the last block keeps focus after it adds one", async ({ page }) => {
  const lesson = await open(page)
  const add = lesson.getByRole("button", { name: "Add block", exact: true })
  await add.click()
  await page.getByRole("menuitem", { name: "Text" }).click()
  await expect(blocks(lesson)).toHaveCount(4)
  await expect(add).toBeFocused()
})

test("in an empty lesson, the new block takes focus, and so does a block Undo brings back", async ({ page }) => {
  await open(page)
  await page.getByRole("group", { name: "Controls" }).getByRole("switch", { name: "Empty lesson" }).click()
  const editor = page.locator("#playground-block-editor [data-block-editor]")
  await editor.getByRole("button", { name: "Add the first block" }).click()
  await page.getByRole("menuitem", { name: "Heading" }).click()
  await expect(blocks(editor)).toHaveCount(1)
  await expect(blocks(editor).first()).toBeFocused()

  await editor.getByRole("button", { name: /^More for/ }).click()
  await page.getByRole("menuitem", { name: "Delete" }).click()
  await expect(editor.getByRole("button", { name: "Add the first block" })).toBeFocused()
  await page.locator("[data-block-undo]").click()
  await expect(blocks(editor)).toHaveCount(1)
  await expect(blocks(editor).first()).toBeFocused()
})
