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
    "A link with `active: true` gets `aria-current=\"page\"`, so a screen reader says \"current page\". In the list it is drawn bolder with a brand bar under it; in a panel, with the brand wash and a brand bar at its start. Neither rests on colour alone.",
    "Triggers, top-level links and panel links all show the base 2px focus outline; on a panel link it is drawn just inside the link, so the panel doesn't clip it.",
    "Disabled triggers dim to 50% opacity and don't open. The open trigger keeps the accent fill. In a horizontal menu its chevron turns over; in a vertical one it points to the panel beside it, mirrored in a right-to-left layout."
  ],
  motion: "The panel fades in and grows from 97% over the theme's fast duration (150ms by default), and leaves the same way. Moving between triggers, the panel eases to the new content's size, and the old content fades out as the new fades in, over the same duration. Trigger and link colours change, and in a horizontal menu the chevron turns. With `prefers-reduced-motion: reduce`, nothing moves.",
  responsive: "The horizontal list wraps onto another line when it is wider than its container, so it never runs past it. On phones, a vertical list, `orientation: \"vertical\"`, in a drawer or sidebar often reads better. Hover never opens a panel on touch; a tap on a trigger does. Triggers and links are 34px tall. The panel's width is set by its content but never wider than the screen less 1rem, and it scrolls when taller than the room below the trigger; give the panel's content a width that fits a phone.",
  aiNotes: [
    "It has no words of its own, so there is no `labels` option: the landmark's `label`, the triggers and the panels are yours.",
    "`props.value` is required and controlled: the open trigger's `value`, or `null`. Set it from `RequestedOpen` and clear it from `RequestedClose`. `onEmit` also needs `Settled`.",
    "`label` on `NavigationMenuRoot` is required: it names the landmark.",
    "For a vertical menu, pass `orientation: \"vertical\"` both to the kit's props, for the arrow keys, and to `NavigationMenuRoot`, for the layout, and `side: \"inline-end\"` to the kit's props, so the panel opens beside the list where `NavigationMenuChevron` and `NavigationMenuArrow` point.",
    "`NavigationMenuPortal` returns `undefined` while no panel shows: chain with `?.children(...)`. Draw it inside the root, after the list.",
    "Draw only the open panel's content inside `NavigationMenuViewport`, chosen by `nav.value`, and key it by that value so the change animates.",
    "Every `NavigationMenuItem` needs a `key`.",
    "With `NavigationMenuArrow`, set `sideOffset: 10` to leave room for it.",
    "There are no submenus and no arrow keys inside a panel. Keep panels to a handful of links."
  ],
  related: ["navigation-links", "menubar", "menu", "sidebar", "breadcrumb"]
} satisfies Doc
