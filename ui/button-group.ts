import type { Html } from "effect/ui/html"
import { Separator as KitSeparator } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** The direction a button group runs in: `horizontal`, a row, or `vertical`, a column. */
export type ButtonGroupOrientation = "horizontal" | "vertical"

// The children, and a button that is a wrapper's only child, share their
// borders and keep only the outer corners. A focused child is raised, so
// its whole focus outline shows over its neighbours.
const joined = {
  horizontal:
    "flex-row [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none [&>*:not(:first-child)]:border-s-0 " +
    "[&>*:not(:first-child)>button]:rounded-s-none [&>*:not(:last-child)>button]:rounded-e-none [&>*:not(:first-child)>button]:border-s-0",
  vertical:
    "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>*:not(:first-child)]:border-t-0 " +
    "[&>*:not(:first-child)>button]:rounded-t-none [&>*:not(:last-child)>button]:rounded-b-none [&>*:not(:first-child)>button]:border-t-0"
} as const

/**
 * Two to four related buttons joined into one control, which a screen
 * reader hears as a named group:
 * `ButtonGroup(h, { label: "Message actions" }).children(Button(h, { variant: "outline" }).children("Archive"), …)`.
 */
export const ButtonGroup = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `horizontal` (the default) puts the buttons in a row, `vertical` stacks them. Also sets `data-orientation`. */
    readonly orientation?: ButtonGroupOrientation | undefined
    /** The group's accessible name, as `aria-label`, such as "Message actions". Not shown. */
    readonly label?: string | undefined
  } = {}
) => {
  const orientation = options.orientation ?? "horizontal"
  return h.div
    .class(cn(
      "inline-flex w-fit items-stretch rounded-md [&>*]:relative [&>*:focus-visible]:z-10 [&>*:focus-within]:z-10",
      joined[orientation],
      options.class
    ))
    .attrs({ role: "group", "data-orientation": orientation, "aria-label": options.label })
}

/**
 * A line between two buttons of a group, such as between two filled
 * buttons, which have no borders to share. It is the kit's `Separator`.
 */
export const ButtonGroupSeparator = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The line's direction: `vertical` (the default) in a row, `horizontal` in a vertical group. */
    readonly orientation?: "vertical" | "horizontal" | undefined
  } = {}
) => {
  const orientation = options.orientation ?? "vertical"
  return KitSeparator(h, {
    element: h.div.class(cn(
      "shrink-0 self-stretch bg-border",
      orientation === "vertical" ? "w-px" : "h-px",
      options.class
    )),
    props: { orientation }
  })
}

/**
 * Fixed text joined to a group's buttons, such as "Page 2 of 8". It isn't
 * focusable: put nothing there that people must act on.
 */
export const ButtonGroupText = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "inline-flex items-center gap-1.5 rounded-md border bg-muted px-3 text-[13px] font-medium whitespace-nowrap text-muted-foreground tabular-nums",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
    options.class
  ))
