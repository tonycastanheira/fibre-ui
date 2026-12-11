import type { Html } from "effect/ui/html"
import { Input as KitInput, type InputElement, type InputProps } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** How tall a text input is, and how big its text: 28px, 34px or 40px. */
export type InputSize = "sm" | "default" | "lg"

const sizes: Record<InputSize, string> = {
  sm: "h-7 px-2 text-xs",
  default: "h-8.5 px-2.5 text-[13px]",
  lg: "h-10 px-3 text-sm"
}

const base =
  "flex w-full min-w-0 rounded-md border border-input bg-background text-foreground " +
  "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
  "placeholder:text-muted-foreground focus-visible:border-ring " +
  "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-destructive " +
  "[&:read-only:not(:disabled)]:bg-muted disabled:cursor-not-allowed disabled:opacity-50 " +
  "file:me-2 file:border-0 file:bg-transparent file:font-medium file:text-foreground"

/**
 * The classes of a text input, for an element `Input` doesn't draw, such as
 * a native `<select>` or a plain `<input>` that should look the same.
 */
export const inputVariants = (
  options: {
    /** The height and text size. `default` when left out. */
    readonly size?: InputSize | undefined
    readonly class?: string | undefined
  } = {}
): string => cn(base, sizes[options.size ?? "default"], options.class)

/**
 * A single-line text input whose value lives in your model. It is the kit's
 * `Input`, flat with a hairline border. Name it with a `<label for>`, an
 * `aria-label` or a `Field`. An invalid input (`aria-invalid="true"`) gets a
 * thicker red border; say why in words too.
 */
export const Input = <Msg, R = never>(
  h: { readonly input: InputElement<Msg> },
  options: {
    /** The height and text size: `sm` 28px with 12px text, `default` 34px with 13px text, `lg` 40px with 14px text. */
    readonly size?: InputSize | undefined
    readonly class?: string | undefined
    /** The `<input>` to draw on, such as `field.control(h.input)` inside a `Field`. `h.input` when left out. */
    readonly element?: InputElement<Msg, R> | undefined
    /** `value`, the text it shows, and `disabled`. The value lives in your model. */
    readonly props: InputProps
    /** The message to send with the new `value` on each edit. Leave it out only for an input nobody edits. */
    readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
  }
): InputElement<Msg, R> => {
  const element: InputElement<Msg, R> = options.element ?? h.input
  return KitInput(h, {
    element: element.class(inputVariants({ size: options.size, class: options.class })),
    props: options.props,
    onUpdate: options.onUpdate
  })
}

/**
 * A box that holds an `Input` with an icon, a fixed piece of text or a small
 * button beside it. The box draws the border; the input inside drops its own.
 * Focus in the input rings the whole box, and an invalid input turns its
 * border red.
 */
export const InputGroup = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.div.class(cn(
    "flex h-8.5 w-full min-w-0 items-center gap-2 rounded-md border border-input bg-background px-2.5 text-[13px] " +
      "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
      "has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring " +
      "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-1 has-[input[aria-invalid=true]]:ring-destructive " +
      "has-[input:disabled]:opacity-50 has-[input:read-only:not(:disabled)]:bg-muted " +
      "[&>input]:h-full [&>input]:flex-1 [&>input]:rounded-none [&>input]:border-0 [&>input]:bg-transparent [&>input]:px-0 " +
      "[&>input]:ring-0 [&>input]:outline-none [&>input]:disabled:opacity-100",
    options.class
  ))

/**
 * A decorative icon at the start of an `InputGroup`, such as a magnifier.
 * Hidden from screen readers: the input's label says what it is for.
 */
export const InputIcon = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.span
    .attr("aria-hidden", "true")
    .class(cn("pointer-events-none flex shrink-0 text-muted-foreground [&_svg]:size-4", options.class))

/**
 * Fixed text at either end of an `InputGroup`, such as `https://` or a
 * currency. It sits flush with the group's edge, with a hairline between it
 * and the input, and follows the reading direction. It isn't read with the
 * input: put what matters in the label, or point `aria-describedby` at it.
 */
export const InputAddon = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.span.class(cn(
    "flex shrink-0 items-center self-stretch bg-muted px-2.5 whitespace-nowrap text-muted-foreground select-none " +
      "first:-ms-2.5 first:rounded-s-[calc(var(--radius-md)-1px)] first:border-e " +
      "last:-me-2.5 last:rounded-e-[calc(var(--radius-md)-1px)] last:border-s",
    options.class
  ))

/**
 * A small button inside an `InputGroup`, such as "Show password" or "Clear".
 * It has only an icon, so chain an `aria-label`. It is 24px square, the
 * smallest target that still meets the target-size rule. If pressing it
 * removes it, as a clear button does once the text is gone, move focus back
 * to the input with an `HtmlCommand.Focus`, or focus is lost to the page.
 */
export const InputAction = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.button.attr("type", "button").class(cn(
    "inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground " +
      "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
      "hover:bg-accent hover:text-foreground disabled:opacity-50 [&_svg]:size-3.5",
    options.class
  ))
