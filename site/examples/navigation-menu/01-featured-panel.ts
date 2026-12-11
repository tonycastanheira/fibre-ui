import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationMenu } from "effect/ui/kit"
import {
  NavigationMenuChevron,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuPanelLink,
  NavigationMenuPopup,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from "#ui/navigation-menu"

export const meta = { title: "A wide panel with a feature", about: "The panel holds any layout: here a highlighted link beside a column of others, two grid columns wide." }

const guides = [
  { title: "Getting started", about: "Set up a workspace in ten minutes." },
  { title: "Importing data", about: "Bring in spreadsheets and exports." },
  { title: "Permissions", about: "Who can see and change what." }
]

const Message = UiSchema.TaggedEnum({ Opened: { value: Schema.String }, Closed: {} })

const Demo = Html.component({ name: "ExampleNavigationMenuFeatured", model: Schema.Struct({ open: Schema.NullOr(Schema.String) }), message: Message }).make({
  init: () => ({ open: null }),
  update: { Opened: (_, { value }) => ({ open: value }), Closed: () => ({ open: null }) },
  view: (h, model) =>
    NavigationMenu(h, {
      key: "example-navigation-menu-featured",
      props: { value: model.open, sideOffset: 6 },
      onEmit: { RequestedOpen: ({ value }) => Message.Opened({ value }), RequestedClose: () => Message.Closed(), Settled: () => undefined },
      view: (nav) =>
        NavigationMenuRoot(h, nav, { label: "Learn" }).children(
          NavigationMenuList(h, nav).children(
            NavigationMenuItem(h, nav, { key: "learn" }).children(
              NavigationMenuTrigger(h, nav, { value: "learn" }).children("Learn", NavigationMenuChevron(h))
            )
          ),
          NavigationMenuPortal(h, nav)?.children(
            NavigationMenuPositioner(h, nav).children(
              NavigationMenuPopup(h, nav).children(
                NavigationMenuViewport(h, nav).children(
                  h.div.key(nav.value ?? "none").class("grid w-[34rem] max-w-full grid-cols-2 gap-2 p-2").children(
                    NavigationMenuPanelLink(h, nav, { href: "#course", class: "content-end bg-brand-wash p-4" }).children(
                      h.span.children("New: the onboarding course"),
                      h.p.children("Six short lessons for new team members.")
                    ),
                    h.div.class("grid gap-1").children(
                      ...guides.map((guide) => NavigationMenuPanelLink(h, nav, { href: "#guides" }).children(h.span.children(guide.title), h.p.children(guide.about)))
                    )
                  )
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "navigation-menu-featured" })
