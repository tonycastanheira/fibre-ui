import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover, Positioning } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { PopoverArrow, PopoverDescription, PopoverFooter, PopoverPopup, PopoverPositioner, type PopoverSize, PopoverTitle } from "#ui/popover"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<PopoverSize> = ["sm", "default", "auto"]
const sides: ReadonlyArray<Positioning.Side> = ["top", "bottom", "left", "right"]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "PlaygroundPopover",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default", "auto"]),
    side: Positioning.Side,
    arrow: Schema.Boolean,
    title: Schema.String
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, side: h.props.side, sideOffset: h.props.arrow ? 12 : 6 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          popover.trigger({ element: h.button.class(buttonVariants({ variant: "outline" })) }).children("Open popover"),
          popover.portal(h.div)?.children(
            PopoverPositioner(h, popover).children(
              PopoverPopup(h, popover, { size: h.props.size }).children(
                h.props.arrow ? PopoverArrow(h, popover) : null,
                PopoverTitle(h, popover).children(h.props.title),
                PopoverDescription(h, popover).children("New replies to your threads show here."),
                PopoverFooter(h).children(
                  popover.close(h.button.class(buttonVariants({ variant: "outline", size: "sm" }))).children("Close")
                )
              )
            )
          )
        )
    })
})

export default playground({
  name: "popover",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "side", label: "Side", options: sides, initial: "bottom" },
    { kind: "toggle", name: "arrow", label: "Arrow", initial: true },
    { kind: "text", name: "title", label: "Title", initial: "Notifications" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-popover",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        side: sides.find((each) => each === values.text("side")) ?? "bottom",
        arrow: values.on("arrow"),
        title: values.text("title")
      }
    }),
  code: (values) => {
    const props = options({ side: values.text("side"), sideOffset: values.on("arrow") ? 12 : 6 }, { side: "bottom" })
    const popup = options({ size: values.text("size") }, { size: "default" })
    return `Popover(h, {
  props: { open: model.open, ${props.slice(2, -2)} },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Settled: () => undefined
  },
  view: (popover) =>
    h.div.children(
      popover.trigger({ element: h.button.class(buttonVariants({ variant: "outline" })) }).children("Open popover"),
      popover.portal(h.div)?.children(
        PopoverPositioner(h, popover).children(
          PopoverPopup(h, popover${popup === "" ? "" : `, ${popup}`}).children(${values.on("arrow") ? `
            PopoverArrow(h, popover),` : ""}
            PopoverTitle(h, popover).children(${JSON.stringify(values.text("title"))}),
            PopoverDescription(h, popover).children("New replies to your threads show here."),
            PopoverFooter(h).children(
              popover.close(h.button.class(buttonVariants({ variant: "outline", size: "sm" }))).children("Close")
            )
          )
        )
      )
    )
})`
  }
})
