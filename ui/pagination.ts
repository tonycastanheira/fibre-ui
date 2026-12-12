import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { ChevronLeft, ChevronRight, type IconNode } from "lucide"
import { Icon } from "#ui/icon"

/** `default` is 34px tall, `sm` 28px with smaller text. */
export type PaginationSize = "default" | "sm"

/** `ghost` has no frame until hovered; `outline` has a hairline border and a light shadow. */
export type PaginationVariant = "ghost" | "outline"

/** Every piece of text the pagination shows or says to a screen reader. */
export type PaginationLabels = {
  /** Names the `nav` landmark. */
  readonly navigation: string
  /** Names `PaginationPrevious` when it is `iconOnly`. */
  readonly previous: string
  /** Names `PaginationNext` when it is `iconOnly`. */
  readonly next: string
  /** Names a page given as `page`, from its number already written for the locale. */
  readonly page: (options: { readonly page: string }) => string
}

/** The English defaults. */
export const paginationLabels: PaginationLabels = {
  navigation: "Pagination",
  previous: "Previous page",
  next: "Next page",
  page: ({ page }) => `Page ${page}`
}

// A page item's number and name, when it is given as `page`.
const numbered = (options: {
  readonly page?: number | undefined
  readonly locale?: string | undefined
  readonly labels?: Partial<PaginationLabels> | undefined
}) => {
  if (options.page === undefined) return undefined
  const text = new Intl.NumberFormat(options.locale).format(options.page)
  return { text, name: { ...paginationLabels, ...options.labels }.page({ page: text }) }
}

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

/** The `nav` landmark around the pages, named "Pagination" unless `label` or `labels` says otherwise. */
export const Pagination = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The landmark's accessible name. `labels.navigation`, "Pagination", by default. */
    readonly label?: string | undefined
    /** The landmark's name in another language, as `navigation`. Falls back to the English default in `paginationLabels`. */
    readonly labels?: Partial<PaginationLabels> | undefined
  } = {}
) =>
  h.nav.class(cn("flex w-full justify-center", options.class)).attr(
    "aria-label",
    options.label ?? options.labels?.navigation ?? paginationLabels.navigation
  )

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
 * A page as a button, for a page kept in the model. Chain its click. Give
 * it `page` and it shows the number, written for `locale`, and is named
 * "Page 4"; or chain your own children and an `aria-label`, since a bare
 * number is a poor name.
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
    /** The page's number. Shows it, written for `locale`, and names the button with `labels.page`. Leave it out to give your own children. */
    readonly page?: number | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing `page`. The browser's when left out. */
    readonly locale?: string | undefined
    /** The page's name in another language, as `page`. Falls back to the English default in `paginationLabels`. */
    readonly labels?: Partial<PaginationLabels> | undefined
  } = {}
) => {
  const page = numbered(options)
  const button = h.button
    .attrs({
      type: "button",
      "aria-current": options.active === true ? "page" : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined
    })
    .class(paginationItemVariants(options))
  return page === undefined ? button : button.attr("aria-label", page.name).children(page.text)
}

/**
 * A page as a link, for pages with their own URL. A `disabled` link loses
 * its `href`, so it leaves the Tab order and can't be followed, and is
 * marked `aria-disabled="true"`. Give it `page` and it shows the number,
 * written for `locale`, and is named "Page 4".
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
    /** The page's number. Shows it, written for `locale`, and names the link with `labels.page`. Leave it out to give your own children. */
    readonly page?: number | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing `page`. The browser's when left out. */
    readonly locale?: string | undefined
    /** The page's name in another language, as `page`. Falls back to the English default in `paginationLabels`. */
    readonly labels?: Partial<PaginationLabels> | undefined
  }
) => {
  const page = numbered(options)
  const link = (options.disabled === true
    ? h.a.attrs({ role: "link", "aria-disabled": "true" })
    : h.a.attr("href", options.href))
    .attr("aria-current", options.active === true ? "page" : undefined)
    .class(paginationItemVariants(options))
  return page === undefined ? link : link.attr("aria-label", page.name).children(page.text)
}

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

const step = <Msg>(h: Html.H<Msg>, options: StepOptions, edge: string, label: string, icon: IconNode) =>
  h.button
    .attrs({
      type: "button",
      "aria-label": options.iconOnly === true ? label : undefined,
      "aria-disabled": options.disabled === true ? "true" : undefined
    })
    .class(paginationItemVariants({ ...options, class: cn(options.iconOnly === true ? "px-0" : edge, options.class) }))
    .children(Icon(h, { icon }))

/**
 * The button to the previous page, a chevron before the text you give it,
 * "Previous". With `iconOnly` it is the chevron alone, named "Previous page";
 * pass `labels` in another language. Turn it off on the first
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
    /** Shows only the chevron, named "Previous page" (`labels.previous`). Leave out the children. */
    readonly iconOnly?: boolean | undefined
    /**
     * Turns the button off, on the first page. It is marked `aria-disabled="true"`,
     * fades and ignores the pointer, but keeps focus, so pressing it onto the
     * first page doesn't drop focus on the page's body. `Enter` and `Space` still
     * click it: clamp the page in `update`.
     */
    readonly disabled?: boolean | undefined
    /** The chevron's name in another language, as `previous`. Falls back to the English default in `paginationLabels`. */
    readonly labels?: Partial<PaginationLabels> | undefined
  } = {}
) => step(h, options, "ps-2 pe-2.5", options.labels?.previous ?? paginationLabels.previous, ChevronLeft)

/**
 * The button to the next page, the text you give it, "Next", then a
 * chevron. With `iconOnly` it is the chevron alone, named "Next page"; pass
 * `labels` in another language. Turn it off on the last page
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
    /** Shows only the chevron, named "Next page" (`labels.next`). Leave out the children. */
    readonly iconOnly?: boolean | undefined
    /**
     * Turns the button off, on the last page. It is marked `aria-disabled="true"`,
     * fades and ignores the pointer, but keeps focus, so pressing it onto the
     * last page doesn't drop focus on the page's body. `Enter` and `Space` still
     * click it: clamp the page in `update`.
     */
    readonly disabled?: boolean | undefined
    /** The chevron's name in another language, as `next`. Falls back to the English default in `paginationLabels`. */
    readonly labels?: Partial<PaginationLabels> | undefined
  } = {}
) =>
  // The chevron is the first child; `order-last` puts it after the text.
  step(
    h,
    { ...options, class: cn("[&>svg]:order-last", options.class) },
    "ps-2.5 pe-2",
    options.labels?.next ?? paginationLabels.next,
    ChevronRight
  )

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
export const paginationRange = (options: {
  /** The current page, counting from 1. */
  readonly page: number
  /** How many pages there are. */
  readonly total: number
  /** How many pages to show either side of the current one. 1 by default. */
  readonly siblings?: number | undefined
}): ReadonlyArray<number | "ellipsis-start" | "ellipsis-end"> => {
  const count = Math.max(0, Math.floor(options.total))
  const around = Math.max(0, Math.floor(options.siblings ?? 1))
  const span = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index)
  if (count <= around * 2 + 5) return span(1, count)
  const current = Math.min(count, Math.max(1, Math.floor(options.page)))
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
