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
 */
export const ResizableSplit = Html.component({
  name: "ResizableSplit",
  props: Schema.Struct({
    label: Schema.String,
    size: Schema.Number,
    min: Schema.Number,
    max: Schema.Number,
    step: Schema.Number,
    vertical: Schema.Boolean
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
      const less = vertical ? "ArrowUp" : "ArrowLeft"
      const more = vertical ? "ArrowDown" : "ArrowRight"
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
  readonly props: { readonly min: number; readonly max: number }
}) =>
  clamp(
    Math.round(((options.at - options.drag.start) / Math.max(1, options.drag.extent)) * 1000) / 10,
    options.props.min,
    options.props.max
  )

/**
 * Two panels side by side, or one above the other, with a bar between them
 * to resize them. `size` is the first panel's share, in percent; apply what
 * `onResize` asks. The bar takes the arrow keys as well as a drag, and says
 * its value to a screen reader. `key` must be unique on the page.
 */
export const ResizablePanels = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly key: string
    /** Names the bar, such as "Resize the sidebar". */
    readonly label: string
    readonly size: number
    readonly onResize: (size: number) => Msg
    readonly first: View.Content<Msg>
    readonly second: View.Content<Msg>
    readonly orientation?: "horizontal" | "vertical" | undefined
    readonly min?: number | undefined
    readonly max?: number | undefined
    readonly step?: number | undefined
    readonly class?: string | undefined
  }
) => {
  const vertical = options.orientation === "vertical"
  return ResizableSplit(h, {
    key: options.key,
    props: {
      label: options.label,
      size: options.size,
      min: options.min ?? 10,
      max: options.max ?? 90,
      step: options.step ?? 5,
      vertical
    },
    onEmit: { Resized: ({ size }) => options.onResize(size) },
    view: (split) =>
      split.root(h.div)
        .class(cn("flex h-full w-full overflow-hidden", vertical && "flex-col", options.class))
        .attr("data-resizable-panels", options.key)
        .children(
          split.first(h.div.class("min-h-0 min-w-0 overflow-auto")).children(options.first),
          split.handle(h.div).class(cn(
            "relative z-10 flex shrink-0 items-center justify-center bg-border outline-none select-none",
            "hover:bg-ring/60 focus-visible:bg-ring data-[dragging]:bg-ring",
            vertical ? "h-px w-full cursor-row-resize" : "h-full w-px cursor-col-resize",
            // A wider area to grab than the line it draws.
            vertical ? "before:absolute before:inset-x-0 before:-inset-y-1.5" : "before:absolute before:inset-y-0 before:-inset-x-1.5"
          )),
          split.second(h.div.class("min-h-0 min-w-0 overflow-auto")).children(options.second)
        )
  })
}
