import type { Html } from "effect/ui/html"
import { RotateCw, ThumbsDown, ThumbsUp } from "lucide"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { CopyButton } from "#ui/copy-button"
import { Icon } from "#ui/icon"

export type Feedback = "good" | "bad"

/** Every piece of text the actions show or say to a screen reader. */
export type MessageActionsLabels = {
  /** Names the group of buttons. */
  readonly group: string
  /** Names the copy button. */
  readonly copy: string
  /** Said after a copy. */
  readonly copied: string
  /** Said when the browser refuses to copy. */
  readonly copyFailed: string
  /** Names the "Ask again" button. */
  readonly regenerate: string
  /** Names the thumbs-up button. */
  readonly good: string
  /** Names the thumbs-down button. */
  readonly bad: string
}

/** The English defaults. */
export const messageActionsLabels: MessageActionsLabels = {
  group: "Reply actions",
  copy: "Copy reply",
  copied: "Copied",
  copyFailed: "Couldn't copy",
  regenerate: "Ask again",
  good: "Good reply",
  bad: "Bad reply"
}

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
    readonly labels?: Partial<MessageActionsLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...messageActionsLabels, ...options.labels }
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
          Icon(h, { icon: value === "bad" ? ThumbsDown : ThumbsUp, class: options.feedback === value ? "fill-current" : undefined })
        )
  return h.div
    .class(cn("flex items-center gap-0.5", options.class))
    .attrs({ role: "group", "aria-label": labels.group, "data-message-actions": "" })
    .children(
      CopyButton(h, {
        key: `${options.key}-copy`,
        props: {
          text: options.text,
          label: labels.copy,
          title: labels.copy,
          copiedLabel: labels.copied,
          failedLabel: labels.copyFailed,
          variant: "ghost",
          size: "icon-sm"
        }
      }),
      options.onRegenerate === undefined
        ? ""
        : button(labels.regenerate).attr("data-regenerate", "").on("click", options.onRegenerate).children(Icon(h, { icon: RotateCw })),
      vote("good"),
      vote("bad")
    )
}
