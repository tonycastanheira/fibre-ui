// Fibre's navigation over the kit: menu, context menu, menubar, navigation
// menu, navigation links, breadcrumb, pagination, tabs, toolbar and stepper.
// Each is mounted with Effect UI's test host and checked for its roles,
// names, states and keys.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { ContextMenu, Menu, Menubar, NavigationLinks, NavigationMenu, Tabs, Toolbar } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../ui/breadcrumb.ts"
import { ContextMenuItem, ContextMenuPopup, ContextMenuPositioner, ContextMenuTrigger } from "../ui/context-menu.ts"
import { MenuCheckboxItem, MenuChevron, MenuItem, MenuPopup, MenuPositioner, MenuSeparator, MenuShortcut, MenuTrigger } from "../ui/menu.ts"
import { MenubarRoot, MenubarTrigger } from "../ui/menubar.ts"
import { NavigationLinksItem, NavigationLinksLink, NavigationLinksList, NavigationLinksRoot } from "../ui/navigation-links.ts"
import {
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanelLink,
  NavigationMenuPopup,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from "../ui/navigation-menu.ts"
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  paginationRange
} from "../ui/pagination.ts"
import {
  Stepper,
  StepperHeader,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  stepperStatus,
  StepperText,
  StepperTitle,
  StepperTrigger
} from "../ui/stepper.ts"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "../ui/tabs.ts"
import { ToolbarButton, ToolbarGroup, ToolbarLink, ToolbarRoot, ToolbarSeparator } from "../ui/toolbar.ts"

const actions = [
  { value: "rename", label: "Rename" },
  { value: "hidden", label: "Show hidden files" },
  { value: "delete", label: "Delete" }
]

const Msg = UiSchema.TaggedEnum({
  Menu: { open: Schema.Boolean },
  Picked: { value: Schema.String, checked: Schema.optional(Schema.Boolean) },
  Context: { open: Schema.Boolean },
  Bar: { menu: Schema.NullOr(Schema.String) },
  Nav: { value: Schema.NullOr(Schema.String) },
  Tab: { value: Schema.String },
  Bold: {},
  Page: { page: Schema.Number },
  Step: { step: Schema.Number }
})

const noop = { Highlighted: () => undefined, Settled: () => undefined }

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    menu: Schema.Boolean,
    hidden: Schema.Boolean,
    picked: Schema.String,
    context: Schema.Boolean,
    bar: Schema.NullOr(Schema.String),
    nav: Schema.NullOr(Schema.String),
    tab: Schema.String,
    bold: Schema.Boolean,
    page: Schema.Number,
    step: Schema.Number
  }),
  message: Msg
}).make({
  init: () => ({ menu: false, hidden: false, picked: "", context: false, bar: null, nav: null, tab: "overview", bold: false, page: 4, step: 1 }),
  update: {
    Menu: ($, { open }) => ({ ...$.model, menu: open }),
    Picked: ($, { checked, value }) => ({ ...$.model, picked: value, hidden: value === "hidden" ? checked === true : $.model.hidden }),
    Context: ($, { open }) => ({ ...$.model, context: open }),
    Bar: ($, { menu }) => ({ ...$.model, bar: menu }),
    Nav: ($, { value }) => ({ ...$.model, nav: value }),
    Tab: ($, { value }) => ({ ...$.model, tab: value }),
    Bold: ($) => ({ ...$.model, bold: !$.model.bold }),
    Page: ($, { page }) => ({ ...$.model, page }),
    Step: ($, { step }) => ({ ...$.model, step })
  },
  view: (h, model) =>
    h.main.children(
      Menu(h, {
        key: "actions",
        props: { open: model.menu, items: actions.map((item) => item.value === "hidden" ? { ...item, checked: model.hidden } : item) },
        onEmit: {
          ...noop,
          RequestedOpen: () => Msg.Menu({ open: true }),
          RequestedClose: () => Msg.Menu({ open: false }),
          Picked: ({ checked, value }) => Msg.Picked({ value, checked }),
          RequestedQuery: () => undefined
        },
        view: (menu) =>
          h.div.children(
            MenuTrigger(h, menu).children("Actions", MenuChevron(h)),
            MenuPositioner(h, menu).children(
              MenuPopup(h, menu).children(
                MenuItem(h, menu, { value: "rename" }).children("Rename", MenuShortcut(h).children("F2")),
                MenuCheckboxItem(h, menu, { value: "hidden" }).children("Show hidden files"),
                MenuSeparator(h, menu),
                MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")
              )
            )
          )
      }),
      ContextMenu(h, {
        key: "context",
        props: { open: model.context, items: [{ value: "reload", label: "Reload" }] },
        onEmit: {
          ...noop,
          RequestedOpen: () => Msg.Context({ open: true }),
          RequestedClose: () => Msg.Context({ open: false }),
          Picked: ({ value }) => Msg.Picked({ value })
        },
        view: (contextMenu) =>
          h.div.children(
            ContextMenuTrigger(h, contextMenu, { label: "Canvas" }).children("Right-click here"),
            ContextMenuPositioner(h, contextMenu).children(
              ContextMenuPopup(h, contextMenu).children(ContextMenuItem(h, contextMenu, { value: "reload" }).children("Reload"))
            )
          )
      }),
      Menubar(h, {
        key: "bar",
        props: {},
        view: (menubar) =>
          MenubarRoot(h, menubar, { label: "Editor" }).children(
            ...["File", "Edit"].map((name) =>
              Menu(h, {
                key: `bar-${name}`,
                props: { open: model.bar === name, items: [{ value: `${name}-new`, label: "New" }] },
                onEmit: {
                  ...noop,
                  RequestedOpen: () => Msg.Bar({ menu: name }),
                  RequestedClose: () => Msg.Bar({ menu: null }),
                  Picked: ({ value }) => Msg.Picked({ value }),
                  RequestedQuery: () => undefined
                },
                view: (menu) =>
                  h.div.children(
                    MenubarTrigger(h, menu).children(name),
                    MenuPositioner(h, menu).children(
                      MenuPopup(h, menu).children(MenuItem(h, menu, { value: `${name}-new` }).children("New"))
                    )
                  )
              })
            )
          )
      }),
      Toolbar(h, {
        key: "toolbar",
        props: { items: [{ value: "bold", group: "marks" }, { value: "help" }], groups: [{ value: "marks" }] },
        view: (toolbar) =>
          ToolbarRoot(h, toolbar, { label: "Formatting" }).children(
            ToolbarGroup(h, toolbar, { value: "marks", label: "Text style" }).children(
              ToolbarButton(h, toolbar, { value: "bold", label: "Bold" })
                .attrs({ "aria-pressed": model.bold ? "true" : "false" })
                .on("click", Msg.Bold())
                .children("B")
            ),
            ToolbarSeparator(h, toolbar),
            ToolbarLink(h, toolbar, { value: "help", href: "#help" }).children("Help")
          )
      }),
      NavigationMenu(h, {
        key: "site",
        props: { value: model.nav },
        onEmit: {
          RequestedOpen: ({ value }) => Msg.Nav({ value }),
          RequestedClose: () => Msg.Nav({ value: null }),
          Settled: () => undefined
        },
        view: (nav) =>
          NavigationMenuRoot(h, nav, { label: "Main" }).children(
            NavigationMenuList(h, nav).children(
              NavigationMenuItem(h, nav, { key: "products" }).children(
                NavigationMenuTrigger(h, nav, { value: "products" }).children("Products")
              ),
              NavigationMenuItem(h, nav, { key: "pricing" }).children(
                NavigationMenuLink(h, nav, { href: "#pricing", active: true }).children("Pricing")
              )
            ),
            NavigationMenuPortal(h, nav)?.children(
              NavigationMenuPositioner(h, nav).children(
                NavigationMenuPopup(h, nav).children(
                  NavigationMenuViewport(h, nav).children(
                    h.div.key(nav.value ?? "none").children(
                      NavigationMenuPanelLink(h, nav, { href: "#analytics" }).children(h.span.children("Analytics"), h.p.children("Dashboards."))
                    )
                  )
                )
              )
            )
          )
      }),
      NavigationLinks(h, {
        key: "workspace",
        view: (links) =>
          NavigationLinksRoot(h, links, { label: "Workspace" }).children(
            NavigationLinksList(h, links).children(
              NavigationLinksItem(h, links, { key: "overview" }).children(
                NavigationLinksLink(h, links, { href: "#overview", active: true }).children("Overview")
              ),
              NavigationLinksItem(h, links, { key: "members" }).children(
                NavigationLinksLink(h, links, { href: "#members" }).children("Members")
              ),
              NavigationLinksItem(h, links, { key: "billing" }).children(
                NavigationLinksLink(h, links, { href: "#billing", disabled: true }).children("Billing")
              )
            )
          )
      }),
      Breadcrumb(h).children(
        BreadcrumbList(h).children(
          BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#home" }).children("Home")),
          BreadcrumbSeparator(h),
          BreadcrumbItem(h).children(BreadcrumbPage(h).children("Reports"))
        )
      ),
      Pagination(h).children(
        PaginationContent(h).children(
          PaginationItem(h).children(
            PaginationPrevious(h, { iconOnly: true }).on("click", Msg.Page({ page: model.page - 1 }))
          ),
          ...paginationRange({ page: model.page, total: 12 }).map((entry) =>
            PaginationItem(h).key(String(entry)).children(
              typeof entry === "number"
                ? PaginationButton(h, { active: entry === model.page })
                  .attr("aria-label", `Page ${entry}`)
                  .on("click", Msg.Page({ page: entry }))
                  .children(String(entry))
                : PaginationEllipsis(h)
            )
          ),
          PaginationItem(h).children(PaginationNext(h).on("click", Msg.Page({ page: model.page + 1 })).children("Next"))
        )
      ),
      Pagination(h, { label: "Results pages" }).children(
        PaginationContent(h).children(
          PaginationItem(h).children(PaginationLink(h, { href: "?page=1", disabled: true }).children("First"))
        )
      ),
      Tabs(h, {
        key: "tabs",
        props: { value: model.tab, tabs: [{ value: "overview" }, { value: "activity" }, { value: "settings" }] },
        onEmit: { Selected: ({ value }) => Msg.Tab({ value }) },
        view: (tabs) =>
          TabsRoot(h, tabs).children(
            TabsList(h, tabs).attr("aria-label", "Project").children(
              TabsTab(h, tabs, { value: "overview" }).children("Overview"),
              TabsTab(h, tabs, { value: "activity" }).children("Activity"),
              TabsTab(h, tabs, { value: "settings" }).children("Settings"),
              TabsIndicator(h, tabs)
            ),
            TabsPanel(h, tabs, { value: "overview" })?.children("Stats"),
            TabsPanel(h, tabs, { value: "activity" })?.children("Changes"),
            TabsPanel(h, tabs, { value: "settings" })?.children("Options")
          )
      }),
      Stepper(h).attr("aria-label", "Sign-up").children(
        ...["Account", "Plan", "Review"].map((title, index) =>
          StepperItem(h, { status: stepperStatus(index, model.step) }).children(
            index === 2
              ? StepperHeader(h).children(StepperIndicator(h, { step: index + 1 }), StepperText(h).children(StepperTitle(h).children(title)))
              : StepperTrigger(h, { current: index === model.step })
                .on("click", Msg.Step({ step: index }))
                .children(StepperIndicator(h, { step: index + 1 }), StepperText(h).children(StepperTitle(h).children(title))),
            StepperSeparator(h)
          )
        )
      ),
      h.output.attrs({
        "data-menu": String(model.menu),
        "data-context": String(model.context),
        "data-picked": model.picked,
        "data-hidden": String(model.hidden),
        "data-bar": model.bar ?? "",
        "data-nav": model.nav ?? "",
        "data-tab": model.tab,
        "data-page": String(model.page),
        "data-step": String(model.step)
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const output = Locator.tag("output")
const role = HtmlLocator.role

describe("menu", () => {
  test("the trigger is a menu button that opens a menu of items", () =>
    play((p) =>
      Effect.gen(function*() {
        const trigger = role("button", { name: "Actions" })
        yield* p.expect(trigger).toHaveAttribute("aria-haspopup", "menu")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
        yield* p.click(trigger)
        yield* p.expect(output).toHaveAttribute("data-menu", "true")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(role("menu")).toHaveCount(1)
        yield* p.expect(role("menuitem", { name: "Rename F2" })).toHaveCount(1)
        yield* p.expect(role("menuitemcheckbox", { name: "Show hidden files" })).toHaveAttribute("aria-checked", "false")
        yield* p.click(role("menuitemcheckbox", { name: "Show hidden files" }))
        yield* p.expect(output).toHaveAttribute("data-hidden", "true")
        yield* p.expect(role("menuitemcheckbox", { name: "Show hidden files" })).toHaveAttribute("aria-checked", "true")
        yield* p.click(role("menuitem", { name: "Delete" }))
        yield* p.expect(output).toHaveAttribute("data-picked", "delete")
        yield* p.expect(output).toHaveAttribute("data-menu", "false")
      })
    ))

  test("ArrowDown on the trigger opens the menu", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.keydown(role("button", { name: "Actions" }), "ArrowDown")
        yield* p.expect(output).toHaveAttribute("data-menu", "true")
      })
    ))
})

describe("context menu", () => {
  test("the area is a named group that says Shift+F10 opens its menu", () =>
    play((p) =>
      Effect.gen(function*() {
        const area = role("group", { name: "Canvas" })
        yield* p.expect(area).toHaveAttribute("tabindex", "0")
        yield* p.expect(area).toHaveAttribute("aria-keyshortcuts", "Shift+F10")
        yield* p.keydown(area, "F10", { shift: true })
        yield* p.expect(output).toHaveAttribute("data-context", "true")
        yield* p.expect(role("menuitem", { name: "Reload" })).toHaveCount(1)
      })
    ))
})

describe("menubar", () => {
  test("the bar is a named menubar whose triggers are menu items", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("menubar", { name: "Editor" })).toHaveCount(1)
        yield* p.expect(role("menuitem", { name: "File" })).toHaveAttribute("aria-haspopup", "menu")
        yield* p.click(role("menuitem", { name: "Edit" }))
        yield* p.expect(output).toHaveAttribute("data-bar", "Edit")
      })
    ))
})

describe("toolbar", () => {
  test("a named toolbar with a group, a toggle button and a link", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("toolbar", { name: "Formatting" })).toHaveCount(1)
        yield* p.expect(role("group", { name: "Text style" })).toHaveCount(1)
        const bold = role("button", { name: "Bold" })
        yield* p.expect(bold).toHaveAttribute("aria-pressed", "false")
        yield* p.click(bold)
        yield* p.expect(bold).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(role("separator")).toHaveCount(1)
        yield* p.expect(role("link", { name: "Help" })).toHaveAttribute("tabindex", "-1")
        yield* p.focus(bold)
        yield* p.press("ArrowRight")
        yield* p.expect(role("link", { name: "Help" })).toBeFocused()
      })
    ))
})

describe("navigation", () => {
  test("NavigationMenu: a named landmark whose trigger discloses a panel of plain links", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("navigation", { name: "Main" })).toHaveCount(1)
        const trigger = role("button", { name: "Products" })
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
        yield* p.expect(role("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page")
        yield* p.click(trigger)
        yield* p.expect(output).toHaveAttribute("data-nav", "products")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(role("link", { name: "Analytics Dashboards." })).toHaveCount(1)
      })
    ))

  test("NavigationLinks: the active link is current, a disabled one has no href", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("navigation", { name: "Workspace" })).toHaveCount(1)
        yield* p.expect(role("link", { name: "Overview" })).toHaveAttribute("aria-current", "page")
        yield* p.expect(role("link", { name: "Members" })).toHaveAttribute("href", "#members")
        const billing = role("link", { name: "Billing" })
        yield* p.expect(billing).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(Locator.and(Locator.tag("a"), Locator.attr("href", "#billing"))).toHaveCount(0)
      })
    ))

  test("Breadcrumb: a landmark with an ordered list, the page current and separators hidden", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("navigation", { name: "Breadcrumb" })).toHaveCount(1)
        // The breadcrumb's and the stepper's.
        yield* p.expect(Locator.and(Locator.tag("ol"), Locator.attr("role", "list"))).toHaveCount(2)
        yield* p.expect(role("link", { name: "Home" })).toHaveAttribute("href", "#home")
        yield* p.expect(Locator.text("Reports")).toHaveAttribute("aria-current", "page")
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.attr("role", "presentation"))).toHaveAttribute("aria-hidden", "true")
      })
    ))

  test("Pagination: named pages, the current one marked, Previous named when icon-only", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("navigation", { name: "Pagination" })).toHaveCount(1)
        yield* p.expect(role("button", { name: "Page 4" })).toHaveAttribute("aria-current", "page")
        yield* p.click(role("button", { name: "Previous page" }))
        yield* p.expect(output).toHaveAttribute("data-page", "3")
        yield* p.expect(role("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page")
        yield* p.click(role("button", { name: "Next" }))
        yield* p.expect(output).toHaveAttribute("data-page", "4")
        yield* p.expect(role("link", { name: "First" })).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(Locator.and(Locator.tag("a"), Locator.attr("href", "?page=1"))).toHaveCount(0)
      })
    ))
})

describe("tabs", () => {
  test("a named tablist; one tab is a Tab stop and clicking selects", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("tablist", { name: "Project" })).toHaveCount(1)
        yield* p.expect(role("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true")
        yield* p.expect(role("tab", { name: "Activity" })).toHaveAttribute("tabindex", "-1")
        yield* p.expect(role("tabpanel", { name: "Overview" })).toHaveCount(1)
        yield* p.click(role("tab", { name: "Activity" }))
        yield* p.expect(output).toHaveAttribute("data-tab", "activity")
        yield* p.expect(role("tab", { name: "Activity" })).toHaveAttribute("aria-selected", "true")
        yield* p.focus(role("tab", { name: "Activity" }))
        yield* p.press("ArrowRight")
        yield* p.expect(role("tab", { name: "Settings" })).toBeFocused()
      })
    ))
})

describe("stepper", () => {
  test("an ordered list; the current step is marked and finished steps say so", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("list", { name: "Sign-up" })).toHaveCount(1)
        yield* p.expect(role("button", { name: "Plan" })).toHaveAttribute("aria-current", "step")
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.attr("data-status", "current"))).toHaveAttribute("aria-current", "step")
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.attr("data-status", "complete"))).toHaveCount(1)
        yield* p.click(role("button", { name: "Account" }))
        yield* p.expect(output).toHaveAttribute("data-step", "0")
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.attr("data-status", "complete"))).toHaveCount(0)
      })
    ))
})

describe("paginationRange", () => {
  test("keeps the first and last pages and at most 2 × siblings + 5 entries", () => {
    expect(paginationRange({ page: 1, total: 5 })).toEqual([1, 2, 3, 4, 5])
    expect(paginationRange({ page: 1, total: 12 })).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 12])
    expect(paginationRange({ page: 6, total: 12 })).toEqual([1, "ellipsis-start", 5, 6, 7, "ellipsis-end", 12])
    expect(paginationRange({ page: 12, total: 12 })).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12])
    expect(paginationRange({ page: 5, total: 20, siblings: 0 })).toEqual([1, "ellipsis-start", 5, "ellipsis-end", 20])
    expect(paginationRange({ page: 1, total: 0 })).toEqual([])
  })
})
