import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ButtonElement, Toolbar } from "effect/ui/kit"
import { cn } from "#lib/cn"

type ToolbarParts = Component.Headless.Parts<typeof Toolbar>

/** `icon` is a 32px square for an icon; `text` pads the button for a word. */
export type ToolbarButtonSize = "icon" | "text"

const sizes = {
  icon: "size-8 px-0",
  text: "h-8 px-2.5"
} as const satisfies Record<ToolbarButtonSize, string>

/**
 * The bar, named by `label`: a row, or a column with the kit's
 * `orientation: "vertical"`, framed by a hairline. A row wraps onto another
 * line rather than run past a narrow container.
 */
export const ToolbarRoot = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "root">,
  options: {
    readonly class?: string | undefined
    /** The toolbar's accessible name, such as "Formatting". */
    readonly label: string
  }
) =>
  toolbar.root(
    h.div
      .class(cn(
        "flex w-fit max-w-full flex-wrap items-center gap-1 rounded-md border bg-background p-1 " +
          "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[disabled]:opacity-50",
        options.class
      ))
      .attr("aria-label", options.label)
  )

/**
 * A button of the toolbar. For a toggle, chain `aria-pressed` and
 * `data-pressed`: a pressed button fills with the brand's soft colour and
 * gains a brand edge, so it doesn't rest on colour alone. Pass `label` for
 * an icon button.
 */
export const ToolbarButton = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "button">,
  options: {
    readonly class?: string | undefined
    /** The `value` of this button's entry in the kit's `items`. */
    readonly value: string
    /** `icon` or `text`. `icon` by default. */
    readonly size?: ToolbarButtonSize | undefined
    /** The button's accessible name. Pass it for an icon button; leave it out when the button shows a word. */
    readonly label?: string | undefined
    /** Another kit part to stack the button on, such as a menu's trigger or a toggle group's item. A `<button>` by default. */
    readonly element?: ButtonElement<Msg> | undefined
  }
) =>
  toolbar.button({
    element: (options.element ?? h.button.attr("type", "button"))
      .class(cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm text-[13px] font-medium whitespace-nowrap " +
          "transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:bg-accent " +
          "aria-pressed:bg-brand-soft aria-pressed:text-brand-soft-foreground aria-pressed:inset-ring aria-pressed:inset-ring-brand " +
          "data-[pressed]:bg-brand-soft data-[pressed]:text-brand-soft-foreground data-[pressed]:inset-ring data-[pressed]:inset-ring-brand " +
          "data-[popup-open]:bg-accent data-[disabled]:opacity-50 data-[disabled]:hover:bg-transparent [&_svg]:size-4 [&_svg]:shrink-0",
        sizes[options.size ?? "icon"],
        options.class
      ))
      .attr("aria-label", options.label),
    value: options.value
  })

/** A link of the toolbar, drawn like a text button. */
export const ToolbarLink = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "link">,
  options: {
    readonly class?: string | undefined
    /** The `value` of this link's entry in the kit's `items`. */
    readonly value: string
    /** Where the link goes. */
    readonly href: string
  }
) =>
  toolbar.link({
    element: h.a.attr("href", options.href).class(cn(
      "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-[13px] font-medium whitespace-nowrap text-foreground " +
        "underline-offset-4 transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:bg-accent hover:underline",
      options.class
    )),
    value: options.value
  })

/**
 * A text field in the toolbar, 176px wide unless `class` says otherwise.
 * Put it last in a horizontal toolbar: Left and Right also move the caret.
 * It is named by `label`, or by `placeholder` when there's no `label`.
 */
export const ToolbarInput = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "input">,
  options: {
    readonly class?: string | undefined
    /** The `value` of this field's entry in the kit's `items`, not its text: chain `.value(...)` for that. */
    readonly value: string
    /** The field's `type`. `"text"` by default. */
    readonly type?: string | undefined
    /** The hint shown while it is empty, and its name when there's no `label`. */
    readonly placeholder?: string | undefined
    /** The field's accessible name. */
    readonly label?: string | undefined
  }
) =>
  toolbar.input({
    element: h.input
      .attrs({ type: options.type ?? "text", placeholder: options.placeholder, "aria-label": options.label ?? options.placeholder })
      .class(cn(
        "h-8 w-44 min-w-0 rounded-sm border bg-background px-2 text-[13px] placeholder:text-muted-foreground " +
          "data-[disabled]:opacity-50",
        options.class
      )),
    value: options.value
  })

/** Holds related items, named by `label`, such as "Text style". */
export const ToolbarGroup = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "group">,
  options: {
    readonly class?: string | undefined
    /** The `value` of this group's entry in the kit's `groups`. */
    readonly value: string
    /** The group's accessible name. */
    readonly label?: string | undefined
  }
) =>
  toolbar.group({
    element: h.div
      .class(cn("flex items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", options.class))
      .attr("aria-label", options.label),
    value: options.value
  })

/** A hairline between items, across the toolbar's direction. */
export const ToolbarSeparator = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "separator">,
  options: { readonly class?: string | undefined } = {}
) =>
  toolbar.separator(h.div.class(cn(
    "shrink-0 bg-border data-[orientation=vertical]:mx-0.5 data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px " +
      "data-[orientation=horizontal]:my-0.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-auto",
    options.class
  )))
