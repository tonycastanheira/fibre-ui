import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** Its border: none, or a dashed outline for an empty state that stands alone. */
export type EmptyVariant = "default" | "outline"

/** Its spacing: roomy for a page, compact for a card or panel. */
export type EmptySize = "default" | "sm"

/** How `EmptyMedia` draws what it holds: as it is, or an icon on a small bordered tile. */
export type EmptyMediaVariant = "default" | "icon"

type EmptyOptions = {
  readonly variant?: EmptyVariant | undefined
  readonly size?: EmptySize | undefined
  readonly class?: string | undefined
}

/** The empty state's classes, to style another element as one. */
export const emptyVariants = (options: EmptyOptions = {}): string =>
  cn(
    "group/empty flex w-full min-w-0 flex-col items-center justify-center gap-6 rounded-md px-6 py-12 text-center text-[13px]",
    options.variant === "outline" && "border border-dashed",
    options.size === "sm" && "gap-4 px-4 py-6",
    options.class
  )

/**
 * What a list, table or page shows when it has nothing in it: why, and what
 * to do next. Put `EmptyHeader` first, then `EmptyContent` with the actions.
 * The parts inside follow its `size`.
 */
export const Empty = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `default` has no border; `outline` draws a dashed one. `default` when left out. */
    readonly variant?: EmptyVariant | undefined
    /** `default` is roomy, for a page; `sm` is compact, for a card or panel, with smaller media and text. `default` when left out. */
    readonly size?: EmptySize | undefined
    readonly class?: string | undefined
  } = {}
) => h.div.class(emptyVariants(options)).attr("data-size", options.size ?? "default")

/** The media, title and description, centred, at most 384px wide. */
export const EmptyHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex max-w-sm flex-col items-center gap-2", options.class))

/** An icon or picture above the title. Hidden from screen readers: put no meaning only here. */
export const EmptyMedia = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `default` shows what it holds as it is; `icon` sets an icon on a 40px bordered tile (32px at `size: "sm"`). `default` when left out. */
    readonly variant?: EmptyMediaVariant | undefined
  } = {}
) =>
  h.div
    .class(cn(
      "mb-2 flex shrink-0 items-center justify-center",
      options.variant === "icon" &&
        "size-10 rounded-md border bg-card text-foreground group-data-[size=sm]/empty:size-8 [&_svg]:size-5 group-data-[size=sm]/empty:[&_svg]:size-4",
      options.class
    ))
    .attr("aria-hidden", "true")

/** What is empty, in a few words, such as "No projects yet". A paragraph, not a heading. */
export const EmptyTitle = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.p.class(cn("m-0 text-sm font-semibold group-data-[size=sm]/empty:text-[13px]", options.class))

/** Why it's empty and what to do, in the muted colour. Links in it are underlined. */
export const EmptyDescription = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.p.class(cn("m-0 text-muted-foreground group-data-[size=sm]/empty:text-xs [&_a]:underline [&_a]:underline-offset-2", options.class))

/** The actions, centred, at most 384px wide. They wrap onto more rows on a narrow screen. */
export const EmptyContent = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex w-full max-w-sm min-w-0 flex-wrap items-center justify-center gap-2", options.class))
