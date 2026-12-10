import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A field that collects tags: type one and press Enter or a comma to add it,
 * Backspace in an empty field to remove the last, or a tag's own button.
 * The tags are a list a screen reader can count, and each remove button
 * names its tag.
 *
 * It holds no state: pass the `tags` and the `draft`, and apply what
 * `onAdd` and `onRemove` ask. A blank or repeated tag is not added.
 */
export const TagInput = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly tags: ReadonlyArray<string>
    readonly draft: string
    readonly onDraft: (value: string) => Msg
    readonly onAdd: (tag: string) => Msg
    readonly onRemove: (tag: string) => Msg
    readonly placeholder?: string | undefined
    readonly removeLabel?: ((tag: string) => string) | undefined
    readonly max?: number | undefined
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
        "focus-within:ring-2 focus-within:ring-ring/40",
      disabled && "opacity-50",
      options.class
    ))
    .attr("data-tag-input", "")
    .children(
      options.tags.length === 0 ? "" : h.ul.class("contents").attr("aria-label", options.label).children(
        ...options.tags.map((each) =>
          h.li.class("inline-flex items-center gap-1 rounded-sm bg-secondary py-0.5 pr-0.5 pl-2 text-secondary-foreground").children(
            h.span.children(each),
            h.button
              .class("grid size-5 place-items-center rounded-xs text-muted-foreground hover:bg-background hover:text-foreground")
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
      h.input
        .class("h-6 min-w-24 flex-1 bg-transparent outline-none placeholder:text-muted-foreground")
        .attrs({
          "aria-label": options.label,
          placeholder: options.placeholder ?? "Add a tag",
          enterkeyhint: "done",
          ...(disabled || full ? { disabled: "" } : {})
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
