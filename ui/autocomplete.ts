import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Autocomplete } from "effect/ui/kit"
import { ChevronDown, Search, X } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"
import { PositionerPopup } from "#ui/positioning"

/** What the kit's `Autocomplete` hands its `view`: the parts these functions style. */
export type AutocompleteParts = Component.Headless.Parts<typeof Autocomplete>

/** The names of the icon buttons, which a screen reader says. Pass your own to translate them. */
export type AutocompleteLabels = {
  /** The cross that clears the text. */
  readonly clear: string
  /** The chevron that opens and closes the suggestions. */
  readonly open: string
}

/** The English defaults: the same names the kit falls back to. */
export const autocompleteLabels: AutocompleteLabels = {
  clear: "Clear",
  open: "Open popup"
}

// A 24px square icon button inside the input group. It never takes focus:
// the kit keeps focus in the input.
const iconButton =
  "grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground transition-colors motion-reduce:transition-none " +
  "hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none"

const groupVariants = {
  default: "h-8.5 w-64 max-w-full rounded-md border border-input bg-background pe-1 " +
    "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
  // The top row of a panel: the line under it is the field's edge, and the
  // focus ring sits inside it, as the panel's own edge would clip one outside.
  command: "h-10 w-full border-b pe-2 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ring"
} as const

/** The label above the input. It names the input and the list, and a click on it focuses the input. */
export const AutocompleteLabel = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: { readonly class?: string | undefined } = {}
) => parts.label(h.div.class(cn("mb-1.5 text-[13px] leading-none font-medium text-foreground", options.class)))

/**
 * The field around the input and its buttons, and what the suggestions
 * line up with. It shows the focus ring while the input has focus.
 */
export const AutocompleteInputGroup = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: {
    /** `default` is a bordered field 16rem wide. `command` is a borderless full-width row with a line under it, for the top of an `AutocompletePanel`. */
    readonly variant?: "default" | "command" | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.inputGroup(h.div.class(cn(
    "flex items-center gap-0.5 text-[13px] text-foreground transition-colors motion-reduce:transition-none data-[disabled]:opacity-50 " +
      "data-[readonly]:bg-muted",
    groupVariants[options.variant ?? "default"],
    options.class
  )))

/** A magnifying glass at the start of the input group. It is hidden from screen readers. */
export const AutocompleteSearchIcon = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  Icon(h, { icon: Search, class: cn("ms-2.5 -me-1.5 size-3.5 shrink-0 text-muted-foreground", options.class) })

/** The text input, the combobox itself. The input group draws its focus ring. */
export const AutocompleteInput = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.input(h.input.class(cn(
    "h-full min-w-0 flex-1 bg-transparent ps-3 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
    options.class
  )))

/**
 * A cross that clears the text. It is drawn only while there is text, so
 * chain on it with `?.`. It is named "Clear" unless `labels.clear` or a
 * chained `aria-label` says otherwise.
 */
export const AutocompleteClear = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: {
    /** Your own wording for the button's name, such as a translation. Only `clear` is used here. */
    readonly labels?: Partial<AutocompleteLabels> | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.clear({
    element: h.button.class(cn(iconButton, options.class)).attr("aria-label", options.labels?.clear ?? autocompleteLabels.clear)
  })?.children(Icon(h, { icon: X, class: "size-3.5" }))

/**
 * A chevron that opens and closes the suggestions. It is named "Open popup"
 * unless `labels.open` or a chained `aria-label` says otherwise.
 */
export const AutocompleteTrigger = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: {
    /** Your own wording for the button's name, such as a translation. Only `open` is used here. */
    readonly labels?: Partial<AutocompleteLabels> | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.trigger(
    h.button.class(cn(iconButton, options.class)).attr("aria-label", options.labels?.open ?? autocompleteLabels.open)
  ).children(parts.icon(h.span.class("flex")).children(Icon(h, { icon: ChevronDown, class: "size-3.5" })))

/** The positioner the kit places under the input group, in the top layer. It only holds the popup. */
export const AutocompletePositioner = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: { readonly class?: string | undefined } = {}
) => parts.positioner(h.div.class(cn("z-50 overflow-visible bg-transparent text-inherit outline-none", options.class)))

/**
 * The suggestions' surface: as wide as the input group and at least 12rem,
 * up to 20rem tall or the room left on screen, scrolling inside. It fades
 * and grows from the input.
 */
export const AutocompletePopup = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.popup(PositionerPopup(h, {
    class: cn(
      "w-(--anchor-width) min-w-48 max-h-[min(20rem,var(--available-height))] scroll-py-1 gap-0 p-1 " +
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      options.class
    )
  }))

/** The listbox around the suggestions. */
export const AutocompleteList = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: { readonly class?: string | undefined } = {}
) => parts.list(h.div.class(cn("grid scroll-py-1 outline-none", options.class)))

/**
 * One suggestion, 30px tall. Focus stays in the input, so the highlighted
 * suggestion shows a 2px ring as well as the accent background. A disabled
 * one is dimmed and can't be picked.
 */
export const AutocompleteItem = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: {
    /** The item's `value` from the autocomplete's `items`. */
    readonly value: string
    readonly class?: string | undefined
  }
) =>
  parts.item({
    element: h.div.class(cn(
      "flex min-h-7.5 cursor-default items-center gap-2 rounded-sm px-2 py-1 select-none " +
        "transition-colors motion-reduce:transition-none " +
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground " +
        "data-[highlighted]:outline-2 data-[highlighted]:-outline-offset-2 data-[highlighted]:outline-ring data-[highlighted]:outline-solid " +
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
      options.class
    )),
    value: options.value
  })

/** Suggestions that belong together, keyed by their `group`. Put an `AutocompleteGroupLabel` first. */
export const AutocompleteGroup = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: {
    /** The `group` of the items inside, the same as its `AutocompleteGroupLabel`'s. It also keys the element. */
    readonly group: string
    readonly class?: string | undefined
  }
) => parts.group({ element: h.div.key(options.group).class(cn("grid", options.class)), group: options.group })

/** A group's heading, in small mono capitals. It names the group for a screen reader. */
export const AutocompleteGroupLabel = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: {
    /** The `group` this label heads, the same as its `AutocompleteGroup`'s. */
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

/** A hairline between suggestions or groups. It is only drawn, hidden from screen readers: the groups' labels already set them apart. */
export const AutocompleteSeparator = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: {
    /** A key for the separator, needed when the list has more than one. */
    readonly key?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const line = h.div.class(cn("-mx-1 my-1 h-px shrink-0 bg-border", options.class))
  // A listbox may hold only options and groups, so the line is hidden from
  // screen readers rather than announced as a separator.
  return parts.separator(options.key === undefined ? line : line.key(options.key)).attr("aria-hidden", "true")
}

/**
 * What to say when nothing matches, such as "No medicine matches.". It is a
 * polite live region, so a screen reader reads it as it appears; while
 * suggestions match it stays in the page, empty and with no size.
 */
export const AutocompleteEmpty = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: { readonly class?: string | undefined } = {}
) => parts.empty(h.div.class(cn("px-2 py-4 text-center text-[13px] text-muted-foreground empty:p-0", options.class)))

/** A polite live region for a message such as a result count. Empty, it takes no room. */
export const AutocompleteStatus = <Msg>(
  h: Html.H<Msg>,
  parts: AutocompleteParts,
  options: { readonly class?: string | undefined } = {}
) => parts.status(h.div.class(cn("px-2 py-1.5 text-xs text-muted-foreground empty:p-0", options.class)))

/**
 * With `inline`, the box that holds the input group and the list in place
 * of a popup, as in a command palette: Fibre's card surface, with the list
 * scrolling under the input, in the same 13px text as the popup.
 */
export const AutocompletePanel = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "flex max-h-96 w-full flex-col overflow-hidden rounded-md border bg-popover text-[13px] text-popover-foreground " +
      "[&>[role=listbox]]:overflow-y-auto [&>[role=listbox]]:overscroll-contain [&>[role=listbox]]:p-1",
    options.class
  ))

/** A keyboard shortcut at the end of a suggestion, such as `⌘K`, in small mono type. */
export const AutocompleteShortcut = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.kbd.class(cn("ms-auto font-mono text-[11px] tracking-normal text-muted-foreground", options.class))
