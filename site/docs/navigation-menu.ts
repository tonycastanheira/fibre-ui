import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A site's main navigation where some items open a panel of links, such as Products and Resources, beside plain links such as Pricing.",
    "A marketing or documentation header with more pages than fit as a row of links, grouped under a few headings.",
    "Panels of links with a short description under each, so people can tell the pages apart before they go."
  ],
  whenNotToUse: [
    { text: "A row of plain links with no panels.", instead: "navigation-links" },
    { text: "Actions such as Rename or Delete, not pages.", instead: "menu" },
    { text: "An app's menus of commands along the top, such as File and Edit.", instead: "menubar" },
    { text: "An app's main navigation that stays on screen beside the content.", instead: "sidebar" },
    { text: "Showing where a page sits in a hierarchy.", instead: "breadcrumb" }
  ],
  usage: `
import { NavigationMenu } from "effect/ui/kit"
import {
  NavigationMenuArrow, NavigationMenuChevron, NavigationMenuItem, NavigationMenuLink, NavigationMenuList,
  NavigationMenuPanelLink, NavigationMenuPopup, NavigationMenuPortal, NavigationMenuPositioner,
  NavigationMenuRoot, NavigationMenuTrigger, NavigationMenuViewport
} from "#ui/navigation-menu"

// In the model: \`nav: Schema.NullOr(Schema.String)\`, the value of the open panel.
// In the messages: \`OpenedNav: { value: Schema.String }\` and \`ClosedNav: {}\`.
NavigationMenu(h, {
  key: "site-nav",
  props: { value: model.nav, sideOffset: 10 },
  onEmit: {
    RequestedOpen: ({ value }) => Msg.OpenedNav({ value }),
    RequestedClose: () => Msg.ClosedNav(),
    Settled: () => undefined
  },
  view: (nav) =>
    NavigationMenuRoot(h, nav, { label: "Main" }).children(
      NavigationMenuList(h, nav).children(
        NavigationMenuItem(h, nav, { key: "products" }).children(
          NavigationMenuTrigger(h, nav, { value: "products" }).children("Products", NavigationMenuChevron(h))
        ),
        NavigationMenuItem(h, nav, { key: "pricing" }).children(
          NavigationMenuLink(h, nav, { href: "/pricing" }).children("Pricing")
        )
      ),
      NavigationMenuPortal(h, nav)?.children(
        NavigationMenuPositioner(h, nav).children(
          NavigationMenuPopup(h, nav).children(
            NavigationMenuArrow(h, nav),
            NavigationMenuViewport(h, nav).children(
              h.div.key(nav.value ?? "none").class("grid w-80 gap-1 p-2").children(
                nav.value === "products" &&
                  NavigationMenuPanelLink(h, nav, { href: "/analytics" }).children(
                    h.span.children("Analytics"),
                    h.p.children("Dashboards for every team.")
                  )
              )
            )
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the triggers and links. From a trigger whose panel is open, goes into the panel; from the panel's last link, goes on past the trigger and closes the panel." },
    { keys: ["ArrowRight", "ArrowLeft"], action: "In a horizontal menu, move focus between the triggers and links, swapped in a right-to-left layout. Focus stops at each end." },
    { keys: ["ArrowDown"], action: "In a horizontal menu, opens the focused trigger's panel. Focus stays on the trigger. In a vertical menu, moves focus to the next trigger or link, and `ArrowRight` opens the panel." },
    { keys: ["Enter", "Space"], action: "On a trigger, open or close its panel. `Enter` on a link follows it." },
    { keys: ["Escape"], action: "Closes the open panel. If focus was in the panel, it goes back to the trigger." }
  ],
  accessibility: [
    "The root is a `nav` landmark named by `label`, so a screen reader lists it as \"Main, navigation\". Use a different `label` for each `nav` on the page.",
    "Each trigger is a disclosure button with `aria-expanded`, and `aria-controls` points at the panel while it's open, so a screen reader says \"Products, button, collapsed\".",
    "The panel holds ordinary links, not menu items, so screen reader users move through it as they would any links. Focus stays on the trigger when a panel opens.",
    "A link with `active: true` gets `aria-current=\"page\"`, so a screen reader says \"current page\". It's also shown with the brand wash, and should be told apart by more than colour in your design, such as a heading on the page.",
    "Triggers and top-level links show a focus ring. A focused `NavigationMenuPanelLink` is marked by the accent background only.",
    "Disabled triggers dim to 50% opacity and don't open."
  ],
  motion: "The panel fades in and grows from 95% over 150ms. Moving between triggers, the panel resizes and slides to the new trigger over 150ms, and the old content slides 2rem out the way the pointer came from as the new content comes in. Trigger and link colours change over 150ms, and the chevron turns. With `prefers-reduced-motion: reduce`, Fibre UI's stylesheet makes every change instant.",
  responsive: "The horizontal list keeps every item on one line and doesn't wrap or scroll, so on a narrow screen it runs past its container. On phones, use `orientation: \"vertical\"` in a drawer or sidebar, or a shorter list. Hover never opens a panel on touch; a tap on a trigger does. Triggers and links are 32px tall. The panel's width is set by its content, so give the panel's content a width that fits a phone.",
  aiNotes: [
    "`props.value` is required and controlled: the open trigger's `value`, or `null`. Set it from `RequestedOpen` and clear it from `RequestedClose`. `onEmit` also needs `Settled`.",
    "`label` on `NavigationMenuRoot` is required: it names the landmark.",
    "For a vertical menu, pass `orientation: \"vertical\"` both to the kit's props, for the arrow keys, and to `NavigationMenuRoot`, for the layout.",
    "`NavigationMenuPortal` returns `undefined` while no panel shows: chain with `?.children(...)`. Draw it inside the root, after the list.",
    "Draw only the open panel's content inside `NavigationMenuViewport`, chosen by `nav.value`, and key it by that value so the change animates.",
    "Every `NavigationMenuItem` needs a `key`.",
    "With `NavigationMenuArrow`, set `sideOffset: 10` to leave room for it.",
    "There are no submenus and no arrow keys inside a panel. Keep panels to a handful of links."
  ],
  related: ["navigation-links", "menubar", "menu", "sidebar", "breadcrumb"],
  options: {
    NavigationMenuRoot: {
      label: "The landmark's accessible name, set as `aria-label`, such as \"Main\".",
      orientation: "`\"horizontal\"` (the default) puts the triggers in a row; `\"vertical\"` stacks them. Pass the same value to the kit's props."
    },
    NavigationMenuItem: {
      key: "A key for the `li`, unique in the list."
    },
    NavigationMenuTrigger: {
      value: "The item's value. The kit's `value` prop names it while its panel is open.",
      disabled: "Dims the trigger and stops it opening its panel."
    },
    NavigationMenuLink: {
      href: "Where the link goes.",
      active: "Marks the page being shown, with `aria-current=\"page\"` and the brand wash."
    },
    NavigationMenuPanelLink: {
      href: "Where the link goes.",
      active: "Marks the page being shown, with `aria-current=\"page\"` and the brand wash."
    }
  }
} satisfies Doc
