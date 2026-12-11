import type { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import type { View } from "effect/ui"
import { cn } from "#lib/cn"

/** One segment: its `value`, the text shown, and an optional icon drawn before it. */
export interface Segment<Msg> {
  readonly value: string
  readonly label: string
  readonly icon?: View.Input<Msg> | undefined
  readonly disabled?: boolean | undefined
}

const sizes = {
  sm: "h-7 text-xs [&>button]:px-2.5",
  default: "h-8.5 text-[13px] [&>button]:px-3"
} as const

/**
 * A row of options where exactly one is on, such as a view switcher:
 * `SegmentedControl(h, { label: "View", value, items, onPick })`. It is the
 * kit's `RadioGroup`, so the arrow keys move and pick, and only the picked
 * segment is a Tab stop.
 */
export const SegmentedControl = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Needed when a view shows more than one, so each keeps its own focus. */
    readonly key?: string | undefined
    /** Names the group for a screen reader, such as "View". Not shown. */
    readonly label: string
    /** The picked segment's `value`. */
    readonly value: string
    /** The segments, in order. Keep it to two to five short labels. */
    readonly items: ReadonlyArray<Segment<Msg>>
    /** The message to send when a segment is picked, by click or arrow key. */
    readonly onPick: (value: string) => Msg
    /** `sm` for toolbars and dense rows. */
    readonly size?: keyof typeof sizes | undefined
    /** A form field name: set it to submit the picked value with a form. */
    readonly name?: string | undefined
    readonly class?: string | undefined
  }
) =>
  RadioGroup(h, {
    ...(options.key === undefined ? {} : { key: options.key }),
    props: {
      value: options.value,
      items: options.items.map((item) => ({ value: item.value, ...(item.disabled === true ? { disabled: true } : {}) })),
      ...(options.name === undefined ? {} : { name: options.name })
    },
    onEmit: { Picked: ({ value }) => options.onPick(value) },
    view: (group) =>
      group.root(
        h.div.class(cn(
          "inline-flex w-fit max-w-full items-stretch gap-0.5 overflow-x-auto rounded-lg border bg-muted p-0.5",
          sizes[options.size ?? "default"],
          options.class
        )).attr("aria-label", options.label)
      ).children(
        ...options.items.map((item) =>
          group.radio({
            element: h.button.key(item.value).class(
              "inline-flex items-center gap-1.5 rounded-md font-medium whitespace-nowrap text-muted-foreground " +
                "transition-colors motion-reduce:transition-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring " +
                "data-[checked]:bg-background data-[checked]:text-foreground data-[checked]:shadow-sm " +
                "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:size-3.5"
            ),
            value: item.value
          }).children(item.icon ?? "", item.label)
        )
      )
  })
