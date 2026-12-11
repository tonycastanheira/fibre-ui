import type { Html } from "effect/ui/html"
import { Switch as KitSwitch, type SwitchButton, type SwitchProps } from "effect/ui/kit"
import { cn } from "#lib/cn"

const sizes = {
  sm: {
    track: "h-3.5 w-6.5",
    thumb: "size-2.5 data-checked:translate-x-3 rtl:data-checked:-translate-x-3"
  },
  default: {
    track: "h-4.5 w-8",
    thumb: "size-3.5 data-checked:translate-x-3.5 rtl:data-checked:-translate-x-3.5"
  },
  lg: {
    track: "h-6 w-10.5",
    thumb: "size-5 data-checked:translate-x-4.5 rtl:data-checked:-translate-x-4.5"
  }
} as const

/** The switch's size: `sm` is 26 by 14px, `default` 32 by 18px and `lg` 42 by 24px. */
export type SwitchSize = keyof typeof sizes

/**
 * A switch that turns a setting on or off at once: the kit's `Switch` as a
 * pill with a sliding thumb. It is a `<button role="switch">`; name it by
 * wrapping it in `SwitchLabel`. On, the track fills with the brand colour
 * and the thumb, grey while off, moves to the end in the page's background
 * colour, mirrored in a right-to-left layout. Its
 * press area is at least 24px tall at every size. Chain an `id` or an
 * `aria-label` on what it returns.
 */
export const Switch = <Msg, R = never>(
  h: Html.H<Msg>,
  options: {
    /** `sm` for dense rows, `lg` for touch. `default` when left out. */
    readonly size?: SwitchSize | undefined
    /** `checked`, which lives in your model, and `disabled`, `readOnly`, `required`, `name`, `value` and `uncheckedValue`. */
    readonly props: SwitchProps
    /** The message to send with the new `checked` when the switch is pressed. */
    readonly onToggle?: ((event: { readonly checked: boolean }) => NoInfer<Msg> | undefined) | undefined
    /** The `<button>` builder to use, such as a field's `field.control(h.button)`, so the field's label and description name it. `h.button` when left out. */
    readonly element?: SwitchButton<Msg, R> | undefined
    readonly class?: string | undefined
  }
) => {
  const size = sizes[options.size ?? "default"]
  return KitSwitch(h, {
    props: options.props,
    onToggle: options.onToggle,
    view: (parts) =>
      parts.root((options.element ?? h.button).class(cn(
        "relative inline-flex shrink-0 items-center rounded-full bg-input p-0.5 transition-colors " +
          "after:absolute after:-inset-x-1 after:-inset-y-1.5 motion-reduce:transition-none " +
          "data-checked:bg-brand disabled:opacity-50 data-readonly:cursor-default",
        size.track,
        options.class
      ))).children(
        parts.thumb(h.span.class(cn(
          "pointer-events-none block rounded-full bg-background shadow-sm transition-[translate,background-color] motion-reduce:transition-none " +
            // Off, the thumb is grey: the background colour barely shows against the pale track.
            "data-unchecked:bg-muted-foreground",
          size.thumb
        )))
      )
  })
}

/**
 * A `<label>` around a switch and its text, so the text names the switch
 * and a press on the text flips it. The text turns muted while the switch is
 * disabled.
 */
export const SwitchLabel = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.label.class(cn(
    "inline-flex items-center gap-2.5 text-[13px] text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:text-muted-foreground",
    options.class
  ))
