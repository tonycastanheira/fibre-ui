import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"

const pages = [
  { name: "home", path: "index.html" },
  { name: "components", path: "components.html" }
] as const

// Each page and theme as a visitor would have them saved, before the page runs.
const open = async (page: Page, options: { readonly path: string; readonly theme: string; readonly dark: boolean }) => {
  // Only on the first page: later pages read what the visitor chose.
  await page.addInitScript((saved) => {
    if (localStorage.getItem("fibre-site") === null) localStorage.setItem("fibre-site", JSON.stringify(saved))
  }, {
    theme: options.theme,
    dark: options.dark
  })
  await page.goto(options.path)
  await expect(page.locator("#main")).toBeVisible()
}

// axe-core, the checker behind most accessibility tools, with real layout here,
// so colour contrast is checked too.
for (const { name, path } of pages) {
  for (const theme of ["fibre", "effect"]) {
    for (const dark of [false, true]) {
      test(`${name} passes axe, ${theme} theme, ${dark ? "dark" : "light"}`, async ({ page }) => {
        await open(page, { path, theme, dark })
        const results = await new AxeBuilder({ page })
          // A tree item is named by its own label, but its text also holds its
          // children's, which this rule reads as a mismatch. That's the
          // pattern the ARIA Authoring Practices give for a tree.
          .disableRules(["label-content-name-mismatch"])
          .analyze()
        expect(results.violations.map((violation) => ({
          rule: violation.id,
          where: violation.nodes.slice(0, 5).map((node) => node.target.join(" "))
        }))).toEqual([])
      })
    }
  }
}

test("the theme and colour scheme are remembered across pages", async ({ page }) => {
  await open(page, { path: "index.html", theme: "fibre", dark: false })
  await page.getByRole("button", { name: "Dark colour scheme" }).click()
  await page.getByRole("combobox", { name: "Theme" }).selectOption("effect")
  await page.getByRole("link", { name: "Components", exact: true }).first().click()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await expect(page.locator("html")).toHaveAttribute("data-theme", "effect")
  await expect(page.getByRole("button", { name: "Dark colour scheme" })).toHaveAttribute("aria-pressed", "true")
})

test("the resizable panels move with a mouse drag and with the arrow keys", async ({ page }) => {
  await open(page, { path: "components.html", theme: "fibre", dark: false })
  const handle = page.locator("#resizable-panels").getByRole("separator")
  await handle.scrollIntoViewIfNeeded()
  const before = Number(await handle.getAttribute("aria-valuenow"))
  const box = (await handle.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 8 })
  await page.mouse.up()
  const dragged = Number(await handle.getAttribute("aria-valuenow"))
  expect(dragged).toBeGreaterThan(before)
  await handle.focus()
  await page.keyboard.press("ArrowLeft")
  expect(Number(await handle.getAttribute("aria-valuenow"))).toBeLessThan(dragged)
})

test("the command palette runs a command and gives focus back", async ({ page }) => {
  await open(page, { path: "components.html", theme: "fibre", dark: false })
  const trigger = page.getByRole("button", { name: "Open the palette" })
  await trigger.click()
  const search = page.getByRole("dialog").locator("input")
  await expect(search).toBeFocused()
  await search.fill("save")
  await page.keyboard.press("Enter")
  await expect(page.locator("#command-palette")).toContainText("Ran: save")
  await expect(trigger).toBeFocused({ timeout: 3000 })
})

test("the tree view moves with the arrow keys", async ({ page }) => {
  await open(page, { path: "components.html", theme: "fibre", dark: false })
  const tree = page.locator("#tree-view").getByRole("tree")
  const first = tree.getByRole("treeitem").first()
  await first.focus()
  await page.keyboard.press("ArrowDown")
  await expect(tree.getByRole("treeitem", { name: "ui" })).toBeFocused()
})

test("the agent demo answers, asks for approval and finishes", async ({ page }) => {
  await open(page, { path: "index.html", theme: "fibre", dark: false })
  await page.getByRole("button", { name: "Summarise the scrolling docs and email the team" }).click()
  await expect(page.getByRole("button", { name: /approve/i })).toBeVisible({ timeout: 15_000 })
  await page.getByRole("button", { name: /approve/i }).click()
  await expect(page.locator("#try")).toBeVisible()
  await expect(page.getByText("4 of 4 done").first()).toBeAttached({ timeout: 15_000 })
})
