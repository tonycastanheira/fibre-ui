import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { cn } from "#lib/cn"
import { CopyButton } from "#ui/copy-button"

/** Every piece of text a message shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type ChatMessageLabels = {
  /** Said before the person's own message. */
  readonly you: string
  /** Said before the agent's message. */
  readonly assistant: string
  /** Names the copy button. */
  readonly copy: string
  /** Said once the reply is copied. */
  readonly copied: string
  /** Said when the browser refuses to copy. */
  readonly copyFailed: string
}

/** The English defaults. */
export const chatMessageLabels: ChatMessageLabels = {
  you: "You said",
  assistant: "Assistant said",
  copy: "Copy reply",
  copied: "Copied",
  copyFailed: "Couldn't copy"
}

/**
 * One message of the conversation. The person's sit at the end of the line (the right, in left-to-right text) in a wash of
 * the brand colour; the agent's run the width of the column. While a reply
 * streams, a caret ends it and `aria-busy` is set; once it has finished, a
 * copy button appears.
 *
 * It shows the text as it is, keeping line breaks. To render Markdown, pass
 * `Markdown(h, { key, source: message.text })` as `content`. Pass `actions`
 * to replace the copy button, such as with `MessageActions`.
 *
 * `key` must be unique on the page: the copy button is mounted with it.
 */
export const ChatMessage = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page, such as the message's `id`. The copy button is mounted with it. */
    readonly key: string
    /** The message from the run: its `role`, `text`, and whether it is still `streaming`. */
    readonly message: Run.Message
    /** Drawn in place of the plain text, such as `Markdown(h, { key, source: message.text })`. */
    readonly content?: View.Content<Msg> | undefined
    /** Names the copy button. "Copy reply" by default. Wins over `labels.copy`. */
    readonly copyLabel?: string | undefined
    /** Shown under a finished reply in place of the copy button. */
    readonly actions?: View.Content<Msg> | undefined
    /** Who said it, for screen readers, such as "You said" and "Assistant said". Wins over `labels.you` and `labels.assistant`. */
    readonly speakerLabel?: string | undefined
    /** Your own wording for what the message says, such as a translation. See `ChatMessageLabels`. */
    readonly labels?: Partial<ChatMessageLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const { message } = options
  const mine = message.role === "user"
  const labels = { ...chatMessageLabels, ...options.labels }
  const speaker = options.speakerLabel ?? (mine ? labels.you : labels.assistant)
  return h.div
    .class(cn(
      "group/message grid gap-1 text-[14px]",
      mine ? "ms-auto w-fit max-w-[80%] justify-items-end" : "max-w-full",
      options.class
    ))
    .attrs({ "data-message": message.id, "data-role": message.role, ...(message.streaming ? { "aria-busy": "true" } : {}) })
    .children(
      h.span.class("sr-only").children(`${speaker}:`),
      h.div
        .class(cn(
          "leading-relaxed break-words",
          options.content === undefined && "whitespace-pre-wrap",
          mine && "rounded-lg bg-brand-wash px-3 py-2",
          message.streaming &&
            "after:ml-0.5 after:inline-block after:h-[1.1em] after:w-[2px] after:translate-y-[0.15em] after:bg-current " +
              "after:content-[''] motion-safe:after:animate-pulse"
        ))
        .children(options.content ?? message.text),
      mine || message.streaming || message.text === ""
        ? ""
        : options.actions !== undefined
        ? options.actions
        : h.div.class("flex opacity-70 transition-opacity motion-reduce:transition-none group-hover/message:opacity-100 focus-within:opacity-100").children(
          CopyButton(h, {
            key: `${options.key}-copy`,
            props: {
              text: message.text,
              label: options.copyLabel ?? labels.copy,
              copiedLabel: labels.copied,
              failedLabel: labels.copyFailed,
              variant: "ghost",
              size: "icon-sm"
            }
          })
        )
    )
}
