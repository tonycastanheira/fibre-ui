import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One link of the sidebar. `icon` is an SVG; collapsed, the sidebar shows only it. */
export type SidebarItem<Msg = never> = {
  readonly id: string
  readonly label: string
  readonly href: string
  readonly icon?: View.Content<Msg> | undefined
  readonly badge?: string | undefined
}

/**
 * An app's main navigation down the side: titled groups of links, the
 * current page marked with `aria-current`, a header and a footer, and a
 * button that collapses it to icons. It is a `nav` landmark named by
 * `label`, so a screen reader can jump to it.
 *
 * Collapsed, each link keeps its name for screen readers and shows it as a
 * tooltip. It holds no state: pass `collapsed` and `current`, and apply
 * `onToggle`. On a phone, put it in effectcn's `drawer` instead.
 */
export const Sidebar = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly groups: ReadonlyArray<{ readonly title?: string | undefined; readonly items: ReadonlyArray<SidebarItem<Msg>> }>
    readonly current?: string | undefined
    readonly collapsed: boolean
    readonly onToggle: Msg
    readonly header?: View.Content<Msg> | undefined
    readonly footer?: View.Content<Msg> | undefined
    readonly collapseLabel?: string | undefined
    readonly expandLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const collapsed = options.collapsed
  const id = `sidebar-${options.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
  return h.nav
    .class(cn(
      "flex h-full flex-col gap-2 border-r bg-card p-2 text-[13px] text-card-foreground transition-[width]",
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
            "aria-label": collapsed ? options.expandLabel ?? "Expand sidebar" : options.collapseLabel ?? "Collapse sidebar",
            "aria-expanded": collapsed ? "false" : "true",
            "aria-controls": id
          })
          .on("click", () => options.onToggle)
          .children(
            h.svg.class("size-4").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
              h.rect.attrs({ x: "2", y: "2.5", width: "12", height: "11", rx: "2", fill: "none", stroke: "currentColor", "stroke-width": "1.5" }),
              h.path.attrs({ d: "M6 2.5v11", stroke: "currentColor", "stroke-width": "1.5" })
            )
          )
      ),
      h.div.class("grid min-h-0 flex-1 content-start gap-4 overflow-y-auto").children(
        ...options.groups.map((group) =>
          h.div.class("grid gap-0.5").children(
            group.title === undefined || collapsed
              ? ""
              : h.div.class("px-2 pb-1 text-xs font-medium text-muted-foreground").children(group.title),
            h.ul.class("m-0 grid list-none gap-0.5 p-0").attr("aria-label", group.title).children(
              ...group.items.map((item) => {
                const current = item.id === options.current
                return h.li.children(
                  h.a
                    .class(cn(
                      "flex h-8 items-center gap-2.5 rounded-md px-2 no-underline hover:bg-accent hover:text-accent-foreground",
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
                      item.badge === undefined || collapsed
                        ? ""
                        : h.span.class("rounded-sm bg-muted px-1.5 text-xs text-muted-foreground tabular-nums").children(item.badge)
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
