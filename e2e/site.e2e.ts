import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"
import { readdirSync } from "node:fs"
import { Theme } from "fibre-ui"

// Every component's page, as the build wrote them.
const componentPages = readdirSync("site/components").filter((file) => file.endsWith(".html")).sort()
// And every docs page.
const guidePages = readdirSync("site/guides").filter((file) => file.endsWith(".html")).sort()

const pages = [
  { name: "home", path: "index.html" },
  { name: "components", path: "components.html" },
  { name: "design", path: "design.html" },
  { name: "icons", path: "icons.html" },
  { name: "agent", path: "agent.html" },
  { name: "docs", path: "guides/index.html" }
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
  // The icons page draws 2,181 icons first, which takes a CI machine more than the usual 5 seconds.
  await expect(page.locator("#main")).toBeVisible({ timeout: 15_000 })
}

const scan = async (page: Page) => {
  // A popup that is still fading in has its text at part opacity: wait for it.
  await expect(page.locator("[data-starting-style]")).toHaveCount(0)
  // Openings and fades end; spinners and shimmers loop, so they're left out.
  await page.evaluate(() =>
    Promise.all(
      document.getAnimations()
        .filter((animation) => animation.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY)
        .map((animation) => animation.finished)
    )
  )
  const results = await new AxeBuilder({ page })
    // A tree item is named by its own label, but its text also holds its
    // children's, which this rule reads as a mismatch. That's the
    // pattern the ARIA Authoring Practices give for a tree.
    .disableRules(["label-content-name-mismatch"])
    .analyze()
  return results.violations.map((violation) => ({
    rule: violation.id,
    where: violation.nodes.slice(0, 5).map((node) => node.target.join(" "))
  }))
}

// axe-core, the checker behind most accessibility tools, with real layout here,
// so colour contrast is checked too.
for (const { name, path } of pages) {
  for (const theme of ["fibre", "effect"]) {
    for (const dark of [false, true]) {
      test(`${name} passes axe, ${theme} theme, ${dark ? "dark" : "light"}`, async ({ page }) => {
        // The icons page has 2,181 icons for axe to check, which takes it 15 seconds alone.
        test.slow(name === "icons")
        await open(page, { path, theme, dark })
        expect(await scan(page)).toEqual([])
      })
    }
  }
}

// Each component's page, in the Fibre theme light and the Effect theme dark.
for (const file of componentPages) {
  test(`components/${file} passes axe`, async ({ page }) => {
    await open(page, { path: `components/${file}`, theme: "fibre", dark: false })
    // The page draws its demo first, then its docs: scan once they are there.
    await expect(page.locator("article[aria-busy=false]")).toBeVisible()
    expect(await scan(page), "fibre, light").toEqual([])
    await page.evaluate(() => localStorage.setItem("fibre-site", JSON.stringify({ theme: "effect", dark: true })))
    await page.reload()
    await expect(page.locator("html")).toHaveClass(/dark/)
    await expect(page.locator("article[aria-busy=false]")).toBeVisible()
    expect(await scan(page), "effect, dark").toEqual([])
  })
}

for (const file of guidePages) {
  test(`guides/${file} passes axe`, async ({ page }) => {
    await open(page, { path: `guides/${file}`, theme: "fibre", dark: false })
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    expect(await scan(page), "fibre, light").toEqual([])
    await page.evaluate(() => localStorage.setItem("fibre-site", JSON.stringify({ theme: "effect", dark: true })))
    await page.reload()
    await expect(page.locator("html")).toHaveClass(/dark/)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    expect(await scan(page), "effect, dark").toEqual([])
  })
}

test("the docs sidebar links to every docs page", async ({ page }) => {
  await open(page, { path: "guides/index.html", theme: "fibre", dark: false })
  await expect(page.getByRole("navigation", { name: "Docs", exact: true }).getByRole("link")).toHaveCount(guidePages.length)
})

test("the docs search finds a section, opens it at that section, and passes axe while open", async ({ page }) => {
  await open(page, { path: "guides/index.html", theme: "fibre", dark: false })
  await page.keyboard.press("ControlOrMeta+k")
  const search = page.getByRole("dialog", { name: "Search the docs" }).getByRole("combobox")
  await expect(search).toBeFocused()
  await search.fill("approval")
  const results = page.getByRole("dialog").getByRole("option")
  await expect(results.first()).toBeVisible()
  // Each result is a section with a line of what it says.
  await expect(page.getByRole("dialog").getByRole("group", { name: "Agent runs" })).toBeVisible()
  for (const dark of [false, true]) {
    if (dark) await page.evaluate(() => document.documentElement.classList.add("dark"))
    expect(await scan(page), dark ? "dark" : "light").toEqual([])
  }
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/guides\/agent-runs\.html#[a-z0-9-]+$/)
  const id = new URL(page.url()).hash.slice(1)
  await expect(page.locator(`[id="${id}"]`)).toBeInViewport()
})

test("the docs search says when nothing matches, and / opens it", async ({ page }) => {
  await open(page, { path: "guides/themes.html", theme: "effect", dark: true })
  await page.keyboard.press("/")
  const search = page.getByRole("dialog", { name: "Search the docs" }).getByRole("combobox")
  await expect(search).toBeFocused()
  await search.fill("zzqxv")
  await expect(page.getByRole("dialog")).toContainText("Nothing in the docs matches “zzqxv”.")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
})

test("a link to a docs section opens at that section", async ({ page }) => {
  await open(page, { path: "guides/tailwind.html#dark-mode", theme: "fibre", dark: false })
  await expect(page.locator("#dark-mode")).toBeInViewport()
})

test("the overview links to every component's page", async ({ page }) => {
  await open(page, { path: "components.html", theme: "fibre", dark: false })
  await expect(page.locator('a[href*="components/"]')).toHaveCount(componentPages.length)
})

test("a component page links back and to its neighbours", async ({ page }) => {
  await open(page, { path: "components.html", theme: "fibre", dark: false })
  await page.getByRole("link", { name: /^Tree view/ }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Tree view" })).toBeVisible()
  await expect(page.getByRole("navigation", { name: "Component pages" }).getByRole("link", { name: "Tree view" })).toHaveAttribute("aria-current", "page")
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Components" }).click()
  await expect(page).toHaveURL(/components\.html$/)
})

test("a component page leads with the component, and folds its guidelines away", async ({ page }) => {
  await open(page, { path: "components/button.html", theme: "fibre", dark: false })
  const sections = ["Preview", "Playground", "Examples", "API reference", "Guidelines", "Related"]
  await expect(page.locator("article h2")).toHaveText(sections)
  await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link")).toHaveText(sections)
  // The guidelines start folded, and open on a press.
  const keyboard = page.locator("details#keyboard")
  await expect(keyboard).not.toHaveAttribute("open")
  await keyboard.locator("summary").click()
  await expect(keyboard.getByRole("table")).toBeVisible()
  await expect(page.getByRole("table", { name: "Button options" }).getByRole("row", { name: /^onPress/ })).toContainText("The message a press sends")
})

test("the playground redraws the component and its code as the controls change", async ({ page }) => {
  await open(page, { path: "components/button.html", theme: "fibre", dark: false })
  const preview = page.locator("#playground-button")
  const controls = page.getByRole("group", { name: "Controls" })
  await controls.getByLabel("Variant").selectOption("destructive")
  await controls.getByRole("radio", { name: "lg" }).click()
  await controls.getByRole("switch", { name: "Loading" }).click()
  await expect(preview.getByRole("button")).toHaveAttribute("aria-disabled", "true")
  await expect(page.getByRole("region", { name: "Playground code, TypeScript" })).toContainText(
    'Button(h, { variant: "destructive", size: "lg", loading: true'
  )
})

test("the design page measures every theme's contrast", async ({ page }) => {
  await open(page, { path: "design.html", theme: "fibre", dark: false })
  const table = page.getByRole("table", { name: /Contrast of each pair/ })
  // A header row, then one row for each pair the themes are checked on.
  await expect(table.getByRole("row")).toHaveCount(1 + Theme.checks.length)
  await expect(table.getByText("Fails")).toHaveCount(0)
})

test("the icons page searches, moves by arrow key and shows the icon in focus", async ({ page }) => {
  test.slow()
  await open(page, { path: "icons.html", theme: "fibre", dark: false })
  const board = page.getByRole("listbox", { name: "Icons" })
  const options = board.getByRole("option")
  await expect(options).toHaveCount(2181)
  // One Tab stop on the whole board.
  await expect(board.locator('[tabindex="0"]')).toHaveCount(1)

  await page.getByRole("searchbox", { name: "Search the icons" }).fill("settings")
  await expect(page.getByRole("status").filter({ hasText: "settings" })).toContainText("icons match")
  await expect(options.first()).toHaveAttribute("title", "settings")

  await options.first().click()
  await expect(options.first()).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("ArrowRight")
  await expect(options.nth(1)).toBeFocused()
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true")
  await expect(page.getByRole("complementary", { name: "Icon detail" })).toContainText("settings-2")
  await expect(page.getByRole("complementary", { name: "Icon detail" })).toContainText('import { Settings2 } from "lucide"')
  await page.keyboard.press("Home")
  await expect(options.first()).toBeFocused()

  await page.getByRole("searchbox", { name: "Search the icons" }).fill("zzqx")
  await expect(page.getByText("No icons match “zzqx”.")).toBeVisible()
})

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
  await open(page, { path: "components/resizable-panels.html", theme: "fibre", dark: false })
  const handle = page.locator("#demo").getByRole("separator")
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
  await open(page, { path: "components/command-palette.html", theme: "fibre", dark: false })
  const trigger = page.getByRole("button", { name: "Open the palette" })
  await trigger.click()
  const search = page.getByRole("dialog").locator("input")
  await expect(search).toBeFocused()
  await search.fill("save")
  await page.keyboard.press("Enter")
  await expect(page.locator("#demo")).toContainText("Ran: save")
  await expect(trigger).toBeFocused({ timeout: 3000 })
})

test("the tree view moves with the arrow keys", async ({ page }) => {
  await open(page, { path: "components/tree-view.html", theme: "fibre", dark: false })
  const tree = page.locator("#demo").getByRole("tree")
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

// The kit's overlays, as Fibre draws them: each opens from its trigger,
// shows on screen inside the window, and closes on Escape with focus back on
// the trigger.
for (const overlay of [
  { page: "dialog", trigger: "Edit profile", role: "dialog" },
  { page: "alert-dialog", trigger: "Delete project", role: "alertdialog" },
  { page: "drawer", trigger: "Open sheet", role: "dialog" },
  { page: "menu", trigger: "Actions", role: "menu" },
  { page: "popover", trigger: "Notifications", role: "dialog" }
] as const) {
  test(`the ${overlay.page} opens, fits the window and closes on Escape`, async ({ page }) => {
    await open(page, { path: `components/${overlay.page}.html`, theme: "fibre", dark: false })
    const trigger = page.locator("#demo").getByRole("button", { name: overlay.trigger })
    await trigger.click()
    // Modal, so it's the one the trigger opened, not a playground's in-place one.
    const popup = page.locator(`[role="${overlay.role}"][aria-modal="true"], [role="${overlay.role}"]:not([id*="Playground"])`).first()
    await expect(popup).toBeVisible()
    const box = await popup.boundingBox()
    const viewport = page.viewportSize()
    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width + 1)
    await page.keyboard.press("Escape")
    await expect(popup).toBeHidden()
    await expect(trigger).toBeFocused({ timeout: 3000 })
  })
}
