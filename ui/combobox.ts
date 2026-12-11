import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Combobox } from "effect/ui/kit"
import { Check, ChevronDown, X } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"
import { PositionerPopup } from "#ui/positioning"

/** What the kit's `Combobox` hands its `view`: the parts these functions style. */
export type ComboboxParts = Component.Headless.Parts<typeof Combobox>

/**
 * The names of the combobox's icon buttons, which a screen reader says.
 * Pass any of them as `labels` to the part that draws the button.
 */
export type ComboboxLabels = {
  /** `ComboboxClear`: clears the text and the value. */
  readonly clear: string
  /** `ComboboxTrigger`: opens and closes the list. */
  readonly open: string
  /** `ComboboxChipRemove`: removes its chip's value. */
  readonly remove: string
}

/** The English defaults, the same names the kit gives the buttons. */
export const comboboxLabels: ComboboxLabels = {
  clear: "Clear",
  open: "Open popup",
  remove: "Remove"
}

// A 24px square icon button inside the input group. It never takes focus:
// the kit keeps focus in the input.
const iconButton =
  "grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground transition-colors motion-reduce:transition-none " +
  "hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none"

const item =
  "relative flex min-h-7.5 cursor-default items-center gap-2 rounded-sm py-1 ps-2 pe-8 select-none " +
  "transition-colors motion-reduce:transition-none " +
  // Focus stays in the input, so the highlight is the focus indicator: a
  // 2px ring as strong as the real one, and the accent background.
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground " +
  "data-[highlighted]:outline-2 data-[highlighted]:-outline-offset-2 data-[highlighted]:outline-ring data-[highlighted]:outline-solid " +
  "data-[selected]:font-medium data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"

/** The label above the input. It names the input and the list, and a click on it focuses the input. */
export const ComboboxLabel = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) => parts.label(h.div.class(cn("mb-1.5 text-[13px] leading-none font-medium text-foreground", options.class)))

/**
 * The field around the input and its buttons, and what the list lines up
 * with: 240px wide, 34px tall, flat with a hairline border. It shows the
 * focus ring while the input has focus, grows to fit chips, and has the
 * muted background of a read-only input with the kit's `readOnly`.
 */
export const ComboboxInputGroup = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.inputGroup(h.div.class(cn(
    "flex min-h-8.5 w-60 max-w-full items-center gap-0.5 rounded-md border border-input bg-background pe-1 text-[13px] text-foreground " +
      "transition-colors motion-reduce:transition-none " +
      "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring data-[disabled]:opacity-50 " +
      // Read-only, as a read-only input: muted.
      "data-[readonly]:bg-muted",
    options.class
  )))

/** The text input, the combobox itself. The input group draws its focus ring. */
export const ComboboxInput = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.input(h.input.class(cn(
    "h-8 min-w-12 flex-1 bg-transparent ps-3 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
    options.class
  )))

/**
 * A cross that clears the text and the value. It is drawn only while there
 * is something to clear, so chain on it with `?.`. Name it for what it
 * clears with `aria-label`; it is `labels.clear`, "Clear", otherwise.
 */
export const ComboboxClear = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** Your own wording for the button's name, such as a translation. See `ComboboxLabels`. */
    readonly labels?: Partial<ComboboxLabels> | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.clear({
    element: h.button.class(cn(iconButton, options.class)).attr("aria-label", options.labels?.clear ?? comboboxLabels.clear)
  })?.children(Icon(h, { icon: X, class: "size-3.5" }))

/**
 * A chevron that opens and closes the list. Name it with `aria-label`, such
 * as "Show all wards"; it is `labels.open`, "Open popup", otherwise.
 */
export const ComboboxTrigger = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** Your own wording for the button's name, such as a translation. See `ComboboxLabels`. */
    readonly labels?: Partial<ComboboxLabels> | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.trigger(h.button.class(cn(iconButton, options.class)).attr("aria-label", options.labels?.open ?? comboboxLabels.open)).children(parts.icon(h.span.class("flex")).children(Icon(h, { icon: ChevronDown, class: "size-3.5" })))

/**
 * With `inputInPopup`, the control itself: a button that shows the picked
 * label, or the placeholder in muted text, with a chevron. It is a
 * combobox, named by `ComboboxLabel`, and opens a popup with a
 * `ComboboxSearchInput` at its top.
 */
export const ComboboxButton = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.trigger(h.button.class(cn(
    "inline-flex h-8.5 w-60 max-w-full items-center justify-between gap-2 rounded-md border border-input bg-background ps-3 pe-2.5 " +
      "text-[13px] text-foreground transition-colors motion-reduce:transition-none hover:bg-muted/60 " +
      "data-[popup-open]:border-ring data-[disabled]:opacity-50 data-[readonly]:bg-muted data-[readonly]:hover:bg-muted",
    options.class
  ))).children(
    parts.value(h.span.class("min-w-0 truncate text-start data-[placeholder]:text-muted-foreground")),
    parts.icon(h.span.class("flex shrink-0 text-muted-foreground")).children(Icon(h, { icon: ChevronDown, class: "size-3.5" }))
  )

/**
 * With `multiple`, the chips and the input, inside the input group: put a
 * `ComboboxChip` for each value, then the input. A screen reader hears
 * which value was removed.
 */
export const ComboboxChips = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) => parts.chips(h.div.class(cn("flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 ps-1 [&>input]:ps-1.5", options.class)))

/**
 * One picked value, as a chip with a `ComboboxChipRemove` at its end. The
 * arrow keys move between chips, and Backspace or Delete removes the
 * focused one, which shows the focus ring.
 */
export const ComboboxChip = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** The picked value this chip shows. It also keys the chip. */
    readonly value: string
    readonly class?: string | undefined
  }
) =>
  parts.chip({
    element: h.div.class(cn(
      "inline-flex h-6 max-w-full items-center gap-0.5 rounded-sm bg-secondary ps-2 pe-0.5 text-xs text-secondary-foreground " +
        "data-[disabled]:opacity-50",
      options.class
    )),
    value: options.value
  })

/** The cross that removes its chip's value: 20px to see, 24px to hit. */
export const ComboboxChipRemove = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** The value its chip shows, which the button removes. */
    readonly value: string
    /** The button's name for a screen reader, such as "Remove Cardiology". `labels.remove`, "Remove", when left out. */
    readonly label?: string | undefined
    /** Your own wording for the button's name, such as a translation. See `ComboboxLabels`. */
    readonly labels?: Partial<ComboboxLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const button = h.button.class(cn(
    "relative grid size-5 place-items-center rounded-xs text-muted-foreground after:absolute after:-inset-0.5 " +
      "transition-colors motion-reduce:transition-none hover:bg-background hover:text-foreground [&>svg]:size-3",
    options.class
  ))
  return parts.chipRemove({
    element: button.attr("aria-label", options.label ?? options.labels?.remove ?? comboboxLabels.remove),
    value: options.value
  }).children(Icon(h, { icon: X, class: "size-3.5" }))
}

/** The positioner the kit places under the input group, in the top layer. It only holds the popup. */
export const ComboboxPositioner = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) => parts.positioner(h.div.class(cn("z-50 overflow-visible bg-transparent text-inherit outline-none", options.class)))

/**
 * The list's surface: as wide as the input group and at least 192px, up to
 * 320px tall or the room left on screen, scrolling inside. It fades and
 * grows from the input.
 */
export const ComboboxPopup = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.popup(PositionerPopup(h, {
    class: cn(
      "w-(--anchor-width) min-w-48 max-h-[min(20rem,var(--available-height))] scroll-py-1 gap-0 p-1 " +
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      options.class
    )
  }))

/**
 * With `inputInPopup`, the search field at the top of the popup. Its
 * `placeholder` is also its name for a screen reader.
 */
export const ComboboxSearchInput = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** The hint in the field, such as "Search wards". It is also the field's `aria-label`, so always pass it. */
    readonly placeholder?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const input = h.input.class(cn(
    "mb-1 h-8 w-full rounded-sm border border-input bg-background px-2 text-[13px] placeholder:text-muted-foreground",
    options.class
  ))
  return parts.input(
    options.placeholder === undefined ? input : input.attrs({ placeholder: options.placeholder, "aria-label": options.placeholder })
  )
}

/** The listbox around the options. */
export const ComboboxList = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) => parts.list(h.div.class(cn("grid scroll-py-1 outline-none", options.class)))

/**
 * One option. The highlighted one gets the accent background and a 2px
 * ring, as focus stays in the input; the picked one has medium-weight text
 * and a tick. A disabled option is dimmed and can't be picked.
 */
export const ComboboxItem = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** The `value` of this option's entry in the kit's `items`. */
    readonly value: string
    readonly class?: string | undefined
  }
) => parts.item({ element: h.div.class(cn(item, options.class)), value: options.value })

/** A tick at the end of the picked option, in the brand colour. Drawn only while its option is picked, and hidden from screen readers. */
export const ComboboxItemIndicator = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** The same `value` as the option it sits in. */
    readonly value: string
    readonly class?: string | undefined
  }
) =>
  parts.itemIndicator({
    element: h.span.class(cn("absolute end-2 flex size-4 items-center justify-center text-brand", options.class)),
    value: options.value
  })?.children(Icon(h, { icon: Check, class: "size-3.5" }))

/** Options that belong together, keyed by their `group`. Put a `ComboboxGroupLabel` first. */
export const ComboboxGroup = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** The `group` of the items inside, as set on their entries in `items`. It also keys the element. */
    readonly group: string
    readonly class?: string | undefined
  }
) => parts.group({ element: h.div.key(options.group).class(cn("grid", options.class)), group: options.group })

/** A group's heading, in small mono capitals. It names the group for a screen reader. */
export const ComboboxGroupLabel = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: {
    /** The same `group` as the `ComboboxGroup` it heads. */
    readonly group: string
    readonly class?: string | undefined
  }
) =>
  parts.groupLabel({
    element: h.div.class(cn(
      "px-2 pt-2 pb-1 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase",
      options.class
    )),
    group: options.group
  })

/** A hairline between options or groups. It is only drawn, hidden from screen readers: the groups' labels already set them apart. */
export const ComboboxSeparator = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) => parts.separator(h.div.class(cn("-mx-1 my-1 h-px shrink-0 bg-border", options.class))).attr("aria-hidden", "true")

/**
 * What to say when nothing matches, such as "No ward matches.". It is a
 * polite live region, so a screen reader reads it as it appears; while
 * options match it stays in the page, empty and with no size.
 */
export const ComboboxEmpty = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) => parts.empty(h.div.class(cn("px-2 py-4 text-center text-[13px] text-muted-foreground empty:p-0", options.class)))

/** A polite live region for a message such as a count or "Searching…". Empty, it takes no room. */
export const ComboboxStatus = <Msg>(
  h: Html.H<Msg>,
  parts: ComboboxParts,
  options: { readonly class?: string | undefined } = {}
) => parts.status(h.div.class(cn("px-2 py-1.5 text-xs text-muted-foreground empty:p-0", options.class)))

/**
 * A small ring that turns while results load. It is hidden from screen
 * readers, so say "Searching…" in `ComboboxStatus`; with reduced motion it
 * stands still.
 */
export const ComboboxSpinner = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.svg
    .class(cn("size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none", options.class))
    .attrs({ viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" })
    .children(
      h.circle.attrs({ cx: "8", cy: "8", r: "6", stroke: "currentColor", "stroke-opacity": "0.25", "stroke-width": "2" }),
      h.path.attrs({ d: "M14 8a6 6 0 0 0-6-6", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
    )
