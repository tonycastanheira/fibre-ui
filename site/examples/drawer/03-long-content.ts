import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { DrawerBackdrop, DrawerFooter, DrawerHandle, DrawerHeader, DrawerPopup, DrawerScrollArea, DrawerTitle, DrawerViewport } from "#ui/drawer"

export const meta = { title: "Long content", about: "`DrawerScrollArea` scrolls a long list inside the sheet. A finger scrolls it, and only swipes the sheet once it is at the top." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const files = Array.from({ length: 24 }, (_, index) => `scan-${String(index + 1).padStart(3, "0")}.pdf`)

const Demo = Html.component({ name: "ExampleDrawerLongContent", model: Schema.Struct({ open: Schema.Boolean }), message: Message }).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Drawer(h, {
      key: "drawer-long-content",
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.children(
          drawer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Show 24 files"),
          drawer.portal(h.div)?.children(
            DrawerBackdrop(h, drawer),
            DrawerViewport(h, drawer).children(
              DrawerPopup(h, drawer, { class: "h-[70%]" }).children(
                DrawerHandle(h),
                DrawerHeader(h, { class: "p-4" }).children(DrawerTitle(h, drawer).children("Uploaded files")),
                DrawerScrollArea(h, drawer, { label: "Files", class: "border-y px-4" }).children(
                  h.ul.class("m-0 list-none p-0").children(
                    ...files.map((file) => h.li.key(file).class("border-b py-2 font-mono last:border-b-0").children(file))
                  )
                ),
                DrawerFooter(h, { class: "p-4" }).children(drawer.close(h.button.class(buttonVariants())).children("Done"))
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "drawer-long-content-demo" })
