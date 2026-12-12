import type { Html } from "effect/ui/html"
import { Check, ExclamationMark, type IconNode } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"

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
 * the list hears which one it is. A step that failed while current keeps
 * that with `current: true`.
 */
export const StepperItem = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** Where the step stands, from `stepperStatus`, or `"error"` for a step that failed. */
    readonly status: StepperStatus
    /** Marks this as the current step, with `aria-current="step"`. Set by a `"current"` status; pass it for a current step whose status is `"error"`. */
    readonly current?: boolean | undefined
  }
) =>
  h.li
    .attrs({ "data-status": options.status, "aria-current": (options.current ?? options.status === "current") ? "step" : undefined })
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

const mark = <Msg>(h: Html.H<Msg>, icon: IconNode, className: string) =>
  Icon(h, { icon, class: cn("hidden size-4", className) })

/** The words a step's indicator says to a screen reader, before the step's title. English by default. */
export type StepperLabels = {
  /** Read before a complete step's title. */
  readonly completed: string
  /** Read before a failed step's title. */
  readonly failed: string
}

/** The English words of `StepperIndicator`. */
export const stepperLabels: StepperLabels = { completed: "Completed:", failed: "Failed:" }

/**
 * The circle with the step's number. A complete step shows a tick on the
 * brand fill, the current one a heavier brand ring, a failed one a mark on
 * the destructive fill: each differs in shape, not colour alone. It also
 * tells screen readers whether the step is complete or failed, in the words
 * of `labels`.
 */
export const StepperIndicator = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The number shown, counting from 1. */
    readonly step: number
    /** Its words, for another language. Any left out stay English; see `stepperLabels`. */
    readonly labels?: Partial<StepperLabels> | undefined
    /** The language and region the number is written for, such as "ar-EG". The browser's own by default. */
    readonly locale?: string | undefined
  }
) => {
  const labels = { ...stepperLabels, ...options.labels }
  return h.span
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
        .children(new Intl.NumberFormat(options.locale).format(options.step)),
      mark(h, Check, "group-data-[status=complete]/step:block"),
      mark(h, ExclamationMark, "group-data-[status=error]/step:block"),
      // Read with the step's name. CSS gives the word, from the item's `status`, so it needs no option of its own.
      h.span
        .class(
          "sr-only group-data-[status=complete]/step:after:content-(--stepper-completed) " +
            "group-data-[status=error]/step:after:content-(--stepper-failed)"
        )
        .style({ "--stepper-completed": JSON.stringify(labels.completed), "--stepper-failed": JSON.stringify(labels.failed) })
    )
}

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
