import { expect, test, type Page } from "@playwright/test"

// The rich text editor with Tiptap really running: what the unit tests answer
// by hand. The component page's demo starts with a heading, a bold phrase, a
// link and a list.
const mod = process.platform === "darwin" ? "Meta" : "Control"

const open = async (page: Page) => {
  await page.goto("components/rich-text-editor.html")
  const demo = page.locator("#demo")
  const text = demo.getByRole("textbox", { name: "Handover notes" })
  await expect(text).toBeVisible({ timeout: 15_000 })
  const toolbar = demo.getByRole("toolbar", { name: "Formatting, Handover notes" })
  // The buttons are enabled once the editor has started.
  await expect(toolbar.getByRole("button", { name: "Bold" })).not.toHaveAttribute("data-disabled")
  return { demo, text, toolbar }
}

test("formats from the keyboard and the toolbar, and the buttons follow the selection", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  const { text, toolbar } = await open(page)
  await expect(text).toHaveAttribute("aria-multiline", "true")
  await text.click()
  await page.keyboard.press(`${mod}+End`)
  await page.keyboard.press("Enter")
  await page.keyboard.press(`${mod}+b`)
  await page.keyboard.type("Allergic to penicillin")
  await expect(text.locator("strong", { hasText: "Allergic to penicillin" })).toHaveCount(1)
  await expect(toolbar.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true")
  // A mouse press leaves focus, and the caret, in the text.
  await toolbar.getByRole("button", { name: "Italic" }).click()
  await expect(text).toBeFocused()
  await page.keyboard.type(" and latex")
  await expect(text.locator("em", { hasText: "and latex" })).toHaveCount(1)
  await expect(toolbar.getByRole("button", { name: "Undo" })).not.toHaveAttribute("data-disabled")
  await page.keyboard.press(`${mod}+z`)
  await expect(text.locator("em")).toHaveCount(0)
  expect(errors).toEqual([])
})

test("Escape leaves the text for the toolbar, so Tab moves on even from a list", async ({ page }) => {
  const { demo, text, toolbar } = await open(page)
  await text.locator("li").first().click()
  await page.keyboard.press("Escape")
  await expect(toolbar.getByRole("button").and(page.locator(":focus"))).toHaveCount(1)
  await page.keyboard.press("Tab")
  await expect(text).toBeFocused()
  await page.keyboard.press("Escape")
  await page.keyboard.press("Shift+Tab")
  await expect(demo.locator("[data-rich-text-editor] :focus")).toHaveCount(0)
})

test("links the selection, refuses a script address and removes a link", async ({ page }) => {
  const { demo, text, toolbar } = await open(page)
  await text.getByText("Bed 4", { exact: false }).dblclick({ position: { x: 4, y: 4 } })
  await page.keyboard.press(`${mod}+k`)
  const field = demo.getByRole("textbox", { name: "Link address" })
  await expect(field).toBeFocused()
  await field.fill("example.org")
  await page.keyboard.press("Enter")
  await expect(text.locator('a[href="https://example.org"]')).toHaveCount(1)
  await expect(text).toBeFocused()

  await text.locator('a[href="https://example.org"]').click()
  await expect(toolbar.getByRole("button", { name: "Link" })).toHaveAttribute("aria-pressed", "true")
  await page.keyboard.press(`${mod}+k`)
  await expect(field).toHaveValue("https://example.org")
  await field.fill("javascript:alert(1)")
  await page.keyboard.press("Enter")
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(text.locator('a[href="https://example.org"]')).toHaveCount(1)
  await demo.getByRole("button", { name: "Remove link" }).click()
  await expect(text.locator('a[href="https://example.org"]')).toHaveCount(0)
})

test("a link asked for with nothing selected goes in as its own linked text", async ({ page }) => {
  const { demo, text } = await open(page)
  await text.click()
  await page.keyboard.press(`${mod}+End`)
  await page.keyboard.press("Enter")
  await page.keyboard.press(`${mod}+k`)
  const field = demo.getByRole("textbox", { name: "Link address" })
  await field.fill("example.org")
  await page.keyboard.press("Enter")
  await expect(text.locator('a[href="https://example.org"]')).toHaveText("https://example.org")
  await expect(text).toBeFocused()
})

test("a visible label names the text, and each edit reaches the app's model", async ({ page }) => {
  await page.goto("components/rich-text-editor.html")
  const text = page.getByRole("textbox", { name: "Care plan" })
  await expect(text).toBeVisible({ timeout: 15_000 })
  await expect(text).toHaveAccessibleDescription("Goals first, then the steps to reach them.")
  await expect(page.locator("p", { hasText: "Nothing written yet." })).toBeVisible()
  await text.click()
  await page.keyboard.type("Walk to the day room")
  await expect(page.locator("p", { hasText: "characters of HTML saved" })).toBeVisible()
})

test("read-only text can be focused but not changed", async ({ page }) => {
  await page.goto("components/rich-text-editor.html")
  const text = page.getByRole("textbox", { name: "Signed-off plan" })
  await expect(text).toHaveAttribute("aria-readonly", "true", { timeout: 15_000 })
  await expect(text).toHaveAttribute("contenteditable", "false")
  await expect(text).toHaveAttribute("tabindex", "0")
})

test("a tool of your own runs its command, keeps the caret, and follows the selection", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("components/rich-text-editor.html")
  const text = page.getByRole("textbox", { name: "Ward round note" })
  await expect(text).toBeVisible({ timeout: 15_000 })
  const toolbar = page.getByRole("toolbar", { name: "Formatting, Ward round note" })
  const signOff = toolbar.getByRole("button", { name: "Add sign-off" })
  await expect(signOff).not.toHaveAttribute("data-disabled")
  await text.click()
  await signOff.click()
  await expect(text.locator("p", { hasText: "Seen on the ward round." })).toHaveCount(1)
  await expect(text).toBeFocused()
  // The divider is disabled inside a code block, from the editor's state.
  const divider = toolbar.getByRole("button", { name: "Divider" })
  await toolbar.getByRole("button", { name: "Code block" }).click()
  await expect(divider).toHaveAttribute("data-disabled", "")
  await toolbar.getByRole("button", { name: "Code block" }).click()
  await expect(divider).not.toHaveAttribute("data-disabled")
  // The custom tools are in the toolbar's arrow-key order.
  await signOff.focus()
  await page.keyboard.press("ArrowRight")
  await expect(divider).toBeFocused()
  expect(errors).toEqual([])
})

test("an extension's state shows in the frame, and a button outside runs a command on the editor", async ({ page }) => {
  await page.goto("components/rich-text-editor.html")
  const text = page.getByRole("textbox", { name: "Handover summary" })
  await expect(text).toBeVisible({ timeout: 15_000 })
  const frame = page.locator("[data-rich-text-editor]").filter({ has: text })
  await text.click()
  await page.keyboard.type("Twelve chars")
  await expect(frame.getByText("12 / 280")).toBeVisible()
  await page.getByRole("button", { name: "Insert the template" }).click()
  await expect(text.locator("strong", { hasText: "Situation:" })).toHaveCount(1)
  await expect(text).toBeFocused()
})

test("the playground's custom tool switch adds the tool, and its code uses the parts", async ({ page }) => {
  await page.goto("components/rich-text-editor.html")
  const preview = page.locator("#playground-rich-text-editor")
  const text = preview.getByRole("textbox", { name: "Handover notes" })
  await expect(text).toBeVisible({ timeout: 15_000 })
  await page.locator("#playground-rich-text-editor-customTool").click()
  const signOff = preview.getByRole("button", { name: "Add sign-off" })
  await expect(signOff).not.toHaveAttribute("data-disabled")
  await signOff.click()
  await expect(text.locator("p", { hasText: "Seen on the ward round." })).toHaveCount(1)
  await expect(page.getByText("RichTextToolbar(h, editor, { tools: [...RichTextTools, signOff] })")).toBeVisible()
})

test("with `slashMenu`, \"/\" in an empty paragraph opens the example's block menu, and a pick or Escape goes back to the text", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("components/rich-text-editor.html")
  const text = page.getByRole("textbox", { name: "Shift notes" })
  await expect(text).toBeVisible({ timeout: 15_000 })
  await text.click()
  await page.keyboard.press("/")
  const menu = page.getByRole("menu")
  await expect(menu).toBeVisible()
  // Opened as from the keyboard: the first block is highlighted, and the "/" wasn't typed.
  await expect(menu.getByRole("menuitem", { name: "Heading" })).toBeFocused()
  // While the menu is open the page behind it is hidden from the accessibility tree, so find the text by its element.
  await expect(page.locator("[contenteditable][aria-label='Shift notes']")).not.toContainText("/")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(menu).toHaveCount(0)
  await expect(text).toBeFocused()
  await page.keyboard.type("Fluids")
  await expect(text.locator("ul li", { hasText: "Fluids" })).toHaveCount(1)
  // A new empty paragraph after the list: "/" again, then Escape.
  await page.keyboard.press("Enter")
  await page.keyboard.press("Enter")
  await page.keyboard.press("/")
  await expect(menu).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(menu).toHaveCount(0)
  await expect(text).toBeFocused()
  // Anywhere but the start of an empty paragraph, "/" is typed as usual.
  await page.keyboard.type("IV 1/2 hourly")
  await expect(text).toContainText("IV 1/2 hourly")
  expect(errors).toEqual([])
})
