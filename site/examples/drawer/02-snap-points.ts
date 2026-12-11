import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer, DrawerSnapPoint } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import {
  DrawerBackdrop,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPopup,
  DrawerSnapHandle,
  DrawerSnapStatus,
  DrawerTitle,
  DrawerViewport
} from "#ui/drawer"

export const meta = { title: "Snap points", about: "A sheet that rests at half or full height. `DrawerSnapHandle` moves it with a press too, and `DrawerSnapStatus` says where it rests." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Snapped: { snapPoint: DrawerSnapPoint } })

const steps = ["Take the lift to the ground floor.", "Turn left past the pharmacy.", "Follow the green line to the atrium.", "The main entrance is ahead."]

const Demo = Html.component({
  name: "ExampleDrawerSnapPoints",
  model: Schema.Struct({ open: Schema.Boolean, snapPoint: DrawerSnapPoint }),
  message: Message
}).make({
  init: () => ({ open: false, snapPoint: 0.5 }),
  update: {
    Opened: (_, { open }) => ({ open, snapPoint: 0.5 }),
    Snapped: ($, { snapPoint }) => ({ ...$.model, snapPoint })
  },
  view: (h, model) =>
    Drawer(h, {
      key: "drawer-snap-points",
      props: { open: model.open, snapPoints: [0.5, 1], snapPoint: model.snapPoint },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined,
        Snapped: ({ snapPoint }) => Message.Snapped({ snapPoint })
      },
      view: (drawer) =>
        h.div.children(
          drawer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Show route"),
          drawer.portal(h.div)?.children(
            DrawerBackdrop(h, drawer),
            DrawerViewport(h, drawer).children(
              DrawerPopup(h, drawer, { size: "full" }).children(
                DrawerSnapHandle(h, drawer).attr("aria-label", "Resize the route"),
                DrawerSnapStatus(h, drawer).children(model.snapPoint === 1 ? "Full height" : "Half height"),
                DrawerContent(h).children(
                  DrawerHeader(h).children(
                    DrawerTitle(h, drawer).children("Route to the main entrance"),
                    DrawerDescription(h, drawer).children("Drag the handle, or press it, to see every step.")
                  ),
                  h.ol.class("m-0 grid gap-2 ps-5").children(
                    ...steps.map((step) => h.li.key(step).children(step))
                  ),
                  DrawerFooter(h).children(drawer.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Close"))
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "drawer-snap-points-demo" })
