import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** `default` is 34px tall, `sm` 28px with smaller text. */
export type PaginationSize = "default" | "sm"

/** `ghost` has no frame until hovered; `outline` has a hairline border and a light shadow. */
export type PaginationVariant = "ghost" | "outline"

interface ItemOptions {
  readonly size?: PaginationSize | undefined
  readonly variant?: PaginationVariant | undefined
  /** Fills the item with the brand colour, for the current page. */
  readonly active?: boolean | undefined
  readonly class?: string | undefined
}

const sizes = {
  default: "h-8.5 min-w-8.5 px-2 text-[13px]",
  sm: "h-7 min-w-7 px-1.5 text-xs"
} as const satisfies Record<PaginationSize, string>

const looks = {
  ghost: "hover:bg-accent",
  outline: "border bg-background shadow-sm hover:bg-accent"
} as const satisfies Record<PaginationVariant, string>

/**
 * The classes of a page item, for an element of your own that should look
 * like one. The current page is filled with the brand colour and drawn
 * bolder, a change of shape and weight as well as colour.
 */
export const paginationItemVariants = (options: ItemOptions = {}): string =>
  cn(
    "inline-flex shrink-0 items-center justify-center gap-1 rounded-md font-medium whitespace-nowrap text-foreground tabular-nums " +
      "no-underline transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
      "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 " +
      "[&_svg]:size-3.5 [&_svg]:shrink-0 rtl:[&_svg]:-scale-x-100",
    sizes[options.size ?? "default"],
    looks[options.variant ?? "ghost"],
    options.active === true && "border-brand bg-brand font-semibold text-brand-foreground hover:bg-brand/90",
    options.class
  )

/** The `nav` landmark around the pages, named "Pagination" unless `label` says otherwise. */
export const Pagination = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The landmark's accessible name. "Pagination" by default. */
    readonly label?: string | undefined
  } = {}
) => h.nav.class(cn("flex w-full justify-center", options.class)).attr("aria-label", options.label ?? "Pagination")

/** The list of pages. It wraps onto another line rather than run past a narrow container. */
export const PaginationContent = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.ul
    // A list without bullets keeps its list role in Safari only with an explicit one.
    .attr("role", "list")
    .class(cn("m-0 flex list-none flex-wrap items-center justify-center gap-1 p-0", options.class))

/** One entry of the list, holding a page, Previous, Next or the ellipsis. */
export const PaginationItem = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.li.class(cn("flex", options.class))

/**
 * A page as a button, for a page kept in the model. Chain its click and an
 * `aria-label` such as "Page 4": a bare number is a poor name.
 */
export const PaginationButton = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `default` or `sm`. `default` by default. */
    readonly size?: PaginationSize | undefined
    /** `ghost` or `outline`. `ghost` by default. */
    readonly variant?: PaginationVariant | undefined
    /** Marks the current page, with `aria-current="page"` and the brand fill. */
    readonly active?: boolean | undefined
    /** Turns the button off but keeps it focusable, as `PaginationPrevious`'s `disabled` does. */
    readonly disabled?: boolean | undefined
  } = {}
) =>
  h.button
    .attrs({
      type: "button",
      "aria-current": options.active === true ? "page" : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined
    })
    .class(paginationItemVariants(options))

/**
 * A page as a link, for pages with their own URL. A `disabled` link loses
 * its `href`, so it leaves the Tab order and can't be followed, and is
 * marked `aria-disabled="true"`.
 */
export const PaginationLink = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `default` or `sm`. `default` by default. */
    readonly size?: PaginationSize | undefined
    /** `ghost` or `outline`. `ghost` by default. */
    readonly variant?: PaginationVariant | undefined
    /** The page's URL. */
    readonly href: string
    /** Marks the current page, with `aria-current="page"` and the brand fill. */
    readonly active?: boolean | undefined
    /** Turns the link off: it stays in place, faded, but goes nowhere. */
    readonly disabled?: boolean | undefined
  }
) =>
  (options.disabled === true
    ? h.a.attrs({ role: "link", "aria-disabled": "true" })
    : h.a.attr("href", options.href))
    .attr("aria-current", options.active === true ? "page" : undefined)
    .class(paginationItemVariants(options))

const arrow = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

type StepOptions = {
  readonly class?: string | undefined
  /** `default` or `sm`. `default` by default. */
  readonly size?: PaginationSize | undefined
  /** `ghost` or `outline`. `ghost` by default. */
  readonly variant?: PaginationVariant | undefined
  /** Shows only the chevron, named for screen readers. Leave out the children. */
  readonly iconOnly?: boolean | undefined
  /** Turns the button off but keeps it focusable. */
  readonly disabled?: boolean | undefined
}

const step = <Msg>(h: Html.H<Msg>, options: StepOptions, edge: string, label: string, d: string) =>
  h.button
    .attrs({
      type: "button",
      "aria-label": options.iconOnly === true ? label : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined
    })
    .class(paginationItemVariants({ ...options, class: cn(options.iconOnly === true ? "px-0" : edge, options.class) }))
    .children(arrow(h, d))

/**
 * The button to the previous page, a chevron before the text you give it,
 * "Previous". With `iconOnly` it is the chevron alone, named "Previous page";
 * chain your own `aria-label` in another language. Turn it off on the first
 * page with `disabled`, not the `disabled` attribute, which drops focus.
 */
export const PaginationPrevious = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `default` or `sm`. `default` by default. */
    readonly size?: PaginationSize | undefined
    /** `ghost` or `outline`. `ghost` by default. */
    readonly variant?: PaginationVariant | undefined
    /** Shows only the chevron, named "Previous page". Leave out the children. */
    readonly iconOnly?: boolean | undefined
    /**
     * Turns the button off, on the first page. It is marked `aria-disabled="true"`,
     * fades and ignores the pointer, but keeps focus, so pressing it onto the
     * first page doesn't drop focus on the page's body. `Enter` and `Space` still
     * click it: clamp the page in `update`.
     */
    readonly disabled?: boolean | undefined
  } = {}
) => step(h, options, "ps-2 pe-2.5", "Previous page", "M10 4l-4 4 4 4")

/**
 * The button to the next page, the text you give it, "Next", then a
 * chevron. With `iconOnly` it is the chevron alone, named "Next page"; chain
 * your own `aria-label` in another language. Turn it off on the last page
 * with `disabled`, not the `disabled` attribute, which drops focus.
 */
export const PaginationNext = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `default` or `sm`. `default` by default. */
    readonly size?: PaginationSize | undefined
    /** `ghost` or `outline`. `ghost` by default. */
    readonly variant?: PaginationVariant | undefined
    /** Shows only the chevron, named "Next page". Leave out the children. */
    readonly iconOnly?: boolean | undefined
    /**
     * Turns the button off, on the last page. It is marked `aria-disabled="true"`,
     * fades and ignores the pointer, but keeps focus, so pressing it onto the
     * last page doesn't drop focus on the page's body. `Enter` and `Space` still
     * click it: clamp the page in `update`.
     */
    readonly disabled?: boolean | undefined
  } = {}
) =>
  // The chevron is the first child; `order-last` puts it after the text.
  step(h, { ...options, class: cn("[&>svg]:order-last", options.class) }, "ps-2.5 pe-2", "Next page", "M6 4l4 4-4 4")

/** "…" for pages left out. Hidden from screen readers: say how many pages there are elsewhere. */
export const PaginationEllipsis = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span
    .attr("aria-hidden", "true")
    .class(cn("inline-flex size-8.5 items-center justify-center text-muted-foreground", options.class))
    .children("…")

/**
 * The entries to draw for `page` of `total`: page numbers, counting from 1,
 * and `"ellipsis-start"` or `"ellipsis-end"` for the gaps. The first and
 * last pages always show, with `siblings` pages either side of the current
 * one, so there are never more than `2 × siblings + 5` entries.
 */
export const paginationRange = (page: number, total: number, siblings = 1): ReadonlyArray<number | "ellipsis-start" | "ellipsis-end"> => {
  const count = Math.max(0, Math.floor(total))
  const around = Math.max(0, Math.floor(siblings))
  const span = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index)
  if (count <= around * 2 + 5) return span(1, count)
  const current = Math.min(count, Math.max(1, Math.floor(page)))
  // The run around the current page, pushed in from the ends so the count of entries stays the same.
  const start = Math.max(Math.min(current - around, count - around * 2 - 2), 3)
  const end = Math.min(Math.max(current + around, around * 2 + 3), count - 2)
  return [
    1,
    start > 3 ? "ellipsis-start" : 2,
    ...span(start, end),
    end < count - 2 ? "ellipsis-end" : count - 1,
    count
  ]
}
