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

/** Every piece of text the inline edit shows or says to a screen reader. */
export type InlineEditLabels = {
  /** Shown at rest when the value is empty and no `placeholder` is given. */
  readonly empty: string
  /** The button's name, given what it edits and the words it shows: "Edit Title: Roadmap". */
  readonly edit: (options: { readonly label: string; readonly value: string }) => string
}

/** The English defaults. */
export const inlineEditLabels: InlineEditLabels = {
  empty: "Empty",
  edit: ({ label, value }) => `Edit ${label}: ${value}`
}

/**
 * Text that turns into a field when pressed, such as a title: Enter or
 * leaving the field saves, Escape cancels. At rest it is a button that says
 * what it edits, so it can be reached and used with the keyboard.
 *
 * It holds no state: pass `editing` and the `draft`. Move focus with
 * `inlineEditRefs(key)` when editing starts and ends, but not on `onLeave`:
 * that is sent when focus has already moved on. Ignore `onSave` and
 * `onLeave` when not editing: the field can send its blur as it goes away.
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
    /** Sent on Enter, and when the field loses focus unless `onLeave` is given. Copy `draft` into `value` then. */
    readonly onSave: Msg
    /**
     * Sent instead of `onSave` when the field loses focus, such as to Tab or a
     * click elsewhere. Save as on `onSave`, but don't move focus: it has already
     * gone where the person sent it. Without it, `onSave` is sent, and an app
     * that focuses the text on `onSave` pulls focus back from where Tab took it.
     */
    readonly onLeave?: Msg | undefined
    /** Sent on Escape. Keep `value` as it was. */
    readonly onCancel: Msg
    /** Shown at rest when `value` is empty, "Empty" by default, and in the empty field while editing. */
    readonly placeholder?: string | undefined
    /** Words for the button's name, given `label`. "Edit" and the label by default. */
    readonly editLabel?: ((label: string) => string) | undefined
    /** Replaces the inline edit's own words, such as for another language. English by default. `placeholder` and `editLabel`, when given, still win. */
    readonly labels?: Partial<InlineEditLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const refs = inlineEditRefs(options.key)
  const labels = { ...inlineEditLabels, ...options.labels }
  const shown = options.value === "" ? options.placeholder ?? labels.empty : options.value
  return options.editing
    ? h.input
      .ref(refs.field)
      .class(cn(
        "-mx-1.5 h-8 w-full rounded-sm border border-input bg-background px-1.5 text-inherit outline-none ring-2 ring-ring",
        options.class
      ))
      .attrs({ "aria-label": options.label, "data-inline-edit": options.key, ...(options.placeholder === undefined ? {} : { placeholder: options.placeholder }) })
      .value(options.draft)
      .on("input", ({ value }) => options.onDraft(value))
      .on("blur", () => options.onLeave ?? options.onSave)
      .on(
        "keydown",
        ({ composing, key }) => composing ? undefined : key === "Enter" ? options.onSave : key === "Escape" ? options.onCancel : undefined,
        { preventDefault: true }
      )
    : h.button
      .ref(refs.trigger)
      .class(cn(
        "-mx-1.5 min-h-8 w-full cursor-text rounded-sm px-1.5 text-start hover:bg-accent",
        options.value === "" && "text-muted-foreground",
        options.class
      ))
      .attrs({
        type: "button",
        // The words shown, placeholder included, end the name, so a voice user can say what they see.
        "aria-label": options.editLabel === undefined
          ? labels.edit({ label: options.label, value: shown })
          : `${options.editLabel(options.label)}: ${shown}`,
        "data-inline-edit": options.key
      })
      .on("click", () => options.onEdit)
      .children(shown)
}
