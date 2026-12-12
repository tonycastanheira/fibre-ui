import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Tabs } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Tabs` hands to `view`. */
export type TabsParts = Component.Headless.Parts<typeof Tabs>

/** `underline` marks the active tab with a brand line under it; `segmented` raises it on a muted track. */
export type TabsVariant = "underline" | "segmented"

/** Around the list and the panels: the list above them, or beside them when the tabs are vertical. */
export const TabsRoot = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: { readonly class?: string | undefined } = {}
) => tabs.root(h.div.class(cn("flex min-w-0 flex-col gap-3 data-[orientation=vertical]:flex-row", options.class)))

/**
 * The row of tabs. When the tabs are wider than their container, the row
 * scrolls sideways instead of running past it. Name it with an
 * `aria-label` when no heading says what the tabs are for.
 */
export const TabsList = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: {
    readonly class?: string | undefined
    /** `underline` or `segmented`. `underline` by default. */
    readonly variant?: TabsVariant | undefined
    /** Stretches the list to its container's width and shares it evenly among the tabs. */
    readonly fill?: boolean | undefined
  } = {}
) => {
  const variant = options.variant ?? "underline"
  return tabs.list(
    h.div.attr("data-variant", variant).class(cn(
      "group/tabs-list relative flex max-w-full min-w-0 shrink-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin] " +
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:overflow-x-visible data-[orientation=vertical]:overflow-y-auto",
      variant === "underline"
        ? "w-fit items-end gap-1 border-b data-[orientation=vertical]:w-44 data-[orientation=vertical]:items-stretch " +
          "data-[orientation=vertical]:border-e data-[orientation=vertical]:border-b-0"
        : "w-fit items-center gap-0.5 rounded-md border bg-muted p-0.5 data-[orientation=vertical]:items-stretch",
      options.fill === true && "w-full [&>[role=tab]]:flex-1",
      options.class
    ))
  )
}

const tabClass =
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 px-3 text-[13px] font-medium whitespace-nowrap " +
  "text-muted-foreground no-underline outline-offset-[-2px] transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
  "hover:text-foreground data-[active]:text-foreground data-[disabled]:opacity-50 data-[disabled]:hover:text-muted-foreground " +
  "data-[orientation=vertical]:justify-start [&_svg]:size-4 [&_svg]:shrink-0 " +
  // The list's variant sets the shape.
  "group-data-[variant=underline]/tabs-list:h-9 " +
  "group-data-[variant=segmented]/tabs-list:h-7 group-data-[variant=segmented]/tabs-list:rounded-sm " +
  "group-data-[variant=segmented]/tabs-list:px-2.5 group-data-[variant=segmented]/tabs-list:data-[active]:bg-background " +
  "group-data-[variant=segmented]/tabs-list:data-[active]:shadow-sm"

/** A tab that shows its panel. Only the active tab is a Tab stop; the arrow keys move between tabs. */
export const TabsTab = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: {
    readonly class?: string | undefined
    /** The value of this tab's entry in the kit's `tabs` prop. */
    readonly value: string
  }
) => tabs.tab({ element: h.button.class(cn(tabClass, options.class)), value: options.value })

/**
 * A tab that is a link, for tabs with their own address. A click, `Enter`
 * or `Space` follow `href`, unless `follow` is `false`: then it is drawn
 * without its `href`, and they only activate the tab.
 */
export const TabsLink = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: {
    readonly class?: string | undefined
    /** The value of this tab's entry in the kit's `tabs` prop. */
    readonly value: string
    /** Where the link goes. */
    readonly href: string
    /** `false` keeps the address: the link has no `href`, and the tab only activates. `true` by default. */
    readonly follow?: boolean | undefined
  }
) =>
  // The kit sets the tab's own click handler, so a handler here would be
  // replaced. Without `href` there is nothing to follow, and the kit clicks
  // a link with none on `Enter` and `Space` itself.
  tabs.tab({
    element: h.a.attr("href", options.follow === false ? undefined : options.href).class(cn(tabClass, options.class)),
    value: options.value
  })

/**
 * The underline's brand line, which slides and stretches to the active tab.
 * Put it inside `TabsList`, after the tabs. A segmented list raises the
 * active tab itself, so this draws nothing there.
 */
export const TabsIndicator = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: { readonly class?: string | undefined } = {}
) =>
  tabs.indicator(h.span.class(cn(
    "pointer-events-none absolute rounded-full bg-brand transition-[left,top,width,height] duration-(--duration-slow) ease-standard " +
      "motion-reduce:transition-none group-data-[variant=segmented]/tabs-list:hidden " +
      "data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:left-(--active-tab-left) " +
      "data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-(--active-tab-width) " +
      "data-[orientation=vertical]:end-0 data-[orientation=vertical]:top-(--active-tab-top) " +
      "data-[orientation=vertical]:h-(--active-tab-height) data-[orientation=vertical]:w-0.5",
    options.class
  )))

/**
 * A tab's panel. It is `undefined` while hidden: chain with
 * `?.children(...)`. It fades in as it shows, and is a Tab stop so content
 * with nothing focusable can still be reached.
 */
export const TabsPanel = <Msg>(
  h: Html.H<Msg>,
  tabs: TabsParts,
  options: {
    readonly class?: string | undefined
    /** The value of the tab this panel belongs to. */
    readonly value: string
  }
) =>
  tabs.panel({
    element: h.div.class(cn(
      "min-w-0 flex-1 rounded-sm text-[13px] transition-opacity duration-(--duration-fast) ease-standard motion-reduce:transition-none " +
        "data-[starting-style]:opacity-0",
      options.class
    )),
    value: options.value
  })
