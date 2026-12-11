import { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

const Field = Html.ref("TagInputField", "input")

/**
 * The field of the tag input mounted with this `key`. Removing a tag with its
 * own button removes the focused button, so focus it in your `onRemove`
 * update: `.run(HtmlCommand.Focus.make({ ref: tagInputRef("tags") }).pipe(Command.asNoop))`.
 */
export const tagInputRef = (key: string) => Field.at(key)

/**
 * A field that collects tags: type one and press Enter or a comma to add it,
 * Backspace in an empty field to remove the last, or a tag's own button.
 * The tags are a list a screen reader can count, and each remove button
 * names its tag.
 *
 * It holds no state: pass the `tags` and the `draft`, and apply what
 * `onAdd` and `onRemove` ask. A blank or repeated tag is not added. Give it a
 * `key` and focus `tagInputRef(key)` after a removal, so keyboard focus
 * isn't lost with the removed button.
 */
export const TagInput = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: it names the field `tagInputRef(key)` returns. */
    readonly key?: string | undefined
    /** Names the field and the list of tags for a screen reader, such as "Tags". Not shown. */
    readonly label: string
    /** The tags added so far, in order. */
    readonly tags: ReadonlyArray<string>
    /** What is typed in the field now, kept in your model. */
    readonly draft: string
    /** The message to send as the field changes. Store the value as `draft`. */
    readonly onDraft: (value: string) => Msg
    /** The message to send to add a tag, already trimmed. Add it to `tags` and clear `draft`. */
    readonly onAdd: (tag: string) => Msg
    /** The message to send to remove a tag. Take it out of `tags`. */
    readonly onRemove: (tag: string) => Msg
    /** The field's hint text. "Add a tag" by default. */
    readonly placeholder?: string | undefined
    /** Names each tag's remove button. "Remove <tag>" by default. */
    readonly removeLabel?: ((tag: string) => string) | undefined
    /** The most tags allowed. At the limit the field turns read-only, keeping focus, and its hint says why. */
    readonly max?: number | undefined
    /** The field's hint at the limit. "Remove a tag to add another" by default. */
    readonly fullPlaceholder?: string | undefined
    /** Disables the field and every remove button. */
    readonly disabled?: boolean | undefined
    readonly class?: string | undefined
  }
) => {
  const tag = options.draft.trim()
  const full = options.max !== undefined && options.tags.length >= options.max
  const canAdd = tag !== "" && !full && !options.tags.includes(tag)
  const last = options.tags.at(-1)
  const disabled = options.disabled === true
  const removeLabel = options.removeLabel ?? ((each: string) => `Remove ${each}`)
  return h.div
    .class(cn(
      "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 text-[13px] " +
        "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
      disabled && "cursor-not-allowed bg-muted",
      options.class
    ))
    .attr("data-tag-input", "")
    .children(
      options.tags.length === 0 ? "" : h.ul.class("contents").attr("aria-label", options.label).children(
        ...options.tags.map((each) =>
          h.li.class("inline-flex items-center gap-1 rounded-sm bg-secondary py-0.5 pe-0.5 ps-2 text-secondary-foreground").children(
            h.span.children(each),
            h.button
              // 20px to look at, with a 28px area to hit (WCAG 2.5.8).
              .class(
                "relative grid size-5 place-items-center rounded-xs text-muted-foreground after:absolute after:-inset-1 " +
                  "hover:bg-background hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
              )
              .attrs({ type: "button", "aria-label": removeLabel(each), ...(disabled ? { disabled: "" } : {}) })
              .on("click", () => options.onRemove(each))
              .children(
                h.svg.class("size-3").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                  h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
                )
              )
          )
        )
      ),
      (options.key === undefined ? h.input : h.input.ref(Field.at(options.key)))
        // The box around it draws the focus outline.
        .class("h-6 min-w-24 flex-1 bg-transparent outline-none placeholder:text-muted-foreground")
        .attrs({
          "aria-label": options.label,
          placeholder: full ? options.fullPlaceholder ?? "Remove a tag to add another" : options.placeholder ?? "Add a tag",
          enterkeyhint: "done",
          ...(disabled ? { disabled: "" } : full ? { readonly: "" } : {})
        })
        .value(options.draft)
        .on("input", ({ value }) =>
          // A comma typed or pasted at the end adds what is before it.
          value.endsWith(",") && value.slice(0, -1).trim() !== "" && !options.tags.includes(value.slice(0, -1).trim())
            ? options.onAdd(value.slice(0, -1).trim())
            : options.onDraft(value))
        .on(
          "keydown",
          ({ composing, key }) =>
            composing
              ? undefined
              : key === "Enter"
              ? canAdd ? options.onAdd(tag) : undefined
              : key === "Backspace" && options.draft === "" && last !== undefined
              ? options.onRemove(last)
              : undefined,
          { preventDefault: true }
        )
    )
}
