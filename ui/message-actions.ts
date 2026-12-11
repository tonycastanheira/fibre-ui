import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { CopyButton } from "#ui/copy-button"

export type Feedback = "good" | "bad"

const icon = <Msg>(h: Html.H<Msg>, d: string, filled = false) =>
  h.svg.class("size-4").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({
      d,
      fill: filled ? "currentColor" : "none",
      stroke: "currentColor",
      "stroke-width": "1.4",
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    })
  )

const thumb = "M5 7l2.5-4.5c.8 0 1.5.7 1.5 1.5V6h3.2a1 1 0 0 1 1 1.2l-.9 4.6a1.5 1.5 0 0 1-1.5 1.2H5zM2.5 7H5v6H2.5z"
const retry = "M13 8a5 5 0 1 1-1.5-3.6M13 2.5v2.5h-2.5"

/**
 * What can be done with a finished reply: copy it, ask again, and say
 * whether it helped. A group of icon buttons, each with its name for screen
 * readers and as a tooltip. Thumbs up and down are toggles (`aria-pressed`):
 * pressing the chosen one again clears it, and `onFeedback` gets `undefined`.
 *
 * `key` must be unique on the page: the copy button is mounted with it.
 */
export const MessageActions = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the copy button is mounted with it. */
    readonly key: string
    /** The reply's text, for the copy button. */
    readonly text: string
    /** The message to send when "Ask again" is pressed. Leave it out to hide that button. */
    readonly onRegenerate?: Msg | undefined
    /** The rating given, which shows its thumb as pressed. */
    readonly feedback?: Feedback | undefined
    /** The message to send when a thumb is pressed: the new rating, or `undefined` when the pressed one is pressed again. Leave it out to hide both thumbs. */
    readonly onFeedback?: ((feedback: Feedback | undefined) => Msg) | undefined
    /** The group's and buttons' names, to translate them. Each falls back to its English default. */
    readonly labels?: {
      readonly group?: string
      readonly copy?: string
      readonly regenerate?: string
      readonly good?: string
      readonly bad?: string
    } | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { group: "Reply actions", copy: "Copy reply", regenerate: "Ask again", good: "Good reply", bad: "Bad reply", ...options.labels }
  const button = (label: string) =>
    h.button
      .class(buttonVariants({ variant: "ghost", size: "icon-sm", class: "text-muted-foreground aria-pressed:text-foreground" }))
      .attrs({ type: "button", "aria-label": label, title: label })
  const onFeedback = options.onFeedback
  const vote = (value: Feedback) =>
    onFeedback === undefined
      ? ""
      : button(labels[value])
        .attrs({ "aria-pressed": options.feedback === value ? "true" : "false", "data-feedback": value })
        .on("click", () => onFeedback(options.feedback === value ? undefined : value))
        .children(
          h.span.class(value === "bad" ? "rotate-180" : "").children(icon(h, thumb, options.feedback === value))
        )
  return h.div
    .class(cn("flex items-center gap-0.5", options.class))
    .attrs({ role: "group", "aria-label": labels.group, "data-message-actions": "" })
    .children(
      CopyButton(h, { key: `${options.key}-copy`, props: { text: options.text, label: labels.copy, title: labels.copy, variant: "ghost", size: "icon-sm" } }),
      options.onRegenerate === undefined
        ? ""
        : button(labels.regenerate).attr("data-regenerate", "").on("click", options.onRegenerate).children(icon(h, retry)),
      vote("good"),
      vote("bad")
    )
}
