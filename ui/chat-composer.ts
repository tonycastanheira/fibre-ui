import { Html } from "effect/ui/html"
import type { View } from "effect/ui"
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
 * While `working`, Enter leaves the draft as it is.
 * While `working`, the field still takes typing, so the next message can be
 * ready, but only the stop button acts.
 */
export const ChatComposer = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Needed when a view has more than one composer; `chatComposerRef(key)` then finds its field. `"chat"` by default. */
    readonly key?: string | undefined
    /** The draft, kept in the model. */
    readonly value: string
    /** The message to send with the new draft on each keystroke. */
    readonly onInput: (value: string) => Msg
    /** The message to send when the draft is sent, by Enter or the send button. Clear `value` when it arrives. */
    readonly onSend: Msg
    /** True while the agent works: sending waits, and the stop button shows if there is `onStop`. */
    readonly working?: boolean | undefined
    /** Without it, no stop button shows while working, and sending waits. */
    readonly onStop?: Msg | undefined
    /** Names the field for a screen reader; "Message" by default. Not shown. */
    readonly label?: string | undefined
    /** Shown in the empty field; "Ask anything" by default. */
    readonly placeholder?: string | undefined
    /** The send button's text; "Send" by default. */
    readonly sendLabel?: string | undefined
    /** The stop button's text; "Stop" by default. */
    readonly stopLabel?: string | undefined
    /** Turns the field off and hides the attach button, such as while signed out. */
    readonly disabled?: boolean | undefined
    /** Shown above the field, such as the message's `Attachments`. */
    readonly attachments?: View.Content<Msg> | undefined
    /**
     * Files chosen with the attach button or pasted into the field. Without
     * it there's no attach button. Send the files to a Command that uploads
     * them; keep only their facts, `attachmentOf(file, id)`, in the model.
     */
    readonly onFiles?: ((files: ReadonlyArray<File>) => Msg) | undefined
    /** Which files the attach button offers, as `<input accept>` takes. */
    readonly accept?: string | undefined
    /** Names the attach button; "Attach files" by default. */
    readonly attachLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const working = options.working === true
  const disabled = options.disabled === true
  const canSend = !working && !disabled && options.value.trim() !== ""
  const send = () => (canSend ? options.onSend : undefined)
  const stop = working ? options.onStop : undefined
  const onFiles = disabled ? undefined : options.onFiles
  // The field draws no outline of its own; the whole composer shows the
  // full-strength focus outline while the field has focus. The buttons show
  // their own.
  return h.form
    .class(cn(
      "grid gap-2 rounded-lg border bg-card p-2",
      "has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-ring",
      options.class
    ))
    .attr("data-chat-composer", working ? "working" : "ready")
    .on("submit", () => send())
    .children(
      options.attachments ?? "",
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
        .on("paste", ({ files }) => (files.length > 0 && onFiles !== undefined ? onFiles(files) : undefined), { preventDefault: true })
        .on(
          "keydown",
          // Enter sends. While the agent works it keeps the draft as it is,
          // rather than adding a line the next send would carry: returning a
          // message is what cancels the key.
          ({ composing, key, shift }) =>
            key === "Enter" && !shift && !composing
              ? (send() ?? (working ? options.onInput(options.value) : undefined))
              : undefined,
          { preventDefault: true }
        ),
      h.div.class("flex items-center justify-end gap-2").children(
        onFiles === undefined
          ? ""
          : h.label
            .class(buttonVariants({
              variant: "ghost",
              size: "icon-sm",
              class: "me-auto cursor-pointer text-muted-foreground has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring"
            }))
            .attrs({ title: options.attachLabel ?? "Attach files", "data-attach": "" })
            .children(
              h.input
                .class("sr-only")
                .attrs({
                  type: "file",
                  multiple: "",
                  "aria-label": options.attachLabel ?? "Attach files",
                  ...(options.accept === undefined ? {} : { accept: options.accept })
                })
                .value("")
                .on("change", ({ files }) => (files.length > 0 ? onFiles(files) : undefined)),
              h.svg.class("size-4").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                h.path.attrs({
                  d: "M13 7.5l-5 5a3.2 3.2 0 0 1-4.5-4.5l5.5-5.5a2.1 2.1 0 0 1 3 3L6.5 11a1 1 0 0 1-1.5-1.5L10 4.5",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.3",
                  "stroke-linecap": "round"
                })
              )
            ),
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
