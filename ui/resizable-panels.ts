import { Option, Schema } from "effect"
import type { View } from "effect/ui"
import { UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { cn } from "#lib/cn"

const Container = Html.ref("ResizableSplit", "div")

const Message = UiSchema.TaggedEnum({
  Pressed: { at: Schema.Number },
  Measured: { at: Schema.Number, start: Schema.Number, extent: Schema.Number },
  Moved: { at: Schema.Number },
  Released: {},
  Key: { key: Schema.String }
})

const Events = UiSchema.TaggedEnum({ Resized: { size: Schema.Number } })

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * The headless split: `root` is the container it measures when a drag
 * starts, `first` and `second` the panels it sizes, and `handle` the bar,
 * a `separator` with its value, as the WAI-ARIA window splitter describes:
 * drag it, or focus it and use the arrow keys (Home and End go to the limits).
 * With `dir: "rtl"` a side-by-side split runs right to left: the first panel
 * is on the right, and ArrowLeft makes it larger.
 */
export const ResizableSplit = Html.component({
  name: "ResizableSplit",
  props: Schema.Struct({
    /** Names the bar for a screen reader, such as "Resize the sidebar". */
    label: Schema.String,
    /** The first panel's share, in percent. Drawn clamped to `min` and `max`. */
    size: Schema.Number,
    /** The smallest `size` a drag or a key can ask for, in percent. */
    min: Schema.Number,
    /** The largest `size` a drag or a key can ask for, in percent. */
    max: Schema.Number,
    /** How far one arrow key moves the bar, in percent. */
    step: Schema.Number,
    /** One panel above the other, with a bar across, instead of side by side. */
    vertical: Schema.Boolean,
    /** `"rtl"` when the panels run right to left, so a drag and the arrow keys move the bar the way they point. `"ltr"` by default. */
    dir: Schema.optionalKey(Schema.Literals(["ltr", "rtl"]))
  }),
  // Where the container starts and how long it is, measured when a drag starts.
  model: Schema.Struct({ drag: Schema.optionalKey(Schema.Struct({ start: Schema.Number, extent: Schema.Number })) }),
  message: Message,
  events: Events
}).make({
  init: () => ({}),
  update: {
    Pressed: ($, { at }) =>
      $.run(HtmlCommand.measure(Container, (rect) =>
        Option.match(rect, {
          onNone: () => Message.Released(),
          onSome: (box) =>
            Message.Measured({
              at,
              start: $.props.vertical ? box.top : box.left,
              extent: $.props.vertical ? box.height : box.width
            })
        }))),
    Measured: ($, { at, extent, start }) => {
      const drag = { start, extent }
      return $.set({ drag }).emit(Events.Resized({ size: sizeAt({ at, drag, props: $.props }) }))
    },
    Moved: ($, { at }) =>
      $.model.drag === undefined ? $.model : $.emit(Events.Resized({ size: sizeAt({ at, drag: $.model.drag, props: $.props }) })),
    Released: () => ({}),
    Key: ($, { key }) => {
      const { max, min, size, step, vertical } = $.props
      // The key pointing away from the first panel makes it larger; right to left, that is ArrowLeft.
      const rtl = $.props.dir === "rtl"
      const less = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
      const more = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
      const next = key === less ? size - step : key === more ? size + step : key === "Home" ? min : key === "End" ? max : undefined
      return next === undefined ? $.model : $.emit(Events.Resized({ size: clamp(next, min, max) }))
    }
  },
  parts: (p, model) => {
    const { label, max, min, vertical } = p.props
    const size = clamp(p.props.size, min, max)
    const at = (point: { readonly x: number; readonly y: number }) => (vertical ? point.y : point.x)
    const root = p.part("div", (b) => b.ref(Container).attr("data-orientation", vertical ? "vertical" : "horizontal"))
    const first = p.part("div", (b) => b.style({ flex: `${size} 1 0%` }))
    const second = p.part("div", (b) => b.style({ flex: `${100 - size} 1 0%` }))
    const handle = p.part("div", (b) =>
      b
        .attrs({
          role: "separator",
          tabindex: "0",
          "aria-label": label,
          "aria-orientation": vertical ? "horizontal" : "vertical",
          "aria-valuenow": String(Math.round(size)),
          "aria-valuemin": String(min),
          "aria-valuemax": String(max),
          "data-dragging": model.drag === undefined ? undefined : ""
        })
        .style({ touchAction: "none" })
        .on("pointerdown", (point) => (point.button === 0 ? Message.Pressed({ at: at(point) }) : undefined), {
          capturePointer: true,
          preventDefault: true
        })
        .on("pointermove", (point) => (model.drag === undefined ? undefined : Message.Moved({ at: at(point) })))
        .on("pointerup", () => Message.Released())
        .on("pointercancel", () => Message.Released())
        .on("keydown", ({ key }) =>
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(key) ? Message.Key({ key }) : undefined, {
          preventDefault: true
        }))
    return { size, dragging: model.drag !== undefined, root, first, second, handle }
  }
})

const sizeAt = (options: {
  readonly at: number
  readonly drag: { readonly start: number; readonly extent: number }
  readonly props: { readonly min: number; readonly max: number; readonly vertical: boolean; readonly dir?: "ltr" | "rtl" }
}) => {
  const share = (options.at - options.drag.start) / Math.max(1, options.drag.extent)
  // Right to left, the first panel starts at the right edge.
  const first = options.props.dir === "rtl" && !options.props.vertical ? 1 - share : share
  return clamp(Math.round(first * 1000) / 10, options.props.min, options.props.max)
}

/**
 * Two panels side by side, or one above the other, with a bar between them
 * to resize them. `size` is the first panel's share, in percent; apply what
 * `onResize` asks. The bar takes the arrow keys as well as a drag, and says
 * its value to a screen reader. `key` must be unique on the page.
 */
export const ResizablePanels = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the split is mounted with it, and the first panel's id is made from it. */
    readonly key: string
    /** Names the bar, such as "Resize the sidebar". */
    readonly label: string
    /** The first panel's share, in percent. Keep it in the model and set it from `onResize`. */
    readonly size: number
    /** Sent with the new `size` as the bar is dragged or moved with a key. */
    readonly onResize: (size: number) => Msg
    /** The left panel, or the top one when `vertical`. It scrolls on its own. */
    readonly first: View.Content<Msg>
    /** The right panel, or the bottom one when `vertical`. It scrolls on its own. */
    readonly second: View.Content<Msg>
    /** `horizontal` (side by side) by default; `vertical` puts one above the other. */
    readonly orientation?: "horizontal" | "vertical" | undefined
    /** The first panel's smallest share, in percent. 10 by default. */
    readonly min?: number | undefined
    /** The first panel's largest share, in percent. 90 by default. */
    readonly max?: number | undefined
    /** How far one arrow key moves the bar, in percent. 5 by default. */
    readonly step?: number | undefined
    /** `"rtl"` lays side-by-side panels out right to left, the first on the right, and swaps ArrowLeft and ArrowRight. `"ltr"` by default. */
    readonly dir?: "ltr" | "rtl" | undefined
    readonly class?: string | undefined
  }
) => {
  const vertical = options.orientation === "vertical"
  // The bar names the panel it sizes with `aria-controls`, as the window splitter pattern asks.
  const firstId = `resizable-${options.key}-first`
  return ResizableSplit(h, {
    key: options.key,
    props: {
      label: options.label,
      size: options.size,
      min: options.min ?? 10,
      max: options.max ?? 90,
      step: options.step ?? 5,
      vertical,
      ...(options.dir === undefined ? {} : { dir: options.dir })
    },
    onEmit: { Resized: ({ size }) => options.onResize(size) },
    view: (split) =>
      split.root(h.div)
        .class(cn("flex h-full w-full overflow-hidden", vertical && "flex-col", options.class))
        .attrs({ "data-resizable-panels": options.key, ...(options.dir === "rtl" ? { dir: "rtl" } : {}) })
        .children(
          split.first(h.div.class("min-h-0 min-w-0 overflow-auto")).attr("id", firstId).children(options.first),
          split.handle(h.div).attr("aria-controls", firstId).class(cn(
            "relative z-10 flex shrink-0 items-center justify-center bg-border select-none",
            "hover:bg-ring/60 data-[dragging]:bg-ring",
            // Focused, the line takes the ring colour and a 2px outline goes round it.
            "focus-visible:bg-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            vertical ? "h-px w-full cursor-row-resize" : "h-full w-px cursor-col-resize",
            // A 25px area to grab, around the 1px line it draws (WCAG 2.5.8).
            vertical ? "before:absolute before:inset-x-0 before:-inset-y-3" : "before:absolute before:inset-y-0 before:-inset-x-3"
          )),
          split.second(h.div.class("min-h-0 min-w-0 overflow-auto")).children(options.second)
        )
  })
}
