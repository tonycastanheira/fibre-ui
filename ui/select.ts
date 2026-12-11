import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Select } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { PositionerPopup } from "#ui/positioning"

/** What the kit's `Select` hands its `view`: the parts these functions style. */
export type SelectParts = Component.Headless.Parts<typeof Select>

/** The trigger's height and the options' size: `sm` 28px, `default` 34px, `lg` 40px. */
export type SelectSize = "sm" | "default" | "lg"

const triggerSizes: Record<SelectSize, string> = {
  sm: "h-7 min-w-32 gap-1.5 ps-2.5 pe-2 text-xs",
  default: "h-8.5 min-w-40 gap-2 ps-3 pe-2.5 text-[13px]",
  lg: "h-10 min-w-48 gap-2 ps-3.5 pe-3 text-sm"
}

// Each size sets the options' least height, which `SelectItem` reads.
const popupSizes: Record<SelectSize, string> = {
  sm: "text-xs [--select-item-height:calc(var(--spacing)*6.5)]",
  default: "text-[13px] [--select-item-height:calc(var(--spacing)*7.5)]",
  lg: "text-sm [--select-item-height:calc(var(--spacing)*9)]"
}

const chevron = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-3.5").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d: "M4 6l4 4 4-4", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

const tick = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-3.5").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d: "M3.5 8.5l3 3 6-7", fill: "none", stroke: "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

/** The label above the trigger. It names the trigger and the list, and a click on it focuses the trigger. */
export const SelectLabel = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) => parts.label(h.div.class(cn("mb-1.5 text-[13px] leading-none font-medium text-foreground", options.class)))

/**
 * The button that opens the list and shows the picked option: a flat,
 * bordered field. Put `SelectValue` and `SelectIcon` in it. With the kit's
 * `readOnly` it has the muted background of a read-only input.
 */
export const SelectTrigger = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: {
    /** The trigger's height and text: `sm` is 28px, `default` 34px and `lg` 40px. */
    readonly size?: SelectSize | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.trigger(h.button.class(cn(
    "inline-flex max-w-full items-center justify-between rounded-md border border-input bg-background text-foreground " +
      "transition-colors motion-reduce:transition-none hover:bg-muted/60 " +
      "data-[popup-open]:border-ring data-[disabled]:opacity-50 data-[disabled]:hover:bg-background " +
      // Read-only, as a read-only input: muted, and the list opens only to look.
      "data-[readonly]:bg-muted data-[readonly]:hover:bg-muted",
    triggerSizes[options.size ?? "default"],
    options.class
  )))

/** The picked option's label, or the kit's `placeholder` in muted text while nothing is picked. */
export const SelectValue = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) => parts.value(h.span.class(cn("min-w-0 truncate text-start data-[placeholder]:text-muted-foreground", options.class)))

/** A chevron at the end of the trigger. It is hidden from screen readers. */
export const SelectIcon = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) => parts.icon(h.span.class(cn("flex shrink-0 text-muted-foreground", options.class))).children(chevron(h))

/**
 * The positioner the kit places over or under the trigger, in the top
 * layer. It clears the box the browser gives a popover, and keeps 10px from
 * the screen's top and bottom while the list covers the trigger.
 */
export const SelectPositioner = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) => parts.positioner(h.div.class(cn("z-50 my-2.5 overflow-visible bg-transparent text-inherit outline-none", options.class)))

/**
 * The list's surface: at least as wide as the trigger, scrolling inside.
 * Over the trigger it can grow to the screen's height, less 10px at each
 * end; placed under the trigger it is up to 320px tall. It fades in;
 * placed under the trigger, it also grows from it.
 */
export const SelectPopup = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: {
    /** The options' text and height, to match the trigger's `size`. */
    readonly size?: SelectSize | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.popup(PositionerPopup(h, {
    class: cn(
      "min-w-(--anchor-width) max-h-[min(20rem,var(--available-height))] scroll-py-1 gap-0 p-1 " +
        // Over the trigger it only fades: growing from it would shift the picked option.
        "data-[side=none]:data-[starting-style]:scale-100 data-[side=none]:data-[ending-style]:scale-100 " +
        // Over the trigger the kit sizes the positioner to the screen, and the
        // popup has to fill it, or the list and the scroll arrows part ways.
        "data-[side=none]:max-h-none",
      popupSizes[options.size ?? "default"],
      options.class
    )
  }))

/** The list itself, inside `SelectPopup`, when the popup holds scroll arrows as well as the options. */
export const SelectList = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) => parts.list(h.div.class(cn("grid scroll-py-1", options.class)))

/**
 * One option. The highlighted option, which has focus, gets the accent
 * background and a 2px ring; the picked one has medium-weight text and a
 * tick, so neither relies on colour alone. A disabled option is dimmed.
 */
export const SelectItem = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: {
    /** The `value` of this option's entry in the kit's `items`. */
    readonly value: string
    readonly class?: string | undefined
  }
) =>
  parts.item({
    element: h.div.class(cn(
      "relative flex min-h-[var(--select-item-height,calc(var(--spacing)*7.5))] cursor-default items-center gap-2 rounded-sm py-1 ps-2 pe-8 select-none " +
        "outline-none transition-colors motion-reduce:transition-none " +
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground " +
        "data-[highlighted]:outline-2 data-[highlighted]:-outline-offset-2 data-[highlighted]:outline-ring data-[highlighted]:outline-solid " +
        "data-[selected]:font-medium data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
      options.class
    )),
    value: options.value
  })

/** The option's label. It truncates rather than wrap. */
export const SelectItemText = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) => parts.itemText(h.div.class(cn("min-w-0 flex-1 truncate", options.class)))

/**
 * A tick at the end of the picked option, in the brand colour. It is drawn
 * only while its option is picked, and hidden from screen readers.
 */
export const SelectItemIndicator = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: {
    /** The same `value` as the option it sits in. */
    readonly value: string
    readonly class?: string | undefined
  }
) =>
  parts.itemIndicator({
    element: h.span.class(cn("absolute end-2 flex size-4 items-center justify-center text-brand", options.class)),
    value: options.value
  })?.children(tick(h))

/**
 * A check box at the start of an option, for a `multiple` select: empty
 * while the option isn't picked, filled with the brand colour and a tick
 * while it is. It is hidden from screen readers, as the option already says
 * whether it is picked.
 */
export const SelectItemCheckbox = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span
    .class(cn(
      "flex size-4 shrink-0 items-center justify-center rounded-xs border border-input bg-background text-transparent " +
        "transition-colors motion-reduce:transition-none " +
        "in-data-[selected]:border-brand in-data-[selected]:bg-brand in-data-[selected]:text-brand-foreground [&>svg]:size-3",
      options.class
    ))
    .attr("aria-hidden", "true")
    .children(tick(h))

/** Options that belong together, keyed by their `group`. Put a `SelectGroupLabel` first. */
export const SelectGroup = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: {
    /** A name for this group of items, of your choosing: it keys the element and ties the group to its label. */
    readonly group: string
    readonly class?: string | undefined
  }
) => parts.group({ element: h.div.key(options.group).class(cn("grid", options.class)), group: options.group })

/** A group's heading, in small mono capitals. It names the group for a screen reader. */
export const SelectGroupLabel = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: {
    /** The same `group` as the `SelectGroup` it heads. */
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
export const SelectSeparator = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: {
    /** A key for the separator, needed when a list has more than one. */
    readonly key?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const line = h.div.class(cn("-mx-1 my-1 h-px shrink-0 bg-border", options.class))
  // A listbox may hold only options and groups, so the line is hidden from
  // screen readers rather than announced as a separator.
  return parts.separator(options.key === undefined ? line : line.key(options.key)).attr("aria-hidden", "true")
}

const scrollArrow = "inset-x-0 z-10 flex h-6 cursor-default items-center justify-center bg-popover text-muted-foreground"

/** A strip at the top of a scrolling list that scrolls it up while the pointer rests on it. Drawn only while there is more above. */
export const SelectScrollUpArrow = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.scrollUpArrow({ element: h.div.class(cn(scrollArrow, "top-0 rounded-t-md [&>svg]:rotate-180", options.class)) })
    ?.children(chevron(h))

/** A strip at the bottom of a scrolling list that scrolls it down while the pointer rests on it. Drawn only while there is more below. */
export const SelectScrollDownArrow = <Msg>(
  h: Html.H<Msg>,
  parts: SelectParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.scrollDownArrow({ element: h.div.class(cn(scrollArrow, "bottom-0 rounded-b-md", options.class)) })
    ?.children(chevron(h))
