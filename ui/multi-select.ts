import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Avatar, Combobox } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import { badgeVariants, BadgeRemove } from "#ui/badge"
import {
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxSpinner,
  ComboboxStatus
} from "#ui/combobox"

/** One person, group or other thing a `MultiSelect` can choose. */
export interface MultiSelectOption {
  /** Unique among the options, such as a user's or a group's id. */
  readonly value: string
  /** The name shown on its chip and in the results. */
  readonly label: string
  /** The heading it is listed under in the results, such as "People" or "Groups". */
  readonly group?: string | undefined
  /** A second line in the results, such as an email or "42 members". */
  readonly description?: string | undefined
  /** A picture's URL. Without one, or until it loads, the initials of `label` show. */
  readonly avatar?: string | undefined
}

/** Every piece of text the multi-select shows or says to a screen reader. */
export type MultiSelectLabels = {
  /** Names the list of chips. */
  readonly selected: string
  /** Names a chip's remove button. */
  readonly remove: (options: { readonly label: string }) => string
  /** Said when an option is added. */
  readonly added: (options: { readonly label: string }) => string
  /** Said when an option is removed. */
  readonly removed: (options: { readonly label: string }) => string
  /** The button that shows the chips folded away past the fifth. */
  readonly more: (options: { readonly count: number }) => string
  /** Shown when a search found nothing. */
  readonly noResults: string
  /** Shown and said while results load. */
  readonly searching: string
  /** The hint in the empty field. */
  readonly placeholder: string
  /** Names the hidden button that closes the results, for screen readers. */
  readonly dismiss: string
}

/** The English defaults. */
export const multiSelectLabels: MultiSelectLabels = {
  selected: "Selected",
  remove: ({ label }) => `Remove ${label}`,
  added: ({ label }) => `${label} added`,
  removed: ({ label }) => `${label} removed`,
  more: ({ count }) => `+${count} more`,
  noResults: "No results",
  searching: "Searching…",
  placeholder: "Search",
  dismiss: "Close results"
}

// How many chips show before the rest fold into "+N more".
const shownChips = 5

const OptionSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

// Labels hold functions, which a Schema can't describe: this checks only that
// an object came in.
const Labels = Schema.declare((input: unknown): input is MultiSelectLabels => typeof input === "object" && input !== null)

const Chip = Html.ref("MultiSelectChip", "button")
const More = Html.ref("MultiSelectMore", "button")

// The kit names its input with a ref of its own, so focus goes back to it by
// its id. Nothing to do where there is no document, as in a test host.
const FocusInput = Command.make("fibre/FocusMultiSelectInput", { args: { id: Schema.String } }, ({ id }) =>
  Effect.sync(() => {
    if (typeof document !== "undefined") document.getElementById(id)?.focus()
  }))

const Events = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Changed: { selected: Schema.Array(OptionSchema) },
  Pasted: { text: Schema.String }
})

const Message = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  Picked: { values: Schema.Array(Schema.String) },
  Typed: { text: Schema.String },
  Removed: { value: Schema.String, keyboard: Schema.Boolean },
  PressedFieldKey: { key: Schema.String },
  PressedChipKey: { value: Schema.String, key: Schema.String },
  PressedMoreKey: { key: Schema.String },
  Expanded: { keyboard: Schema.Boolean },
  Pasted: { text: Schema.String },
  Said: { text: Schema.String }
})

const initials = (label: string) =>
  label.split(/\s+/).filter((word) => word !== "").slice(0, 2).map((word) => word.charAt(0)).join("")

// A person's picture or their initials. Decoration: the name is always written beside it.
const OptionAvatar = <Msg>(
  h: Html.H<Msg>,
  options: { readonly key: string; readonly option: MultiSelectOption; readonly class?: string | undefined }
) =>
  Avatar(h, {
    key: options.key,
    props: options.option.avatar === undefined ? {} : { src: options.option.avatar },
    view: (avatar) =>
      AvatarRoot(h, avatar, { size: "xs", variant: "brand", class: options.class }).children(
        AvatarImage(h, avatar, { alt: "" }),
        AvatarFallback(h, avatar, { class: "border-0" })?.attr("aria-hidden", "true").children(initials(options.option.label))
      )
  })

const Internal = Html.component({
  name: "MultiSelect",
  props: Schema.Struct({
    id: Schema.String,
    label: Schema.String,
    selected: Schema.Array(OptionSchema),
    query: Schema.String,
    results: Schema.Array(OptionSchema),
    loading: Schema.Boolean,
    max: Schema.optionalKey(Schema.Number),
    labels: Labels,
    // The app passed `onPaste`, so a paste with commas or new lines goes to it.
    pastes: Schema.Boolean,
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ open: Schema.Boolean, expanded: Schema.Boolean, said: Schema.String }),
  message: Message,
  events: Events
}).make({
  init: () => ({ open: false, expanded: false, said: "" }),
  // What was added and removed is said from the chips the app passes back, so
  // people the app adds itself, as from a paste, are said too.
  onPropsChange: (props, previous) => {
    const values = (options: ReadonlyArray<MultiSelectOption>) => options.map((option) => option.value)
    const added = props.selected.filter((option) => !values(previous.selected).includes(option.value))
    const removed = previous.selected.filter((option) => !values(props.selected).includes(option.value))
    const said = [
      ...added.map((option) => props.labels.added({ label: option.label })),
      ...removed.map((option) => props.labels.removed({ label: option.label }))
    ]
    return said.length === 0 ? undefined : Message.Said({ text: said.join(". ") })
  },
  update: {
    Said: ($, { text }) => ({ ...$.model, said: text }),
    RequestedOpen: ($) => ({ ...$.model, open: true }),
    RequestedClose: ($) => ({ ...$.model, open: false }),
    Typed: ($, { text }) => $.emit(Events.Queried({ query: text })),
    Pasted: ($, { text }) => $.emit(Events.Pasted({ text })),
    Picked: ($, { values }) => {
      const { max, results, selected } = $.props
      const kept = selected.filter((option) => values.includes(option.value))
      const removed = selected.filter((option) => !values.includes(option.value))
      const room = max === undefined ? values.length : Math.max(0, max - kept.length)
      const added = values
        .filter((value) => !selected.some((option) => option.value === value))
        .flatMap((value) => results.filter((option) => option.value === value).slice(0, 1))
        .slice(0, room)
      if (added.length === 0 && removed.length === 0) return $.model
      return $.emit(Events.Changed({ selected: [...kept, ...added] }))
    },
    Removed: ($, { keyboard, value }) => {
      const { id, selected } = $.props
      const index = selected.findIndex((option) => option.value === value)
      const option = selected[index]
      if (option === undefined) return $.model
      const next = selected.filter((each) => each.value !== value)
      const changed = $.emit(Events.Changed({ selected: next }))
      if (!keyboard) return changed
      // Focus the chip that takes its place, or the one before, or the field.
      const neighbour = selected[index + 1] ?? selected[index - 1]
      return neighbour === undefined
        ? changed.run(FocusInput.make({ id }).pipe(Command.asNoop))
        : changed.run(HtmlCommand.Focus.make({ ref: Chip.at(neighbour.value) }).pipe(Command.asNoop))
    },
    PressedFieldKey: ($, { key }) => {
      const { selected } = $.props
      const last = selected.at(-1)
      if (last === undefined) return $.model
      const folded = !$.model.expanded && selected.length > shownChips
      // ArrowLeft goes to the last thing drawn; Backspace opens the fold to reach the last chip.
      if (key === "ArrowLeft" && folded) return $.run(HtmlCommand.Focus.make({ ref: More }).pipe(Command.asNoop))
      return $.set({ ...$.model, expanded: $.model.expanded || folded })
        .run(HtmlCommand.Focus.make({ ref: Chip.at(last.value) }).pipe(Command.asNoop))
    },
    PressedChipKey: ($, { key, value }) => {
      const { id, selected } = $.props
      const folded = !$.model.expanded && selected.length > shownChips
      const shown = folded ? selected.slice(0, shownChips) : selected
      const index = shown.findIndex((option) => option.value === value)
      if (index === -1) return $.model
      const before = shown[index - 1]
      const after = shown[index + 1]
      if (key === "ArrowLeft") {
        return before === undefined ? $.model : $.run(HtmlCommand.Focus.make({ ref: Chip.at(before.value) }).pipe(Command.asNoop))
      }
      return after !== undefined
        ? $.run(HtmlCommand.Focus.make({ ref: Chip.at(after.value) }).pipe(Command.asNoop))
        : folded
        ? $.run(HtmlCommand.Focus.make({ ref: More }).pipe(Command.asNoop))
        : $.run(FocusInput.make({ id }).pipe(Command.asNoop))
    },
    PressedMoreKey: ($, { key }) => {
      const before = $.props.selected[shownChips - 1]
      return key === "ArrowLeft"
        ? before === undefined ? $.model : $.run(HtmlCommand.Focus.make({ ref: Chip.at(before.value) }).pipe(Command.asNoop))
        : $.run(FocusInput.make({ id: $.props.id }).pipe(Command.asNoop))
    },
    Expanded: ($, { keyboard }) => {
      const first = $.props.selected[shownChips]
      const expanded = { ...$.model, expanded: true }
      // The button goes once pressed: from the keyboard, focus the first chip it showed.
      return keyboard && first !== undefined
        ? $.set(expanded).run(HtmlCommand.Focus.make({ ref: Chip.at(first.value) }).pipe(Command.asNoop))
        : expanded
    }
  },
  view: (h, model) => {
    const { id, labels, loading, max, pastes, query, results, selected } = h.props
    const values = selected.map((option) => option.value)
    const full = max !== undefined && selected.length >= max
    const folded = !model.expanded && selected.length > shownChips
    const shown = folded ? selected.slice(0, shownChips) : selected
    // Every value the kit may draw or hold: the results, and the chosen ones a
    // new search left out. A result past `max` can be highlighted but not picked.
    const items = [
      ...results.map((option) => ({
        value: option.value,
        label: option.label,
        ...(option.group === undefined ? {} : { group: option.group }),
        ...(full && !values.includes(option.value) ? { disabled: true } : {})
      })),
      ...selected.filter((option) => !results.some((each) => each.value === option.value))
        .map((option) => ({ value: option.value, label: option.label }))
    ]
    const shownResults = items.slice(0, results.length)
    const resultOf = (value: string) => results.find((option) => option.value === value)
    const nameOf = (value: string) => resultOf(value)?.label ?? value

    const chip = (option: MultiSelectOption) =>
      h.li
        .key(option.value)
        .class(badgeVariants({
          variant: "secondary",
          size: "lg",
          class: "max-w-full min-w-0 gap-1 ps-0.5 pe-1.5 font-normal " +
            // The chip shows the ring while its remove button has focus.
            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-ring"
        }))
        .attr("data-chip", option.value)
        .children(
          OptionAvatar(h, { key: `chip-${option.value}`, option, class: "size-5 text-[9px]" }),
          h.span.class("min-w-0 truncate").children(option.label),
          BadgeRemove(h, { label: labels.remove({ label: option.label }), class: "me-0 outline-none" })
            .ref(Chip.at(option.value))
            .attrs({ tabindex: "-1", "aria-keyshortcuts": "Backspace Delete" })
            .on("click", Message.Removed({ value: option.value, keyboard: false }))
            .on(
              "keydown",
              ({ alt, ctrl, key, meta }) =>
                alt || ctrl || meta
                  ? undefined
                  : key === "ArrowLeft" || key === "ArrowRight"
                  ? Message.PressedChipKey({ value: option.value, key })
                  : ["Backspace", "Delete", "Enter", " "].includes(key)
                  // Handled here rather than by the button's click, so focus can move to a neighbour.
                  ? Message.Removed({ value: option.value, keyboard: true })
                  : undefined,
              { preventDefault: true }
            )
        )


    return Combobox(h, {
      props: {
        id,
        open: model.open,
        inputValue: query,
        items,
        filteredItems: shownResults,
        value: values,
        multiple: true,
        autoHighlight: true,
        // A press on the field only focuses it, so removing a chip doesn't open the results.
        openOnInputClick: false,
        dismissLabel: labels.dismiss
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpen(),
        RequestedClose: () => Message.RequestedClose(),
        // Escape in a closed field clears the kit's value: only its text should go.
        Picked: ({ reason, value }) =>
          reason === "escape-key"
            ? undefined
            : Message.Picked({ values: Array.isArray(value) ? value : typeof value === "string" ? [value] : [] }),
        RequestedInputValue: ({ inputValue }) => (inputValue === query ? undefined : Message.Typed({ text: inputValue })),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) => {
        const item = (option: { readonly value: string }) => {
          const result = resultOf(option.value)
          return ComboboxItem(h, combobox, { value: option.value, class: "min-h-10" }).children(
            result === undefined ? "" : OptionAvatar(h, { key: `result-${option.value}`, option: result }),
            h.span.class("grid min-w-0").children(
              h.span.class("truncate").children(nameOf(option.value)),
              result?.description === undefined ? "" : h.span.class("truncate text-xs text-muted-foreground").children(result.description)
            ),
            ComboboxItemIndicator(h, combobox, { value: option.value })
          )
        }
        return h.div.class(cn("grid w-full max-w-md", h.props.class)).attr("data-multi-select", id).children(
          ComboboxLabel(h, combobox).children(h.props.label),
          ComboboxInputGroup(h, combobox, { class: "h-auto w-full items-start pe-2" }).children(
            h.div.class("flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 ps-1").children(
              selected.length === 0
                ? ""
                : h.ul.class("flex max-w-full min-w-0 flex-wrap gap-1").attr("aria-label", labels.selected).children(...shown.map(chip)),
              folded
                ? h.button
                  .ref(More)
                  .class(cn(
                    badgeVariants({ variant: "outline", size: "lg" }),
                    "cursor-pointer transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground " +
                      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                  ))
                  .attrs({ type: "button", "aria-expanded": "false", "data-more": "" })
                  .on("click", Message.Expanded({ keyboard: false }))
                  .on(
                    "keydown",
                    ({ key }) =>
                      key === "ArrowLeft" || key === "ArrowRight"
                        ? Message.PressedMoreKey({ key })
                        : key === "Enter" || key === " "
                        ? Message.Expanded({ keyboard: true })
                        : undefined,
                    { preventDefault: true }
                  )
                  .children(labels.more({ count: selected.length - shownChips }))
                : "",
              ComboboxInput(
                h,
                combobox,
                { class: "h-6 min-w-24 ps-1.5" }
              )
                .attrs(selected.length === 0 ? { placeholder: labels.placeholder } : {})
                .on(
                  "keydown",
                  ({ alt, composing, ctrl, key, meta, selectionEnd, selectionStart, shift }) =>
                    composing || alt || ctrl || meta || shift || selected.length === 0
                      ? undefined
                      : (key === "Backspace" && query === "") ||
                          (key === "ArrowLeft" && selectionStart === 0 && selectionEnd === 0)
                      ? Message.PressedFieldKey({ key })
                      : undefined,
                  { preventDefault: true }
                )
                .on(
                  "paste",
                  ({ text }) => (pastes && /[,\n]/.test(text) ? Message.Pasted({ text }) : undefined),
                  { preventDefault: true }
                )
            ),
            loading ? ComboboxSpinner(h, { class: "mt-2" }) : ""
          ),
          ComboboxPositioner(h, combobox).children(
            ComboboxPopup(h, combobox).children(
              ComboboxStatus(h, combobox).children(loading ? labels.searching : ""),
              ComboboxEmpty(h, combobox).children(!loading && query !== "" ? labels.noResults : ""),
              ComboboxList(h, combobox).children(
                ...combobox.groups.map(({ items: grouped, key }) =>
                  key === undefined
                    ? h.div.key("ungrouped").class("grid").children(...grouped.map(item))
                    : ComboboxGroup(h, combobox, { group: key }).children(
                      ComboboxGroupLabel(h, combobox, { group: key }).children(key),
                      ...grouped.map(item)
                    )
                )
              )
            )
          ),
          // Adds and removes, said once each.
          h.span.class("sr-only").attrs({ role: "status", "data-multi-select-status": "" }).children(model.said)
        )
      }
    })
  }
})

/**
 * A field that chooses several people, groups or other things from search
 * results. Each choice shows as a chip with a remove button; past five, the
 * rest fold into "+N more", which expands. Results are grouped under their
 * `group`, and a chosen one shows a tick: choosing it again removes it.
 *
 * It holds no data: the app searches as `onQuery` reports the text, passes
 * the `results` (and `loading` while it waits), and stores what `onChange`
 * sends as `selected`. Enter adds the highlighted result. Backspace in the
 * empty field focuses the last chip, and Backspace again removes it.
 * Pasting text with commas or new lines sends it to `onPaste`, when given,
 * instead of typing it, so the app can look up a list of emails.
 */
export const MultiSelect = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the input's id and the component's key. */
    readonly id: string
    /** The visible label above the field, such as "People and groups". */
    readonly label: string
    /** What is chosen now, in order. */
    readonly selected: ReadonlyArray<MultiSelectOption>
    /** The text in the field, kept in your model. */
    readonly query: string
    /** What the app found for `query`, already filtered. Give each a `group` to list them under headings. */
    readonly results: ReadonlyArray<MultiSelectOption>
    /** The app is still searching: shows a spinner and says `labels.searching`. */
    readonly loading?: boolean | undefined
    /** The message to send as the text changes. Store it as `query` and search. */
    readonly onQuery: (query: string) => Msg
    /** The message to send with the whole new choice. Store it as `selected`. */
    readonly onChange: (selected: ReadonlyArray<MultiSelectOption>) => Msg
    /** Pasted text with commas or new lines, such as a list of emails, for the app to resolve. Without it, the text is pasted into the field. */
    readonly onPaste?: ((text: string) => Msg) | undefined
    /** The most options that can be chosen. Past it, other results can't be picked. No limit when left out. */
    readonly max?: number | undefined
    /** Words, for another language. See `MultiSelectLabels`. */
    readonly labels?: Partial<MultiSelectLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels: MultiSelectLabels = { ...multiSelectLabels, ...options.labels }
  return Internal(h, {
    key: options.id,
    props: {
      id: options.id,
      label: options.label,
      selected: options.selected,
      query: options.query,
      results: options.results,
      loading: options.loading === true,
      labels,
      pastes: options.onPaste !== undefined,
      ...(options.max === undefined ? {} : { max: options.max }),
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: {
      Queried: ({ query }) => options.onQuery(query),
      Changed: ({ selected }) => options.onChange(selected),
      Pasted: ({ text }) => options.onPaste?.(text)
    }
  })
}
