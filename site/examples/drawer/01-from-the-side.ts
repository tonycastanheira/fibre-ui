import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { DrawerBackdrop, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerPopup, DrawerTitle, DrawerViewport } from "#ui/drawer"

export const meta = { title: "From the side", about: "`swipeDirection: \"right\"` puts the panel on the right edge, full height, for navigation or details beside a list." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const wards = ["Ward 3 North", "Ward 4 South", "Day surgery", "Outpatients"]

const Demo = Html.component({ name: "ExampleDrawerFromTheSide", model: Schema.Struct({ open: Schema.Boolean }), message: Message }).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Drawer(h, {
      key: "drawer-from-the-side",
      props: { open: model.open, swipeDirection: "right" },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.children(
          drawer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Switch ward"),
          drawer.portal(h.div)?.children(
            DrawerBackdrop(h, drawer),
            DrawerViewport(h, drawer).children(
              DrawerPopup(h, drawer).children(
                DrawerContent(h, { class: "h-full" }).children(
                  DrawerHeader(h).children(
                    DrawerTitle(h, drawer).children("Wards"),
                    DrawerDescription(h, drawer).children("Pick the ward whose rota you want to see.")
                  ),
                  h.ul.class("m-0 grid list-none gap-1 p-0").children(
                    ...wards.map((ward) =>
                      h.li.key(ward).children(
                        h.a.class(buttonVariants({ variant: "ghost", class: "w-full justify-start" })).attr("href", "#rota").children(ward)
                      )
                    )
                  ),
                  DrawerFooter(h).children(drawer.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Close"))
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "drawer-from-the-side-demo" })
