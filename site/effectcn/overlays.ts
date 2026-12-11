// effectcn's overlays and menus, and its navigation, live on the components
// site. The kit's popups are controlled: the app holds whether each one is
// open. Each demo that needs state is a small component of its own, so the
// state stays out of the gallery.
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  AlertDialog,
  ContextMenu,
  Dialog,
  Drawer,
  Menu,
  Menubar,
  NavigationLinks,
  NavigationMenu,
  Popover,
  PreviewCard,
  Tabs,
  Toolbar,
  Tooltip
} from "effect/ui/kit"
import { cn } from "#lib/cn"
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport
} from "#ui/alert-dialog"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "#ui/breadcrumb"
import { Button, buttonVariants } from "#ui/button"
import {
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuPositioner,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger
} from "#ui/context-menu"
import {
  DialogBackdrop,
  DialogBody,
  DialogCloseIcon,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport
} from "#ui/dialog"
import {
  DrawerBackdrop,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerPopup,
  DrawerTitle,
  DrawerViewport
} from "#ui/drawer"
import { inputVariants } from "#ui/input"
import {
  MenuCheckboxItem,
  MenuChevron,
  MenuItem,
  MenuPopup,
  MenuPositioner,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger
} from "#ui/menu"
import { MenubarRoot, MenubarTrigger } from "#ui/menubar"
import { NavigationLinksItem, NavigationLinksLink, NavigationLinksList, NavigationLinksRoot } from "#ui/navigation-links"
import {
  NavigationMenuArrow,
  NavigationMenuChevron,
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
} from "#ui/navigation-menu"
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  paginationRange
} from "#ui/pagination"
import { PopoverArrow, PopoverDescription, PopoverFooter, PopoverPopup, PopoverPositioner, PopoverTitle } from "#ui/popover"
import {
  PreviewCardArrow,
  PreviewCardLink,
  PreviewCardMeta,
  PreviewCardPopup,
  PreviewCardPositioner
} from "#ui/preview-card"
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  stepperStatus,
  StepperText,
  StepperTitle,
  StepperTrigger
} from "#ui/stepper"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"
import { ToolbarButton, ToolbarGroup, ToolbarLink, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"
import { TooltipArrow, TooltipPopup, TooltipPositioner, TooltipShortcut } from "#ui/tooltip"
import type { Entry } from "../catalogue.ts"

// What a demo says after something is chosen, read out once without moving focus.
const status = <Msg>(h: Html.H<Msg>, text: string) =>
  h.p.class("m-0 min-h-5 text-[13px] text-muted-foreground").attr("role", "status").children(text)

const column = "grid justify-items-start gap-3"

// Dialog -----------------------------------------------------------------------

const DialogMsg = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Typed: { value: Schema.String },
  Saved: {}
})

const DialogDemo = Html.component({
  name: "EffectcnDialogDemo",
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String, saved: Schema.String }),
  message: DialogMsg
}).make({
  init: () => ({ open: false, name: "Ada Lovelace", saved: "" }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Typed: ($, { value }) => ({ ...$.model, name: value }),
    Saved: ($) => ({ ...$.model, open: false, saved: `Saved: ${$.model.name}` })
  },
  view: (h, model) =>
    h.div.class(column).children(
      Dialog(h, {
        key: "ec-dialog-dialog",
        props: { open: model.open },
        onEmit: {
          RequestedOpen: () => DialogMsg.Opened({ open: true }),
          RequestedClose: () => DialogMsg.Opened({ open: false }),
          Settled: () => undefined
        },
        view: (dialog) =>
          h.div.children(
            dialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Edit profile"),
            dialog.portal(h.div)?.children(
              DialogBackdrop(h, dialog),
              DialogViewport(h, dialog).children(
                DialogPopup(h, dialog).children(
                  DialogHeader(h).children(
                    DialogTitle(h, dialog).children("Edit profile"),
                    DialogDescription(h, dialog).children("Change the name other people see.")
                  ),
                  DialogBody(h).children(
                    h.label.class("grid gap-1.5 font-medium").children(
                      "Name",
                      h.input
                        .class(inputVariants())
                        .value(model.name)
                        .on("input", ({ value }) => DialogMsg.Typed({ value }))
                    )
                  ),
                  DialogFooter(h).children(
                    dialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel"),
                    Button(h, { onPress: DialogMsg.Saved() }).children("Save")
                  ),
                  DialogCloseIcon(h, dialog)
                )
              )
            )
          )
      }),
      status(h, model.saved)
    )
})

// Alert dialog -----------------------------------------------------------------

const AlertDialogMsg = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Deleted: {}
})

const AlertDialogDemo = Html.component({
  name: "EffectcnAlertDialogDemo",
  model: Schema.Struct({ open: Schema.Boolean, deleted: Schema.Boolean }),
  message: AlertDialogMsg
}).make({
  init: () => ({ open: false, deleted: false }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Deleted: () => ({ open: false, deleted: true })
  },
  view: (h, model) =>
    h.div.class(column).children(
      AlertDialog(h, {
        key: "ec-alert-dialog-dialog",
        props: { open: model.open },
        onEmit: {
          RequestedOpen: () => AlertDialogMsg.Opened({ open: true }),
          RequestedClose: () => AlertDialogMsg.Opened({ open: false }),
          Settled: () => undefined
        },
        view: (alertDialog) =>
          h.div.children(
            alertDialog.trigger(h.button.class(buttonVariants({ variant: "destructive" }))).children("Delete project"),
            alertDialog.portal(h.div)?.children(
              AlertDialogBackdrop(h, alertDialog),
              AlertDialogViewport(h, alertDialog).children(
                AlertDialogPopup(h, alertDialog).children(
                  AlertDialogHeader(h).children(
                    AlertDialogTitle(h, alertDialog).children("Delete this project?"),
                    AlertDialogDescription(h, alertDialog).children(
                      "Its pages and files go too. You can't undo this."
                    )
                  ),
                  AlertDialogFooter(h).children(
                    alertDialog.initialFocus(
                      alertDialog.close(h.button.class(buttonVariants({ variant: "outline" })))
                    ).children("Cancel"),
                    Button(h, { variant: "destructive", onPress: AlertDialogMsg.Deleted() }).children("Delete")
                  )
                )
              )
            )
          )
      }),
      status(h, model.deleted ? "Project deleted." : "")
    )
})

// Drawer -----------------------------------------------------------------------

const DrawerMsg = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const DrawerDemo = Html.component({
  name: "EffectcnDrawerDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: DrawerMsg
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Drawer(h, {
      key: "ec-drawer-drawer",
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => DrawerMsg.Opened({ open: true }),
        RequestedClose: () => DrawerMsg.Opened({ open: false }),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.children(
          drawer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Open sheet"),
          drawer.portal(h.div)?.children(
            DrawerBackdrop(h, drawer),
            DrawerViewport(h, drawer).children(
              DrawerPopup(h, drawer).children(
                DrawerHandle(h),
                DrawerContent(h).children(
                  DrawerHeader(h).children(
                    DrawerTitle(h, drawer).children("Move goal"),
                    DrawerDescription(h, drawer).children("Set your daily activity goal. Swipe down or press Escape to close.")
                  ),
                  h.p.class("m-0 text-center text-4xl font-semibold tabular-nums").children("350 kcal"),
                  DrawerFooter(h).children(
                    drawer.close(h.button.class(buttonVariants({ class: "w-full" }))).children("Done")
                  )
                )
              )
            )
          )
        )
    })
})

// Popover ----------------------------------------------------------------------

const PopoverMsg = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const PopoverDemo = Html.component({
  name: "EffectcnPopoverDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: PopoverMsg
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Popover(h, {
      key: "ec-popover-popover",
      props: { open: model.open, sideOffset: 12 },
      onEmit: {
        RequestedOpen: () => PopoverMsg.Opened({ open: true }),
        RequestedClose: () => PopoverMsg.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          popover.trigger({ element: h.button.class(buttonVariants({ variant: "outline" })) }).children("Notifications"),
          popover.portal(h.div)?.children(
            PopoverPositioner(h, popover).children(
              PopoverPopup(h, popover).children(
                PopoverArrow(h, popover),
                PopoverTitle(h, popover).children("Notifications"),
                PopoverDescription(h, popover).children("You're all caught up. New replies show here."),
                PopoverFooter(h).children(
                  popover.close(h.button.class(buttonVariants({ variant: "outline", size: "sm" }))).children("Close")
                )
              )
            )
          )
        )
    })
})

// Tooltip ----------------------------------------------------------------------

const TooltipMsg = UiSchema.TaggedEnum({
  Opened: { tool: Schema.String },
  Closed: { tool: Schema.String }
})

const tools = [
  { value: "bold", label: "Bold", mark: "B", keys: "⌘B", class: "font-bold" },
  { value: "italic", label: "Italic", mark: "I", keys: "⌘I", class: "italic" }
] as const

const TooltipDemo = Html.component({
  name: "EffectcnTooltipDemo",
  model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
  message: TooltipMsg
}).make({
  init: () => ({ open: null }),
  update: {
    Opened: (_, { tool }) => ({ open: tool }),
    Closed: ($, { tool }) => ($.model.open === tool ? { open: null } : $.model)
  },
  view: (h, model) =>
    h.div.class("flex gap-2").children(
      ...tools.map((tool) =>
        Tooltip(h, {
          key: `ec-tooltip-${tool.value}`,
          props: { open: model.open === tool.value, sideOffset: 8 },
          onEmit: {
            RequestedOpen: () => TooltipMsg.Opened({ tool: tool.value }),
            RequestedClose: () => TooltipMsg.Closed({ tool: tool.value })
          },
          view: (tooltip) =>
            h.div.children(
              tooltip.trigger(
                h.button
                  .class(buttonVariants({ variant: "outline", size: "icon", class: tool.class }))
                  .attrs({ type: "button", "aria-label": tool.label })
              ).children(tool.mark),
              TooltipPositioner(h, tooltip).children(
                TooltipPopup(h, tooltip).children(
                  TooltipArrow(h, tooltip),
                  tool.label,
                  TooltipShortcut(h).children(tool.keys)
                )
              )
            )
        })
      )
    )
})

// Preview card -----------------------------------------------------------------

const PreviewCardMsg = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const PreviewCardDemo = Html.component({
  name: "EffectcnPreviewCardDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: PreviewCardMsg
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    PreviewCard(h, {
      key: "ec-preview-card-card",
      props: { open: model.open, sideOffset: 10 },
      onEmit: {
        RequestedOpen: () => PreviewCardMsg.Opened({ open: true }),
        RequestedClose: () => PreviewCardMsg.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (previewCard) =>
        h.div.children(
          h.p.class("m-0 max-w-sm text-[13px] leading-relaxed text-muted-foreground").children(
            "The components are built on ",
            PreviewCardLink(h, previewCard, { href: "#demo" }).children("Effect UI"),
            ", which owns focus, keys and ARIA for them."
          ),
          previewCard.portal(h.div)?.children(
            PreviewCardPositioner(h, previewCard).children(
              PreviewCardPopup(h, previewCard).children(
                PreviewCardArrow(h, previewCard),
                h.strong.class("text-sm").children("Effect UI"),
                h.p.children("Headless components for Effect apps: the kit draws behaviour, you draw the look."),
                PreviewCardMeta(h).children("effect/ui/kit")
              )
            )
          )
        )
    })
})

// Menu -------------------------------------------------------------------------

const MenuMsg = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { value: Schema.String, checked: Schema.optional(Schema.Boolean) }
})

const menuItems = [
  { value: "rename", label: "Rename" },
  { value: "duplicate", label: "Duplicate" },
  { value: "hidden", label: "Show hidden files" },
  { value: "delete", label: "Delete" }
] as const

const labelOf = (items: ReadonlyArray<{ readonly value: string; readonly label: string }>, value: string) =>
  items.find((item) => item.value === value)?.label ?? value

const MenuDemo = Html.component({
  name: "EffectcnMenuDemo",
  model: Schema.Struct({ open: Schema.Boolean, hidden: Schema.Boolean, chose: Schema.String }),
  message: MenuMsg
}).make({
  init: () => ({ open: false, hidden: false, chose: "" }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Picked: ($, { checked, value }) =>
      value === "hidden"
        ? { ...$.model, hidden: checked === true, chose: checked === true ? "Hidden files shown" : "Hidden files hidden" }
        : { ...$.model, chose: `Chose: ${labelOf(menuItems, value)}` }
  },
  view: (h, model) =>
    h.div.class(column).children(
      Menu(h, {
        key: "ec-menu-menu",
        props: {
          open: model.open,
          sideOffset: 6,
          items: menuItems.map((item) => item.value === "hidden" ? { ...item, checked: model.hidden } : item)
        },
        onEmit: {
          RequestedOpen: () => MenuMsg.Opened({ open: true }),
          RequestedClose: () => MenuMsg.Opened({ open: false }),
          Picked: ({ checked, value }) => MenuMsg.Picked({ value, checked }),
          Highlighted: () => undefined,
          RequestedQuery: () => undefined,
          Settled: () => undefined
        },
        view: (menu) =>
          h.div.children(
            MenuTrigger(h, menu).children("Actions", MenuChevron(h)),
            MenuPositioner(h, menu).children(
              MenuPopup(h, menu).children(
                MenuItem(h, menu, { value: "rename" }).children("Rename", MenuShortcut(h).children("F2")),
                MenuItem(h, menu, { value: "duplicate" }).children("Duplicate", MenuShortcut(h).children("⌘D")),
                MenuSeparator(h, menu),
                MenuCheckboxItem(h, menu, { value: "hidden", closeOnClick: false }).children("Show hidden files"),
                MenuSeparator(h, menu),
                MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")
              )
            )
          )
      }),
      status(h, model.chose)
    )
})

// Context menu -----------------------------------------------------------------

const ContextMenuMsg = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { value: Schema.String }
})

const contextItems = [
  { value: "back", label: "Back" },
  { value: "reload", label: "Reload" },
  { value: "save", label: "Save as" },
  { value: "inspect", label: "Inspect" }
] as const

const ContextMenuDemo = Html.component({
  name: "EffectcnContextMenuDemo",
  model: Schema.Struct({ open: Schema.Boolean, chose: Schema.String }),
  message: ContextMenuMsg
}).make({
  init: () => ({ open: false, chose: "" }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Picked: ($, { value }) => ({ ...$.model, chose: `Chose: ${labelOf(contextItems, value)}` })
  },
  view: (h, model) =>
    h.div.class(cn(column, "w-full max-w-sm")).children(
      ContextMenu(h, {
        key: "ec-context-menu-menu",
        props: { open: model.open, items: contextItems },
        onEmit: {
          RequestedOpen: () => ContextMenuMsg.Opened({ open: true }),
          RequestedClose: () => ContextMenuMsg.Opened({ open: false }),
          Picked: ({ value }) => ContextMenuMsg.Picked({ value }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (contextMenu) =>
          h.div.class("w-full").children(
            ContextMenuTrigger(h, contextMenu, {
              class: "grid h-32 w-full place-items-center rounded-lg border border-dashed px-4 text-center text-[13px] " +
                "text-muted-foreground"
            })
              .attr("aria-label", "Page area with a context menu")
              .children("Right-click here, or focus it and press Shift+F10"),
            ContextMenuPositioner(h, contextMenu).children(
              ContextMenuPopup(h, contextMenu).children(
                ContextMenuItem(h, contextMenu, { value: "back" }).children("Back", ContextMenuShortcut(h).children("⌘[")),
                ContextMenuItem(h, contextMenu, { value: "reload" }).children("Reload", ContextMenuShortcut(h).children("⌘R")),
                ContextMenuSeparator(h, contextMenu),
                ContextMenuItem(h, contextMenu, { value: "save" }).children("Save as…"),
                ContextMenuItem(h, contextMenu, { value: "inspect" }).children("Inspect")
              )
            )
          )
      }),
      status(h, model.chose)
    )
})

// Menubar ----------------------------------------------------------------------

const MenubarMsg = UiSchema.TaggedEnum({
  Opened: { menu: Schema.String },
  Closed: { menu: Schema.String },
  Picked: { menu: Schema.String, value: Schema.String }
})

const menubarMenus = [
  { name: "File", items: [{ value: "new", label: "New file" }, { value: "open", label: "Open…" }, { value: "save", label: "Save" }] },
  { name: "Edit", items: [{ value: "undo", label: "Undo" }, { value: "redo", label: "Redo" }, { value: "find", label: "Find" }] },
  { name: "View", items: [{ value: "zoom-in", label: "Zoom in" }, { value: "zoom-out", label: "Zoom out" }] }
] as const

const MenubarDemo = Html.component({
  name: "EffectcnMenubarDemo",
  model: Schema.Struct({ open: Schema.NullOr(Schema.String), chose: Schema.String }),
  message: MenubarMsg
}).make({
  init: () => ({ open: null, chose: "" }),
  update: {
    Opened: ($, { menu }) => ({ ...$.model, open: menu }),
    Closed: ($, { menu }) => ($.model.open === menu ? { ...$.model, open: null } : $.model),
    Picked: ($, { menu, value }) => {
      const items = menubarMenus.find((each) => each.name === menu)?.items ?? []
      return { ...$.model, chose: `Chose: ${menu} › ${labelOf(items, value)}` }
    }
  },
  view: (h, model) =>
    h.div.class(column).children(
      Menubar(h, {
        key: "ec-menubar-bar",
        props: {},
        view: (menubar) =>
          MenubarRoot(h, menubar, { label: "Editor" }).children(
            ...menubarMenus.map(({ items, name }) =>
              Menu(h, {
                key: `ec-menubar-${name}`,
                props: { open: model.open === name, items, sideOffset: 6 },
                onEmit: {
                  RequestedOpen: () => MenubarMsg.Opened({ menu: name }),
                  RequestedClose: () => MenubarMsg.Closed({ menu: name }),
                  Picked: ({ value }) => MenubarMsg.Picked({ menu: name, value }),
                  Highlighted: () => undefined,
                  RequestedQuery: () => undefined,
                  Settled: () => undefined
                },
                view: (menu) =>
                  h.div.children(
                    MenubarTrigger(h, menu).children(name),
                    MenuPositioner(h, menu).children(
                      MenuPopup(h, menu).children(
                        ...items.map((item) => MenuItem(h, menu, { value: item.value }).children(item.label))
                      )
                    )
                  )
              })
            )
          )
      }),
      status(h, model.chose)
    )
})

// Toolbar ----------------------------------------------------------------------

const ToolbarMsg = UiSchema.TaggedEnum({ Toggled: { value: Schema.String } })

const marks = [
  { value: "bold", label: "Bold", mark: "B", class: "font-bold" },
  { value: "italic", label: "Italic", mark: "I", class: "italic" },
  { value: "underline", label: "Underline", mark: "U", class: "underline" }
] as const

const ToolbarDemo = Html.component({
  name: "EffectcnToolbarDemo",
  model: Schema.Struct({ on: Schema.Array(Schema.String) }),
  message: ToolbarMsg
}).make({
  init: () => ({ on: ["bold"] }),
  update: {
    Toggled: ($, { value }) => ({
      on: $.model.on.includes(value) ? $.model.on.filter((each) => each !== value) : [...$.model.on, value]
    })
  },
  view: (h, model) =>
    h.div.class(column).children(
      Toolbar(h, {
        key: "ec-toolbar-toolbar",
        props: {
          items: [...marks.map(({ value }) => ({ value, group: "marks" })), { value: "help" }],
          groups: [{ value: "marks" }]
        },
        view: (toolbar) =>
          ToolbarRoot(h, toolbar, { label: "Formatting" }).children(
            ToolbarGroup(h, toolbar, { value: "marks", label: "Text style" }).children(
              ...marks.map((mark) => {
                const pressed = model.on.includes(mark.value)
                return ToolbarButton(h, toolbar, { value: mark.value, label: mark.label, class: mark.class })
                  .attrs({ "aria-pressed": pressed ? "true" : "false", "data-pressed": pressed ? "" : undefined })
                  .on("click", ToolbarMsg.Toggled({ value: mark.value }))
                  .children(mark.mark)
              })
            ),
            ToolbarSeparator(h, toolbar),
            ToolbarLink(h, toolbar, { value: "help", href: "#demo" }).children("Help")
          )
      }),
      status(
        h,
        model.on.length === 0
          ? "Plain text"
          : marks.filter((mark) => model.on.includes(mark.value)).map((mark) => mark.label).join(", ")
      )
    )
})

// Navigation menu --------------------------------------------------------------

const NavigationMenuMsg = UiSchema.TaggedEnum({
  Opened: { value: Schema.String },
  Closed: {}
})

const panels = {
  products: [
    { title: "Analytics", about: "See who uses what, and when." },
    { title: "Automations", about: "Run the dull steps for you." },
    { title: "Reports", about: "Weekly figures, in your inbox." }
  ],
  resources: [
    { title: "Guides", about: "Set up a workspace step by step." },
    { title: "Changelog", about: "What shipped this month." }
  ]
} as const

const NavigationMenuDemo = Html.component({
  name: "EffectcnNavigationMenuDemo",
  model: Schema.Struct({ nav: Schema.NullOr(Schema.String) }),
  message: NavigationMenuMsg
}).make({
  init: () => ({ nav: null }),
  update: {
    Opened: (_, { value }) => ({ nav: value }),
    Closed: () => ({ nav: null })
  },
  view: (h, model) =>
    NavigationMenu(h, {
      key: "ec-navigation-menu-nav",
      props: { value: model.nav, sideOffset: 10 },
      onEmit: {
        RequestedOpen: ({ value }) => NavigationMenuMsg.Opened({ value }),
        RequestedClose: () => NavigationMenuMsg.Closed(),
        Settled: () => undefined
      },
      view: (navigationMenu) => {
        const open = navigationMenu.value === "products" ? panels.products : navigationMenu.value === "resources" ? panels.resources : []
        return NavigationMenuRoot(h, navigationMenu, { label: "Product" }).children(
          NavigationMenuList(h, navigationMenu).children(
            NavigationMenuItem(h, navigationMenu, { key: "ec-navigation-menu-products" }).children(
              NavigationMenuTrigger(h, navigationMenu, { value: "products" }).children("Products", NavigationMenuChevron(h))
            ),
            NavigationMenuItem(h, navigationMenu, { key: "ec-navigation-menu-resources" }).children(
              NavigationMenuTrigger(h, navigationMenu, { value: "resources" }).children("Resources", NavigationMenuChevron(h))
            ),
            NavigationMenuItem(h, navigationMenu, { key: "ec-navigation-menu-pricing" }).children(
              NavigationMenuLink(h, navigationMenu, { href: "#demo" }).children("Pricing")
            )
          ),
          NavigationMenuPortal(h, navigationMenu)?.children(
            NavigationMenuPositioner(h, navigationMenu).children(
              NavigationMenuPopup(h, navigationMenu).children(
                NavigationMenuArrow(h, navigationMenu),
                NavigationMenuViewport(h, navigationMenu).children(
                  h.div.key(navigationMenu.value ?? "none").class("grid w-80 gap-1 p-2").children(
                    ...open.map((link) =>
                      NavigationMenuPanelLink(h, navigationMenu, { href: "#demo" }).children(
                        h.span.children(link.title),
                        h.p.children(link.about)
                      )
                    )
                  )
                )
              )
            )
          )
        )
      }
    })
})

// Navigation links -------------------------------------------------------------

const NavigationLinksMsg = UiSchema.TaggedEnum({ Went: { page: Schema.String } })

const pages = ["Overview", "Projects", "Members", "Settings"] as const

const NavigationLinksDemo = Html.component({
  name: "EffectcnNavigationLinksDemo",
  model: Schema.Struct({ page: Schema.String }),
  message: NavigationLinksMsg
}).make({
  init: () => ({ page: "Overview" }),
  update: { Went: (_, { page }) => ({ page }) },
  view: (h, model) =>
    NavigationLinks(h, {
      key: "ec-navigation-links-nav",
      view: (navigationLinks) =>
        NavigationLinksRoot(h, navigationLinks, { label: "Workspace" }).children(
          NavigationLinksList(h, navigationLinks).children(
            ...pages.map((page) =>
              NavigationLinksItem(h, navigationLinks, { key: `ec-navigation-links-${page}` }).children(
                NavigationLinksLink(h, navigationLinks, { href: "#demo", active: page === model.page })
                  .on("click", NavigationLinksMsg.Went({ page }))
                  .children(page)
              )
            )
          )
        )
    })
})

// Pagination -------------------------------------------------------------------

const PaginationMsg = UiSchema.TaggedEnum({ Went: { page: Schema.Number } })

const pageCount = 12

const PaginationDemo = Html.component({
  name: "EffectcnPaginationDemo",
  model: Schema.Struct({ page: Schema.Number }),
  message: PaginationMsg
}).make({
  init: () => ({ page: 4 }),
  update: { Went: (_, { page }) => ({ page: Math.min(pageCount, Math.max(1, page)) }) },
  view: (h, model) =>
    h.div.class(column).children(
      Pagination(h).children(
        PaginationContent(h).children(
          PaginationItem(h).children(
            PaginationPrevious(h)
              .attr("disabled", model.page === 1 ? "" : undefined)
              .on("click", PaginationMsg.Went({ page: model.page - 1 }))
              .children("Previous")
          ),
          ...paginationRange(model.page, pageCount).map((entry) =>
            PaginationItem(h).children(
              typeof entry === "number"
                ? PaginationButton(h, { active: entry === model.page })
                  .attr("aria-label", `Page ${entry}`)
                  .on("click", PaginationMsg.Went({ page: entry }))
                  .children(String(entry))
                : PaginationEllipsis(h)
            )
          ),
          PaginationItem(h).children(
            PaginationNext(h)
              .attr("disabled", model.page === pageCount ? "" : undefined)
              .on("click", PaginationMsg.Went({ page: model.page + 1 }))
              .children("Next")
          )
        )
      ),
      status(h, `Page ${model.page} of ${pageCount}`)
    )
})

// Tabs -------------------------------------------------------------------------

const TabsMsg = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const tabs = [
  { value: "overview", label: "Overview", body: "Twelve projects, three due this week." },
  { value: "activity", label: "Activity", body: "Sam closed four issues today." },
  { value: "settings", label: "Settings", body: "The workspace is private to its members." }
] as const

const TabsDemo = Html.component({
  name: "EffectcnTabsDemo",
  model: Schema.Struct({ tab: Schema.String }),
  message: TabsMsg
}).make({
  init: () => ({ tab: "overview" }),
  update: { Selected: (_, { value }) => ({ tab: value }) },
  view: (h, model) =>
    Tabs(h, {
      key: "ec-tabs-tabs",
      props: { value: model.tab, tabs: tabs.map(({ value }) => ({ value })) },
      onEmit: { Selected: ({ value }) => TabsMsg.Selected({ value }) },
      view: (parts) =>
        TabsRoot(h, parts, { class: "max-w-md" }).children(
          TabsList(h, parts).children(
            ...tabs.map((tab) => TabsTab(h, parts, { value: tab.value }).children(tab.label)),
            TabsIndicator(h, parts)
          ),
          ...tabs.map((tab) =>
            TabsPanel(h, parts, { value: tab.value })?.children(h.p.class("m-0 text-muted-foreground").children(tab.body))
          )
        )
    })
})

// Stepper ----------------------------------------------------------------------

const StepperMsg = UiSchema.TaggedEnum({ Went: { step: Schema.Number } })

const steps = [
  { title: "Account", about: "Your name and email" },
  { title: "Plan", about: "Pick a plan" },
  { title: "Payment", about: "Add a card" },
  { title: "Review", about: "Check and confirm" }
] as const

const StepperDemo = Html.component({
  name: "EffectcnStepperDemo",
  model: Schema.Struct({ step: Schema.Number }),
  message: StepperMsg
}).make({
  init: () => ({ step: 1 }),
  update: { Went: (_, { step }) => ({ step: Math.min(steps.length - 1, Math.max(0, step)) }) },
  view: (h, model) =>
    h.div.class("grid w-full gap-6").children(
      Stepper(h).attr("aria-label", "Sign-up").children(
        ...steps.map((step, index) =>
          StepperItem(h, { status: stepperStatus(index, model.step) }).children(
            StepperTrigger(h, { current: index === model.step })
              .attr("disabled", index > model.step ? "" : undefined)
              .on("click", StepperMsg.Went({ step: index }))
              .children(
                StepperIndicator(h, { step: index + 1 }),
                StepperText(h).children(
                  StepperTitle(h).children(step.title),
                  StepperDescription(h).children(step.about)
                )
              ),
            StepperSeparator(h)
          )
        )
      ),
      h.div.class("flex gap-2").children(
        Button(h, { variant: "outline", onPress: StepperMsg.Went({ step: model.step - 1 }) })
          .attr("disabled", model.step === 0 ? "" : undefined)
          .children("Back"),
        Button(h, { onPress: StepperMsg.Went({ step: model.step + 1 }) })
          .attr("disabled", model.step === steps.length - 1 ? "" : undefined)
          .children("Next")
      )
    )
})

// Breadcrumb (no state) --------------------------------------------------------

const breadcrumbDemo = <Msg>(h: Html.H<Msg>) =>
  Breadcrumb(h, { label: "Example path" }).children(
    BreadcrumbList(h).children(
      BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#demo" }).children("Home")),
      BreadcrumbSeparator(h),
      BreadcrumbItem(h).children(BreadcrumbEllipsis(h)),
      BreadcrumbSeparator(h),
      BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#demo" }).children("Components")),
      BreadcrumbSeparator(h),
      BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
    )
  )

// The entries ------------------------------------------------------------------

export const overlayEntries = <Msg>(h: Html.H<Msg>): ReadonlyArray<Entry<Msg>> => [
  {
    name: "dialog",
    title: "Dialog",
    about: "A window over the page: focus goes in, Escape closes it, and focus comes back.",
    group: "overlays",
    source: "effectcn",
    children: [DialogDemo(h, { key: "ec-dialog-demo" })]
  },
  {
    name: "alert-dialog",
    title: "Alert dialog",
    about: "A dialog that asks before something can't be undone: focus starts on Cancel, and a press outside doesn't close it.",
    group: "overlays",
    source: "effectcn",
    children: [AlertDialogDemo(h, { key: "ec-alert-dialog-demo" })]
  },
  {
    name: "drawer",
    title: "Drawer",
    about: "A panel that slides in from an edge: it is a dialog to a screen reader, and Escape or a swipe closes it.",
    group: "overlays",
    source: "effectcn",
    children: [DrawerDemo(h, { key: "ec-drawer-demo" })]
  },
  {
    name: "popover",
    title: "Popover",
    about: "A small panel next to its button: the button says it is open, Escape closes it, and focus goes back.",
    group: "overlays",
    source: "effectcn",
    children: [PopoverDemo(h, { key: "ec-popover-demo" })]
  },
  {
    name: "tooltip",
    title: "Tooltip",
    about: "A short label that shows on hover or keyboard focus, read out as the control's description; Escape hides it.",
    group: "overlays",
    source: "effectcn",
    children: [TooltipDemo(h, { key: "ec-tooltip-demo" })]
  },
  {
    name: "preview-card",
    title: "Preview card",
    about: "A card that previews a link on hover or focus; the link still works as a link, so nothing is hidden behind it.",
    group: "overlays",
    source: "effectcn",
    children: [PreviewCardDemo(h, { key: "ec-preview-card-demo" })]
  },
  {
    name: "menu",
    title: "Menu",
    about: "A list of actions behind a button: the arrow keys move, typing jumps to an item, Enter picks, Escape closes.",
    group: "overlays",
    source: "effectcn",
    children: [MenuDemo(h, { key: "ec-menu-demo" })]
  },
  {
    name: "context-menu",
    title: "Context menu",
    about: "A menu that opens at the pointer on a right click or long press, and from the keyboard with Shift+F10.",
    group: "overlays",
    source: "effectcn",
    children: [ContextMenuDemo(h, { key: "ec-context-menu-demo" })]
  },
  {
    name: "menubar",
    title: "Menubar",
    about: "A row of menus, like a desktop app's: one Tab stop, the arrow keys move between menus and through their items.",
    group: "overlays",
    source: "effectcn",
    children: [MenubarDemo(h, { key: "ec-menubar-demo" })]
  },
  {
    name: "toolbar",
    title: "Toolbar",
    about: "A labelled row of controls with one Tab stop: the arrow keys move along it, and toggles say whether they're pressed.",
    group: "overlays",
    source: "effectcn",
    children: [ToolbarDemo(h, { key: "ec-toolbar-demo" })]
  },
  {
    name: "navigation-menu",
    title: "Navigation menu",
    about: "A site's main links, some opening a panel of links: the buttons say if they're open, and Escape closes the panel.",
    group: "navigation",
    source: "effectcn",
    wide: true,
    children: [NavigationMenuDemo(h, { key: "ec-navigation-menu-demo" })]
  },
  {
    name: "navigation-links",
    title: "Navigation links",
    about: "A labelled list of links that marks the page you're on, so a screen reader says \"current page\".",
    group: "navigation",
    source: "effectcn",
    children: [NavigationLinksDemo(h, { key: "ec-navigation-links-demo" })]
  },
  {
    name: "breadcrumb",
    title: "Breadcrumb",
    about: "The trail of pages above this one, as a labelled list of links; the last item is the current page.",
    group: "navigation",
    source: "effectcn",
    children: [breadcrumbDemo(h)]
  },
  {
    name: "pagination",
    title: "Pagination",
    about: "Buttons for moving between pages of results: the current page is marked, and the ends can't be passed.",
    group: "navigation",
    source: "effectcn",
    children: [PaginationDemo(h, { key: "ec-pagination-demo" })]
  },
  {
    name: "tabs",
    title: "Tabs",
    about: "Panels of content behind a row of tabs: one Tab stop, the arrow keys move between tabs, and each panel is named by its tab.",
    group: "navigation",
    source: "effectcn",
    children: [TabsDemo(h, { key: "ec-tabs-demo" })]
  },
  {
    name: "stepper",
    title: "Stepper",
    about: "The steps of a task in order, as a list: each says if it's done, and the current one is marked for screen readers.",
    group: "navigation",
    source: "effectcn",
    wide: true,
    children: [StepperDemo(h, { key: "ec-stepper-demo" })]
  }
]
