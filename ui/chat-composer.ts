import { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { textareaVariants } from "#ui/textarea"

const Field = Html.ref("ChatComposerField", "textarea")

/**
 * The field of the composer mounted with `key` (default `"chat"`). Move focus
 * there when something the person was using goes away, such as an
 * `approval-request` once it is answered; otherwise focus falls to the page:
 *
 * ```ts
 * $.set(next).run(HtmlCommand.Focus.make({ ref: chatComposerRef() }).pipe(Command.asNoop))
 * ```
 */
export const chatComposerRef = (key = "chat") => Field.at(key)

/**
 * Where the person writes: a field that grows with its text, and a button that
 * sends it, or stops the agent while it works.
 *
 * Enter sends and Shift+Enter starts a new line. Enter that ends an input
 * method's composition only confirms the text. An empty draft doesn't send.
 * While `working`, the field still takes typing, so the next message can be
 * ready, but only the stop button acts.
 */
export const ChatComposer = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly key?: string | undefined
    readonly value: string
    readonly onInput: (value: string) => Msg
    readonly onSend: Msg
    readonly working?: boolean | undefined
    /** Without it, no stop button shows while working, and sending waits. */
    readonly onStop?: Msg | undefined
    readonly label?: string | undefined
    readonly placeholder?: string | undefined
    readonly sendLabel?: string | undefined
    readonly stopLabel?: string | undefined
    readonly disabled?: boolean | undefined
    readonly class?: string | undefined
  }
) => {
  const working = options.working === true
  const disabled = options.disabled === true
  const canSend = !working && !disabled && options.value.trim() !== ""
  const send = () => (canSend ? options.onSend : undefined)
  const stop = working ? options.onStop : undefined
  return h.form
    .class(cn("grid gap-2 rounded-lg border bg-card p-2 focus-within:ring-2 focus-within:ring-ring/40", options.class))
    .attr("data-chat-composer", working ? "working" : "ready")
    .on("submit", () => send())
    .children(
      h.textarea
        .class(textareaVariants({
          size: "sm",
          autoResize: true,
          class: "max-h-48 border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:outline-none"
        }))
        .attrs({
          "aria-label": options.label ?? "Message",
          placeholder: options.placeholder ?? "Ask anything",
          rows: "1",
          ...(disabled ? { disabled: "" } : {})
        })
        .ref(chatComposerRef(options.key))
        .value(options.value)
        .on("input", ({ value }) => options.onInput(value))
        .on(
          "keydown",
          ({ composing, key, shift }) => (key === "Enter" && !shift && !composing ? send() : undefined),
          { preventDefault: true }
        ),
      h.div.class("flex items-center justify-end gap-2").children(
        stop === undefined
          ? h.button
            .class(buttonVariants({ size: "sm" }))
            .attrs({ type: "submit", "data-send": "", ...(canSend ? {} : { "aria-disabled": "true" }) })
            .children(options.sendLabel ?? "Send")
          : h.button
            .class(buttonVariants({ size: "sm", variant: "outline" }))
            .attrs({ type: "button", "data-stop": "" })
            .on("click", () => stop)
            .children(options.stopLabel ?? "Stop")
      )
    )
}
