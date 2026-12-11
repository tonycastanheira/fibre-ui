import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer, DrawerDismissReason } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import {
  DrawerBackdrop,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerPopup,
  DrawerTitle,
  DrawerViewport
} from "#ui/drawer"
import { options, playground } from "../playground.ts"

const sides = ["down", "up", "left", "right"] as const
const sizes = ["auto", "full"] as const

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: { reason: DrawerDismissReason }
})

// The drawer is drawn in place, inside the frame, and stays open while the
// controls change: a press outside it or focus leaving it doesn't close it.
const Preview = Html.component({
  name: "PlaygroundDrawerPreview",
  props: Schema.Struct({
    side: Schema.Literals(sides),
    size: Schema.Literals(sizes),
    handle: Schema.Boolean,
    title: Schema.String
  }),
  model: Schema.Struct({ open: Schema.Boolean, touched: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: true, touched: false }),
  update: {
    Opened: () => ({ open: true, touched: true }),
    Closed: ($, { reason }) => (reason === "outside-press" || reason === "focus-out" ? $.model : { ...$.model, open: false })
  },
  view: (h, model) =>
    h.div.class("relative h-96 w-full overflow-hidden rounded-md border bg-background").children(
      Drawer(h, {
        key: "playground-drawer",
        props: { open: model.open, swipeDirection: h.props.side, topLayer: false, initialFocus: model.touched },
        onEmit: {
          RequestedOpen: () => Message.Opened(),
          RequestedClose: ({ reason }) => Message.Closed({ reason }),
          Settled: () => undefined,
          Snapped: () => undefined
        },
        view: (drawer) =>
          h.div.class("grid h-full place-items-center").children(
            drawer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Open drawer"),
            drawer.portal(h.div)?.children(
              DrawerBackdrop(h, drawer, { contained: true }),
              DrawerViewport(h, drawer, { contained: true }).children(
                DrawerPopup(h, drawer, { size: h.props.size }).children(
                  h.props.handle && h.props.side === "down" ? DrawerHandle(h) : "",
                  DrawerContent(h, { class: "flex-1" }).children(
                    DrawerHeader(h).children(
                      DrawerTitle(h, drawer).children(h.props.title),
                      DrawerDescription(h, drawer).children("Show only the invoices you need.")
                    ),
                    DrawerFooter(h).children(
                      drawer.close(h.button.class(buttonVariants())).children("Apply"),
                      drawer.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel")
                    )
                  )
                )
              )
            )
          )
      })
    )
})

export default playground({
  name: "drawer",
  controls: [
    { kind: "choice", name: "side", label: "Swipe direction", options: sides, initial: "down" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "auto" },
    { kind: "toggle", name: "handle", label: "Handle", initial: true },
    { kind: "text", name: "title", label: "Title", initial: "Filters" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-drawer-preview",
      props: {
        side: sides.find((each) => each === values.text("side")) ?? "down",
        size: sizes.find((each) => each === values.text("size")) ?? "auto",
        handle: values.on("handle"),
        title: values.text("title")
      }
    }),
  code: (values) => {
    const direction = options({ swipeDirection: values.text("side") }, { swipeDirection: "down" })
    const size = options({ size: values.text("size") }, { size: "auto" })
    const handle = values.on("handle") && values.text("side") === "down"
    return `Drawer(h, {
  props: { open: model.open${direction === "" ? "" : `, ${direction.slice(2, -2)}`} },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Settled: () => undefined,
    Snapped: () => undefined
  },
  view: (drawer) =>
    h.div.children(
      drawer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Open drawer"),
      drawer.portal(h.div)?.children(
        DrawerBackdrop(h, drawer),
        DrawerViewport(h, drawer).children(
          DrawerPopup(h, drawer${size === "" ? "" : `, ${size}`}).children(${handle ? "\n            DrawerHandle(h)," : ""}
            DrawerContent(h).children(
              DrawerHeader(h).children(
                DrawerTitle(h, drawer).children(${JSON.stringify(values.text("title"))}),
                DrawerDescription(h, drawer).children("Show only the invoices you need.")
              ),
              DrawerFooter(h).children(
                drawer.close(h.button.class(buttonVariants())).children("Apply"),
                drawer.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel")
              )
            )
          )
        )
      )
    )
})`
  }
})
