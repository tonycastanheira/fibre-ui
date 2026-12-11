import { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

const Field = Html.ref("InlineEditField", "input")
const Trigger = Html.ref("InlineEditTrigger", "button")

/**
 * The field of the inline edit mounted with `key`, and the text's button.
 * When `onEdit` arrives, focus the field and select its text, so typing
 * replaces it; when `onSave` or `onCancel` does, focus the button, so focus
 * doesn't fall to the page when the field goes away:
 *
 * ```ts
 * Edit: ($) =>
 *   $.set({ ...$.model, editing: true, draft: $.model.title })
 *     .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop))
 *     .run(HtmlCommand.Select.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop))
 * ```
 */
export const inlineEditRefs = (key: string) => ({ field: Field.at(key), trigger: Trigger.at(key) })

/**
 * Text that turns into a field when pressed, such as a title: Enter or
 * leaving the field saves, Escape cancels. At rest it is a button that says
 * what it edits, so it can be reached and used with the keyboard.
 *
 * It holds no state: pass `editing` and the `draft`. Move focus with
 * `inlineEditRefs(key)` when editing starts and ends. Ignore `onSave` when
 * not editing: the field can send its blur as it goes away after Escape.
 */
export const InlineEdit = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: it names the refs `inlineEditRefs(key)` returns. */
    readonly key: string
    /** What it edits, such as "Title": the button reads "Edit Title". */
    readonly label: string
    /** The saved text, shown at rest. */
    readonly value: string
    /** Shows the field instead of the text. Set it from `onEdit`; clear it on `onSave` and `onCancel`. */
    readonly editing: boolean
    /** The field's text while editing. Copy `value` into it on `onEdit`. */
    readonly draft: string
    /** Sent when the text is pressed. */
    readonly onEdit: Msg
    /** Sent with the field's text on each keystroke. */
    readonly onDraft: (value: string) => Msg
    /** Sent on Enter and when the field loses focus. Copy `draft` into `value` then. */
    readonly onSave: Msg
    /** Sent on Escape. Keep `value` as it was. */
    readonly onCancel: Msg
    /** Shown at rest when `value` is empty. "Empty" by default. */
    readonly placeholder?: string | undefined
    /** Words for the button's name, given `label`. "Edit" and the label by default. */
    readonly editLabel?: ((label: string) => string) | undefined
    readonly class?: string | undefined
  }
) => {
  const refs = inlineEditRefs(options.key)
  return options.editing
    ? h.input
      .ref(refs.field)
      .class(cn(
        "-mx-1.5 h-8 w-full rounded-sm border border-input bg-background px-1.5 text-inherit outline-none ring-2 ring-ring/40",
        options.class
      ))
      .attrs({ "aria-label": options.label, "data-inline-edit": options.key })
      .value(options.draft)
      .on("input", ({ value }) => options.onDraft(value))
      .on("blur", () => options.onSave)
      .on(
        "keydown",
        ({ composing, key }) => composing ? undefined : key === "Enter" ? options.onSave : key === "Escape" ? options.onCancel : undefined,
        { preventDefault: true }
      )
    : h.button
      .ref(refs.trigger)
      .class(cn(
        "-mx-1.5 min-h-8 w-full cursor-text rounded-sm px-1.5 text-left hover:bg-accent",
        options.value === "" && "text-muted-foreground",
        options.class
      ))
      .attrs({
        type: "button",
        "aria-label": `${(options.editLabel ?? ((label: string) => `Edit ${label}`))(options.label)}: ${options.value}`,
        "data-inline-edit": options.key
      })
      .on("click", () => options.onEdit)
      .children(options.value === "" ? options.placeholder ?? "Empty" : options.value)
}
