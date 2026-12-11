import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationMenu } from "effect/ui/kit"
import {
  NavigationMenuArrow,
  NavigationMenuChevron,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanelLink,
  NavigationMenuPopup,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from "#ui/navigation-menu"
import { options, playground } from "../playground.ts"

const orientations = ["horizontal", "vertical"] as const

const panels: Record<string, ReadonlyArray<{ readonly title: string; readonly about: string }>> = {
  services: [
    { title: "Outpatients", about: "Clinics and appointments." },
    { title: "Imaging", about: "X-ray, CT and MRI." },
    { title: "Pharmacy", about: "Prescriptions and advice." }
  ],
  visiting: [
    { title: "Hours", about: "When each ward is open to visitors." },
    { title: "Parking", about: "Where to park, and what it costs." }
  ]
}

const Message = UiSchema.TaggedEnum({ Opened: { value: Schema.String }, Closed: {} })

const Preview = Html.component({
  name: "PlaygroundNavigationMenuPreview",
  props: Schema.Struct({ orientation: Schema.Literals(orientations), arrow: Schema.Boolean, disabled: Schema.Boolean, active: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: null }),
  update: { Opened: (_, { value }) => ({ open: value }), Closed: () => ({ open: null }) },
  view: (h, model) =>
    NavigationMenu(h, {
      key: "playground-navigation-menu",
      props: {
        value: model.open,
        orientation: h.props.orientation,
        sideOffset: h.props.arrow ? 10 : 6,
        side: h.props.orientation === "vertical" ? "inline-end" : "bottom"
      },
      onEmit: {
        RequestedOpen: ({ value }) => Message.Opened({ value }),
        RequestedClose: () => Message.Closed(),
        Settled: () => undefined
      },
      view: (nav) =>
        NavigationMenuRoot(h, nav, { label: "Hospital", orientation: h.props.orientation }).children(
          NavigationMenuList(h, nav).children(
            NavigationMenuItem(h, nav, { key: "services" }).children(
              NavigationMenuTrigger(h, nav, { value: "services" }).children("Services", NavigationMenuChevron(h))
            ),
            NavigationMenuItem(h, nav, { key: "visiting" }).children(
              NavigationMenuTrigger(h, nav, { value: "visiting", disabled: h.props.disabled }).children("Visiting", NavigationMenuChevron(h))
            ),
            NavigationMenuItem(h, nav, { key: "contact" }).children(
              NavigationMenuLink(h, nav, { href: "#playground-navigation-menu", active: h.props.active }).children("Contact")
            )
          ),
          NavigationMenuPortal(h, nav)?.children(
            NavigationMenuPositioner(h, nav).children(
              NavigationMenuPopup(h, nav).children(
                h.props.arrow ? NavigationMenuArrow(h, nav) : null,
                NavigationMenuViewport(h, nav).children(
                  h.div.key(nav.value ?? "none").class("grid w-72 gap-1 p-2").children(
                    ...(panels[nav.value ?? ""] ?? []).map((link) =>
                      NavigationMenuPanelLink(h, nav, { href: "#playground-navigation-menu" }).children(h.span.children(link.title), h.p.children(link.about))
                    )
                  )
                )
              )
            )
          )
        )
    })
})

export default playground({
  name: "navigation-menu",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "arrow", label: "Arrow", initial: true },
    { kind: "toggle", name: "active", label: "Contact is current page", initial: false },
    { kind: "toggle", name: "disabled", label: "Visiting disabled", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-navigation-menu-preview",
      props: {
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
        arrow: values.on("arrow"),
        disabled: values.on("disabled"),
        active: values.on("active")
      }
    }),
  code: (values) => {
    const vertical = values.text("orientation") === "vertical"
    const props = `{ value: model.nav${vertical ? `, orientation: "vertical", side: "inline-end"` : ""}, sideOffset: ${values.on("arrow") ? 10 : 6} }`
    const root = options({ label: "Hospital", orientation: values.text("orientation") }, { orientation: "horizontal" })
    const visiting = options({ value: "visiting", disabled: values.on("disabled") })
    const contact = options({ href: "/contact", active: values.on("active") })
    return `NavigationMenu(h, {
  props: ${props},
  onEmit: {
    RequestedOpen: ({ value }) => Msg.OpenedNav({ value }),
    RequestedClose: () => Msg.ClosedNav(),
    Settled: () => undefined
  },
  view: (nav) =>
    NavigationMenuRoot(h, nav, ${root}).children(
      NavigationMenuList(h, nav).children(
        NavigationMenuItem(h, nav, { key: "services" }).children(
          NavigationMenuTrigger(h, nav, { value: "services" }).children("Services", NavigationMenuChevron(h))
        ),
        NavigationMenuItem(h, nav, { key: "visiting" }).children(
          NavigationMenuTrigger(h, nav, ${visiting}).children("Visiting", NavigationMenuChevron(h))
        ),
        NavigationMenuItem(h, nav, { key: "contact" }).children(
          NavigationMenuLink(h, nav, ${contact}).children("Contact")
        )
      ),
      NavigationMenuPortal(h, nav)?.children(
        NavigationMenuPositioner(h, nav).children(
          NavigationMenuPopup(h, nav).children(${values.on("arrow") ? "\n            NavigationMenuArrow(h, nav)," : ""}
            NavigationMenuViewport(h, nav).children(
              h.div.key(nav.value ?? "none").class("grid w-72 gap-1 p-2").children(
                ...(panels[nav.value ?? ""] ?? []).map((link) =>
                  NavigationMenuPanelLink(h, nav, { href: link.href }).children(h.span.children(link.title), h.p.children(link.about))
                )
              )
            )
          )
        )
      )
    )
})`
  }
})
