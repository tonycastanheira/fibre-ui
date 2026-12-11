import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Sidebar } from "#ui/sidebar"

export const meta = { title: "Groups and a footer", about: "Titled groups of links, a badge with a count, and the account in the `footer`, which stays when collapsed." }

const icon = <M>(h: Html.H<M>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

const Message = UiSchema.TaggedEnum({ Toggled: {} })

const Demo = Html.component({ name: "ExampleSidebarGroups", model: Schema.Struct({ collapsed: Schema.Boolean }), message: Message }).make({
  init: () => ({ collapsed: false }),
  update: { Toggled: ($) => ({ collapsed: !$.model.collapsed }) },
  view: (h, model) =>
    h.div.class("flex h-80 w-full max-w-lg overflow-hidden rounded-md border").children(
      Sidebar(h, {
        label: "Clinic navigation",
        collapsed: model.collapsed,
        onToggle: Message.Toggled(),
        current: "rota",
        header: h.span.children("Riverside Clinic"),
        groups: [
          { items: [{ id: "today", label: "Today", href: "#today", icon: icon(h, "M2.5 7.5L8 3l5.5 4.5V13h-11z") }] },
          {
            title: "Staff",
            items: [
              { id: "rota", label: "Rota", href: "#rota", icon: icon(h, "M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3") },
              { id: "requests", label: "Leave requests", href: "#requests", badge: "3", icon: icon(h, "M3 3.5h10v9H3zM3 4l5 4 5-4") }
            ]
          }
        ],
        footer: h.a.class(`flex h-8 items-center gap-2 rounded-md text-[13px] no-underline hover:bg-accent [&_svg]:size-4 [&_svg]:shrink-0 ${model.collapsed ? "justify-center" : "px-2"}`).attr("href", "#account").children(
          icon(h, "M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 13.5c.5-2.5 2.5-4 5-4s4.5 1.5 5 4"),
          model.collapsed ? h.span.class("sr-only").children("Account") : "Account"
        )
      }),
      h.div.class("flex-1 p-4 text-[13px] text-muted-foreground").children("This week's rota")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "sidebar-groups" })
