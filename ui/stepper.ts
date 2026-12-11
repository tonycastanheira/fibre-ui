import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** Where a step stands. */
export type StepperStatus = "complete" | "current" | "upcoming" | "error"

/** `horizontal` puts the steps in a row; `vertical` stacks them, with room for content under each. */
export type StepperOrientation = "horizontal" | "vertical"

/** A step's status from its index and the current step's: before it is `complete`, after it `upcoming`. */
export const stepperStatus = (index: number, current: number): StepperStatus =>
  index < current ? "complete" : index === current ? "current" : "upcoming"

/** The ordered list of steps. Name it with an `aria-label`, such as "Sign-up". */
export const Stepper = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `horizontal` or `vertical`. `horizontal` by default. */
    readonly orientation?: StepperOrientation | undefined
  } = {}
) =>
  h.ol
    // A list without bullets keeps its list role in Safari only with an explicit one.
    .attrs({ role: "list", "data-orientation": options.orientation ?? "horizontal" })
    .class(cn(
      "group/stepper @container/stepper m-0 flex w-full list-none gap-2 p-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-0",
      options.class
    ))

/**
 * One step. Its `status` sets the look of everything inside it, and the
 * current step's item has `aria-current="step"`, so a screen reader reading
 * the list hears which one it is.
 */
export const StepperItem = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** Where the step stands, from `stepperStatus`, or `"error"` for a step that failed. */
    readonly status: StepperStatus
  }
) =>
  h.li
    .attrs({ "data-status": options.status, "aria-current": options.status === "current" ? "step" : undefined })
    .class(cn(
      "group/step flex min-w-0 flex-1 items-center gap-2 last:flex-none " +
        // Horizontal and under 448px wide, steps whose text is hidden (see `StepperText`) give their room to the rest.
        "@max-md/stepper:group-data-[orientation=horizontal]/stepper:data-[status=complete]:flex-none " +
        "@max-md/stepper:group-data-[orientation=horizontal]/stepper:data-[status=upcoming]:flex-none " +
        // Vertical: the header across the top, then the line beside the content.
        "group-data-[orientation=vertical]/stepper:grid group-data-[orientation=vertical]/stepper:grid-cols-[2rem_1fr] " +
        "group-data-[orientation=vertical]/stepper:items-start group-data-[orientation=vertical]/stepper:gap-x-3 " +
        "group-data-[orientation=vertical]/stepper:gap-y-1",
      options.class
    ))

// Shared by the header and the trigger.
const headClass =
  "flex min-w-0 items-center gap-2 text-start group-data-[orientation=vertical]/stepper:col-span-2 " +
  "group-data-[orientation=vertical]/stepper:gap-3"

/** A step's indicator and text, for a step people can't jump to. Use `StepperTrigger` when they can. */
export const StepperHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(headClass, options.class))

/**
 * A step's indicator and text as a button, for a step people may jump back
 * to. The current step's has `aria-current="step"`. Disable the steps ahead
 * with the `disabled` attribute.
 */
export const StepperTrigger = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** Marks this as the current step, with `aria-current="step"`. */
    readonly current?: boolean | undefined
  } = {}
) =>
  h.button
    .attrs({ type: "button", "aria-current": options.current === true ? "step" : undefined })
    .class(cn(
      headClass,
      "-m-1 rounded-md p-1 transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
        "hover:bg-accent disabled:cursor-not-allowed disabled:hover:bg-transparent",
      options.class
    ))

const mark = <Msg>(h: Html.H<Msg>, d: string, className: string) =>
  h.svg.class(cn("hidden size-4", className)).attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

/**
 * The circle with the step's number. A complete step shows a tick on the
 * brand fill, the current one a heavier brand ring, a failed one a mark on
 * the destructive fill: each differs in shape, not colour alone. It also
 * tells screen readers whether the step is complete or failed, in English;
 * for another language, say so in the step's title.
 */
export const StepperIndicator = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The number shown, counting from 1. */
    readonly step: number
  }
) =>
  h.span
    .class(cn(
      "grid size-8 shrink-0 place-items-center rounded-full border bg-background text-xs font-medium text-muted-foreground tabular-nums " +
        "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
        "group-data-[status=current]/step:border-2 group-data-[status=current]/step:border-brand " +
        "group-data-[status=current]/step:font-semibold group-data-[status=current]/step:text-foreground " +
        "group-data-[status=complete]/step:border-brand group-data-[status=complete]/step:bg-brand " +
        "group-data-[status=complete]/step:text-brand-foreground " +
        "group-data-[status=error]/step:border-destructive group-data-[status=error]/step:bg-destructive " +
        "group-data-[status=error]/step:text-destructive-foreground",
      options.class
    ))
    .children(
      h.span
        .class("group-data-[status=complete]/step:hidden group-data-[status=error]/step:hidden")
        .attr("aria-hidden", "true")
        .children(String(options.step)),
      mark(h, "M3.5 8.5l3 3 6-7", "group-data-[status=complete]/step:block"),
      mark(h, "M8 4v5M8 12v.01", "group-data-[status=error]/step:block"),
      // Read with the step's name; CSS gives the word, so it follows `status` with no option.
      h.span.class(
        "sr-only group-data-[status=complete]/step:after:content-['Completed:'] " +
          "group-data-[status=error]/step:after:content-['Failed:']"
      )
    )

/**
 * Holds a step's title and description, beside the indicator. In a
 * horizontal stepper under 448px wide, only the current and failed steps
 * show theirs; the others keep it for screen readers alone, so the row
 * still fits a phone.
 */
export const StepperText = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn(
    "grid min-w-0 gap-0.5 " +
      "@max-md/stepper:group-data-[orientation=horizontal]/stepper:group-data-[status=complete]/step:sr-only " +
      "@max-md/stepper:group-data-[orientation=horizontal]/stepper:group-data-[status=upcoming]/step:sr-only",
    options.class
  ))

/** A step's name. Muted for a step ahead, destructive for a failed one. */
export const StepperTitle = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn(
    "text-[13px] font-medium text-foreground group-data-[status=error]/step:text-destructive " +
      "group-data-[status=upcoming]/step:text-muted-foreground",
    options.class
  ))

/** A short line under the title. */
export const StepperDescription = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn("text-xs text-muted-foreground", options.class))

/**
 * The line to the next step, in the brand colour once the step is
 * complete. Put one in every item: the last hides itself. Decoration,
 * hidden from screen readers.
 */
export const StepperSeparator = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div
    .attr("aria-hidden", "true")
    .class(cn(
      "h-px min-w-4 flex-1 bg-border transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
        "group-last/step:hidden group-data-[status=complete]/step:bg-brand " +
        "group-data-[orientation=vertical]/stepper:col-start-1 group-data-[orientation=vertical]/stepper:row-start-2 " +
        "group-data-[orientation=vertical]/stepper:h-auto group-data-[orientation=vertical]/stepper:min-h-6 " +
        "group-data-[orientation=vertical]/stepper:w-px group-data-[orientation=vertical]/stepper:min-w-0 " +
        "group-data-[orientation=vertical]/stepper:self-stretch group-data-[orientation=vertical]/stepper:justify-self-center",
      options.class
    ))

/** Content under a step in a vertical stepper, such as the step's form. */
export const StepperContent = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("col-start-2 row-start-2 min-w-0 pb-6 text-[13px]", options.class))
