import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { PanelLeft } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"

/** One link of the sidebar. `icon` is an SVG; collapsed, the sidebar shows only it. */
export type SidebarItem<Msg = never> = {
  readonly id: string
  readonly label: string
  readonly href: string
  readonly icon?: View.Content<Msg> | undefined
  readonly badge?: string | undefined
}

/** The words the sidebar says. English by default. */
export type SidebarLabels = {
  /** Names the collapse button while the sidebar is expanded. */
  readonly collapse: string
  /** Names the collapse button while the sidebar is collapsed. */
  readonly expand: string
}

/** The English words of `Sidebar`. */
export const sidebarLabels: SidebarLabels = { collapse: "Collapse sidebar", expand: "Expand sidebar" }

/**
 * An app's main navigation down the side: titled groups of links, the
 * current page marked with `aria-current`, a header and a footer, and a
 * button that collapses it to icons. It is a `nav` landmark named by
 * `label`, so a screen reader can jump to it.
 *
 * Collapsed, each link keeps its name for screen readers and shows it as a
 * tooltip on hover, and as a label beside the link while it has keyboard
 * focus. A badge is still read with the link, and shows as a dot. It holds no state: pass `collapsed` and `current`, and apply
 * `onToggle`. On a phone, put it in the `drawer` instead.
 */
export const Sidebar = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the `nav` landmark, such as "Main". Unique on the page: the element's id is made from it. */
    readonly label: string
    /** Groups of links, in order, each with an optional title. A title also names its list; it is hidden when collapsed. */
    readonly groups: ReadonlyArray<{ readonly title?: string | undefined; readonly items: ReadonlyArray<SidebarItem<Msg>> }>
    /** The `id` of the current page's item, marked with `aria-current="page"`. */
    readonly current?: string | undefined
    /** Shows icons only, 56px wide instead of 240px. */
    readonly collapsed: boolean
    /** The message to send when the collapse button is pressed. Flip `collapsed` when it arrives. */
    readonly onToggle: Msg
    /** Shown at the top, beside the collapse button, such as the app's name. Hidden when collapsed. */
    readonly header?: View.Input<Msg> | undefined
    /** Shown at the bottom, under a rule, such as the account. Still shown when collapsed. */
    readonly footer?: View.Input<Msg> | undefined
    /** Names the button while expanded; `labels.collapse` by default. */
    readonly collapseLabel?: string | undefined
    /** Names the button while collapsed; `labels.expand` by default. */
    readonly expandLabel?: string | undefined
    /** Its words, for another language. Any left out stay English; see `sidebarLabels`. */
    readonly labels?: Partial<SidebarLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const collapsed = options.collapsed
  const labels = { ...sidebarLabels, ...options.labels }
  // Letters and digits of any script, so labels in Greek or Japanese get ids of their own; a label
  // with none, such as only symbols, is spelt out by its characters' code points.
  const slug = options.label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")
  const id = `sidebar-${slug === "" ? [...options.label].map((char) => char.codePointAt(0)?.toString(36)).join("-") : slug}`
  const links = `${id}-links`
  return h.nav
    .class(cn(
      // Layout containment makes the nav the containing block of the fixed focus
      // labels below, so they move with it as the page scrolls.
      "flex h-full flex-col gap-2 border-e bg-card p-2 text-[13px] text-card-foreground contain-layout",
      "transition-[width] motion-reduce:transition-none",
      collapsed ? "w-14" : "w-60",
      options.class
    ))
    .attrs({ "aria-label": options.label, id, "data-collapsed": String(collapsed) })
    .children(
      h.div.class(cn("flex items-center gap-2", collapsed ? "flex-col" : "justify-between")).children(
        collapsed ? "" : h.div.class("min-w-0 flex-1 px-2 font-semibold").children(options.header ?? ""),
        h.button
          .class("grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground")
          .attrs({
            type: "button",
            "aria-label": collapsed ? options.expandLabel ?? labels.expand : options.collapseLabel ?? labels.collapse,
            "aria-expanded": collapsed ? "false" : "true",
            "aria-controls": links
          })
          .on("click", () => options.onToggle)
          .children(
            Icon(h, { icon: PanelLeft, class: "size-4" })
          )
      ),
      h.div.class("grid min-h-0 flex-1 content-start gap-4 overflow-y-auto").attr("id", links).children(
        ...options.groups.map((group) =>
          h.div.class("grid gap-0.5").children(
            group.title === undefined || collapsed
              ? ""
              : h.div.class("px-2 pb-1 text-xs font-medium text-muted-foreground").children(group.title),
            h.ul.class("m-0 grid list-none gap-0.5 p-0").attrs({ role: "list", "aria-label": group.title }).children(
              ...group.items.map((item) => {
                const current = item.id === options.current
                return h.li.children(
                  h.a
                    .class(cn(
                      "group/link relative flex h-8 items-center gap-2.5 rounded-md px-2 no-underline hover:bg-accent hover:text-accent-foreground",
                      // Drawn inside the link, as the scrolling list would clip it outside.
                      "focus-visible:-outline-offset-2",
                      "[&_svg]:size-4 [&_svg]:shrink-0",
                      current && "bg-accent font-medium text-accent-foreground",
                      collapsed && "justify-center px-0"
                    ))
                    .attrs({
                      href: item.href,
                      "data-item": item.id,
                      ...(current ? { "aria-current": "page" } : {}),
                      ...(collapsed ? { title: item.label } : {})
                    })
                    .children(
                      item.icon ?? "",
                      h.span.class(collapsed ? "sr-only" : "min-w-0 flex-1 truncate").children(item.label),
                      item.badge === undefined
                        ? ""
                        : collapsed
                        ? h.span.class("contents").children(
                          h.span.class("sr-only").children(` ${item.badge}`),
                          h.span
                            .class("absolute end-2.5 top-1.5 size-1.5 rounded-full bg-brand ring-2 ring-card")
                            .attrs({ "aria-hidden": "true", "data-badge-dot": "" })
                        )
                        : h.span.class("rounded-sm bg-muted px-1.5 text-xs text-muted-foreground tabular-nums").children(item.badge),
                      // Collapsed, the name shows beside the link while it has keyboard focus, as
                      // `title` shows it on hover. `fixed` with no insets keeps the label where the
                      // link lays it out, centred on it, but out of the scrolling list's clip, as
                      // the nav is its containing block; the translate moves it past the link's
                      // end edge, which is its left edge right to left.
                      collapsed
                        ? h.span
                          .class(
                            "pointer-events-none fixed z-50 hidden translate-x-[calc(50%+28px)] rtl:-translate-x-[calc(50%+28px)] rounded-sm bg-primary px-2.5 py-1.5 " +
                              "text-xs font-medium whitespace-nowrap text-primary-foreground group-focus-visible/link:block"
                          )
                          .attrs({ "aria-hidden": "true", "data-focus-label": "" })
                          .children(item.label)
                        : ""
                    )
                )
              })
            )
          )
        )
      ),
      options.footer === undefined ? "" : h.div.class("border-t pt-2").children(options.footer)
    )
}
