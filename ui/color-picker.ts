import type { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** A colour to offer: a hex value such as `#7c3aed`, and the name a screen reader says. */
export interface Swatch {
  readonly value: string
  readonly name: string
}

// Lowercase, with three-digit hex such as `#FFF` written out as `#ffffff`, so it compares with
// six-digit values and the native colour input can show it.
const normalise = (colour: string): string => {
  const lower = colour.trim().toLowerCase()
  return /^#[0-9a-f]{3}$/.test(lower) ? `#${lower.slice(1).replace(/./g, (digit) => digit + digit)}` : lower
}

/**
 * Pick a colour from swatches, or any colour with the browser's own picker.
 * The swatches are the kit's `RadioGroup`, so the arrow keys move and pick,
 * and each is named in words ("Violet"), never by its colour alone. The
 * custom colour is a native `<input type="color">`, which every browser
 * makes keyboard and screen reader friendly. Values are lowercase hex;
 * three-digit hex such as `#fff` is written out as `#ffffff`.
 */
export const ColorPicker = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Needed when a view shows more than one, so each keeps its own focus. */
    readonly key?: string | undefined
    /** Names the swatches' group for a screen reader, such as "Accent colour". Not shown. */
    readonly label: string
    /** The picked colour as hex. A value that isn't a swatch leaves every swatch unpicked. */
    readonly value: string
    /** The colours to offer, in order, each with a name. A colour listed twice is offered once, under its first name. */
    readonly swatches: ReadonlyArray<Swatch>
    /** The message to send with the picked colour, as lowercase hex, from a swatch or the custom picker. */
    readonly onPick: (value: string) => Msg
    /** The words beside the custom colour input; "Custom colour" by default. */
    readonly customLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const value = normalise(options.value)
  // Each colour once: two swatches with one value would be one radio twice. The first keeps its name.
  const swatches = options.swatches
    .map((swatch) => ({ ...swatch, value: normalise(swatch.value) }))
    .filter((swatch, index, all) => all.findIndex((other) => other.value === swatch.value) === index)
  const named = swatches.find((swatch) => swatch.value === value)
  // The native input takes only six-digit hex; anything else would show as black.
  const inputValue = /^#[0-9a-f]{6}$/.test(value) ? value : "#000000"
  return h.div.class(cn("grid gap-3", options.class)).children(
    RadioGroup(h, {
      ...(options.key === undefined ? {} : { key: options.key }),
      props: { value: named === undefined ? null : value, items: swatches.map((swatch) => ({ value: swatch.value })) },
      onEmit: { Picked: ({ value: picked }) => options.onPick(picked) },
      view: (group) =>
        group.root(h.div.class("flex flex-wrap gap-2").attr("aria-label", options.label)).children(
          ...swatches.map((swatch) =>
            group.radio({
              element: h.button.key(swatch.value).class(
                "size-7 rounded-full border border-foreground/15 shadow-sm ring-offset-2 ring-offset-background transition-shadow motion-reduce:transition-none " +
                  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring " +
                  "data-[checked]:ring-2 data-[checked]:ring-foreground"
              ).attrs({ "aria-label": swatch.name, title: swatch.name }).style({ background: swatch.value }),
              value: swatch.value
            })
          )
        )
    }),
    h.label.class("flex items-center gap-2 text-[13px]").children(
      h.input.class("size-7 cursor-pointer rounded-md border bg-background p-0.5").attrs({ type: "color", value: inputValue })
        // The property too: once someone has picked a colour, the attribute alone no longer moves it.
        .value(inputValue)
        .on("change", ({ value: picked }) => options.onPick(picked.toLowerCase())),
      h.span.class("text-muted-foreground").children(options.customLabel ?? "Custom colour"),
      h.code.class("ms-auto font-mono text-xs").children(named === undefined ? value : `${named.name} · ${value}`)
    )
  )
}
