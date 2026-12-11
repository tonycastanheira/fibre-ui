import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** Which way the entries run: `vertical` down the page, `horizontal` along one row. */
export type TimelineOrientation = "vertical" | "horizontal"

/**
 * Where an entry's text sits against the line: `start`, all on one side, or
 * `alternate`, switching sides from one entry to the next (vertical only).
 */
export type TimelineAlign = "start" | "alternate"

/** An entry's marker: a small `dot`, a ring holding an `icon`, or an `avatar` picture. */
export type TimelineDotVariant = "dot" | "icon" | "avatar"

/** The colour of a marker, by what happened. */
export type TimelineTone = "default" | "brand" | "success" | "warning" | "destructive"

/**
 * The timeline: an ordered list, so a screen reader counts its entries. Name
 * it with `aria-label`, such as "Release history". `orientation` and `align`
 * reach every entry, so set them here only.
 */
export const Timeline = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `vertical` or `horizontal`. `vertical` when left out. */
    readonly orientation?: TimelineOrientation | undefined
    /** `start` or `alternate`; `alternate` applies to vertical timelines only. `start` when left out. */
    readonly align?: TimelineAlign | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const orientation = options.orientation ?? "vertical"
  return h.ol
    .class(cn(
      "group/timeline m-0 flex list-none p-0 text-[13px] data-[orientation=horizontal]:flex-row data-[orientation=vertical]:flex-col",
      options.class
    ))
    .attrs({
      // A list styled without bullets loses its role in Safari unless it is set.
      role: "list",
      "data-orientation": orientation,
      "data-align": orientation === "vertical" ? options.align ?? "start" : "start"
    })
}

/** One entry, `<li>`: a `TimelineSeparator`, then a `TimelineContent`, and an optional `TimelineOpposite`. */
export const TimelineItem = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.li.class(cn(
    "group/timeline-item relative flex min-w-0 gap-3 " +
      "group-data-[orientation=horizontal]/timeline:flex-1 group-data-[orientation=horizontal]/timeline:flex-col " +
      "group-data-[align=alternate]/timeline:grid group-data-[align=alternate]/timeline:grid-cols-[1fr_auto_1fr]",
    options.class
  ))

/** The column, or the row when horizontal, that holds an entry's dot and the line to the next entry. */
export const TimelineSeparator = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "flex shrink-0 flex-col items-center group-data-[orientation=horizontal]/timeline:flex-row " +
      "group-data-[align=alternate]/timeline:col-start-2 group-data-[align=alternate]/timeline:row-start-1",
    options.class
  ))

const tones: Record<TimelineTone, { readonly dot: string; readonly icon: string }> = {
  default: { dot: "bg-muted-foreground", icon: "text-muted-foreground" },
  brand: { dot: "bg-brand", icon: "border-brand/50 text-brand" },
  success: { dot: "bg-success", icon: "border-success/50 text-success" },
  warning: { dot: "bg-warning", icon: "border-warning/50 text-warning" },
  destructive: { dot: "bg-destructive", icon: "border-destructive/50 text-destructive" }
}

const markers: Record<TimelineDotVariant, string> = {
  dot: "my-[5px] size-2.5 rounded-full",
  icon: "flex size-7 items-center justify-center rounded-full border bg-background [&_svg]:size-3.5",
  avatar: "size-7 overflow-hidden rounded-full border bg-muted [&_img]:size-full [&_img]:object-cover"
}

/**
 * An entry's marker. A `dot` or `icon` is decoration, hidden from screen
 * readers, so say what happened in the title; its `tone` only colours it.
 * An `avatar` stays readable: give its image an `alt`.
 */
export const TimelineDot = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `dot`, a 10px disc left empty; `icon`, a 28px ring for an SVG; `avatar`, a 28px circle for an image. `dot` when left out. */
    readonly variant?: TimelineDotVariant | undefined
    /** `default`, `brand`, `success`, `warning` or `destructive`. Doesn't colour an `avatar`. `default` when left out. */
    readonly tone?: TimelineTone | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const variant = options.variant ?? "dot"
  const tone = tones[options.tone ?? "default"]
  const dot = h.span
    .class(cn("shrink-0", markers[variant], variant === "dot" ? tone.dot : variant === "icon" ? tone.icon : "", options.class))
    .attrs({ "data-variant": variant, "data-tone": options.tone ?? "default" })
  return variant === "avatar" ? dot : dot.attr("aria-hidden", "true")
}

/** The line from an entry's dot to the next entry's. Hidden after the last entry, so draw one in each. */
export const TimelineConnector = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span
    .class(cn(
      "my-1 w-px flex-1 bg-border group-last/timeline-item:hidden " +
        "group-data-[orientation=horizontal]/timeline:mx-1 group-data-[orientation=horizontal]/timeline:my-0 " +
        "group-data-[orientation=horizontal]/timeline:h-px group-data-[orientation=horizontal]/timeline:w-auto",
      options.class
    ))
    .attr("aria-hidden", "true")

/** An entry's text: a `TimelineHeader` and a `TimelineBody`, stacked. */
export const TimelineContent = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "grid min-w-0 flex-1 content-start gap-1 pb-6 group-last/timeline-item:pb-0 " +
      // Next to a 28px marker, the first line moves down to its middle.
      "group-has-[[data-variant=icon]]/timeline-item:pt-1 group-has-[[data-variant=avatar]]/timeline-item:pt-1 " +
      "group-data-[orientation=horizontal]/timeline:pe-4 group-data-[orientation=horizontal]/timeline:pb-0 " +
      "group-data-[align=alternate]/timeline:col-start-3 group-data-[align=alternate]/timeline:row-start-1 " +
      "group-data-[align=alternate]/timeline:group-even/timeline-item:col-start-1 " +
      "group-data-[align=alternate]/timeline:group-even/timeline-item:text-end",
    options.class
  ))

/**
 * Text on the other side of the line, such as the time, shown only with
 * `align: "alternate"`.
 */
export const TimelineOpposite = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "hidden pb-6 text-end text-muted-foreground group-last/timeline-item:pb-0 " +
      "group-data-[align=alternate]/timeline:col-start-1 group-data-[align=alternate]/timeline:row-start-1 " +
      "group-data-[align=alternate]/timeline:block group-data-[align=alternate]/timeline:group-even/timeline-item:col-start-3 " +
      "group-data-[align=alternate]/timeline:group-even/timeline-item:text-start",
    options.class
  ))

/** The line with an entry's title and time, which wrap under each other when narrow. */
export const TimelineHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 " +
      "group-data-[align=alternate]/timeline:group-even/timeline-item:flex-row-reverse",
    options.class
  ))

/** An entry's title, a `<span>`: say what happened, since the dot's colour isn't read out. */
export const TimelineTitle = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn("font-medium text-foreground", options.class))

/** When it happened, a `<time>`. Chain `.attr("datetime", …)` with a machine-readable time. */
export const TimelineTime = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.time.class(cn("font-mono text-[11px] whitespace-nowrap text-muted-foreground tabular-nums", options.class))

/** The detail under an entry's header. */
export const TimelineBody = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("text-muted-foreground [&_p]:m-0", options.class))
