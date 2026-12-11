import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { buttonVariants, type ButtonSize, type ButtonVariant } from "#ui/button"
import { cn } from "#lib/cn"

const Message = UiSchema.TaggedEnum({
  Clicked: {},
  Copied: {},
  FailedToCopy: {},
  Reset: { at: Schema.Number }
})

// `writeText` runs as the Command starts, still inside the click, so the
// browser sees the press that asked for it.
const WriteText = Command.make("fibre/WriteText", { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.match({ onSuccess: () => Message.Copied(), onFailure: () => Message.FailedToCopy() })
  ))

// Goes back to the copy icon after a while. `at` drops a reset that a later
// press has made stale.
const ResetLater = Command.make("fibre/ResetLater", { args: { at: Schema.Number } }, ({ at }) =>
  Effect.sleep("2 seconds").pipe(Effect.as(Message.Reset({ at }))))

const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg
    .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
    .children(
      h.path.attrs({
        d,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "1.6",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      })
    )

const copyIcon = "M5.5 5.5V3.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M3.5 5.5h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z"
const doneIcon = "M3.5 8.5l3 3 6-7"

/**
 * A button that copies `text` to the clipboard, then shows a tick and says
 * "Copied" for two seconds. `label` names what it copies, such as "Copy the
 * command". It says "Couldn't copy" if the browser refuses.
 *
 * Mount it with a `key`: `CopyButton(h, { key: "install", props: { text, label: "Copy" } })`.
 */
export const CopyButton = Html.component({
  name: "CopyButton",
  props: Schema.Struct({
    /** What goes on the clipboard. */
    text: Schema.String,
    /** Names the button, such as "Copy the command". With `showLabel` it is shown, and the shown words are the name. */
    label: Schema.String,
    /** Said, and shown with `showLabel`, after a copy. "Copied" by default. */
    copiedLabel: Schema.optionalKey(Schema.String),
    /** Said, and shown with `showLabel`, when the browser refuses. "Couldn't copy" by default. */
    failedLabel: Schema.optionalKey(Schema.String),
    /** Shown as the browser's tooltip on hover, such as `label` again on an icon-only button. None by default. */
    title: Schema.optionalKey(Schema.String),
    /** Shows `label` beside the icon. Icon only by default. */
    showLabel: Schema.optionalKey(Schema.Boolean),
    /** The button's look. `ghost` by default. */
    variant: Schema.optionalKey(Schema.Literals(["default", "secondary", "outline", "ghost"])),
    /** The button's size. `icon-sm` by default, or `sm` with `showLabel`. */
    size: Schema.optionalKey(Schema.Literals(["default", "sm", "icon", "icon-sm"])),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ result: Schema.Literals(["idle", "copied", "failed"]), presses: Schema.Number }),
  message: Message
}).make({
  init: () => ({ result: "idle" as const, presses: 0 }),
  update: {
    Clicked: ($) => $.set({ ...$.model, presses: $.model.presses + 1 }).run(WriteText.make({ text: $.props.text })),
    Copied: ($) => $.set({ ...$.model, result: "copied" }).run(ResetLater.make({ at: $.model.presses })),
    FailedToCopy: ($) => $.set({ ...$.model, result: "failed" }).run(ResetLater.make({ at: $.model.presses })),
    Reset: ($, { at }) => (at === $.model.presses ? { ...$.model, result: "idle" as const } : $.model)
  },
  view: (h, model) => {
    const said = model.result === "copied"
      ? h.props.copiedLabel ?? "Copied"
      : model.result === "failed"
      ? h.props.failedLabel ?? "Couldn't copy"
      : ""
    const showLabel = h.props.showLabel === true
    const variant = h.props.variant ?? "ghost"
    const transparent = variant === "ghost" || variant === "outline"
    // `contents` keeps the wrapper out of the layout, so the button sits in its
    // parent's flex or grid as before.
    return h.span.class("contents").children(
      h.button
        .class(buttonVariants({
          variant: variant satisfies ButtonVariant,
          size: (h.props.size ?? (showLabel ? "sm" : "icon-sm")) satisfies ButtonSize,
          // The done colour is for the see-through looks: on a filled one it falls short of 4.5:1.
          class: cn("motion-reduce:transition-none", model.result === "copied" && transparent && "text-agent-done", h.props.class)
        }))
        .attrs({
          type: "button",
          // With the label shown, the words are the name, so the name always holds what's
          // on screen, "Copied" included (WCAG 2.5.3). Icon only, `label` names it.
          ...(showLabel ? {} : { "aria-label": h.props.label }),
          "data-result": model.result,
          ...(h.props.title === undefined ? {} : { title: h.props.title })
        })
        .on("click", Message.Clicked())
        .children(
          icon(h, model.result === "copied" ? doneIcon : copyIcon),
          showLabel ? h.span.children(said === "" ? h.props.label : said) : ""
        ),
      // Said out loud once, without moving focus. A sibling of the button, not
      // inside it: a button's content is only its name, so a screen reader
      // wouldn't announce a live region in there.
      h.span.class("sr-only").attrs({ role: "status", "data-copy-status": "" }).children(said)
    )
  }
})
