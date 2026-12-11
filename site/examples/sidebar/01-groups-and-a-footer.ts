import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar, House, Mail, User } from "lucide"
import { Icon } from "#ui/icon"
import { Sidebar } from "#ui/sidebar"

export const meta = { title: "Groups and a footer", about: "Titled groups of links, a badge with a count, and the account in the `footer`, which stays when collapsed." }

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
          { items: [{ id: "today", label: "Today", href: "#today", icon: Icon(h, { icon: House }) }] },
          {
            title: "Staff",
            items: [
              { id: "rota", label: "Rota", href: "#rota", icon: Icon(h, { icon: Calendar }) },
              { id: "requests", label: "Leave requests", href: "#requests", badge: "3", icon: Icon(h, { icon: Mail }) }
            ]
          }
        ],
        footer: h.a.class(`flex h-8 items-center gap-2 rounded-md text-[13px] no-underline hover:bg-accent [&_svg]:size-4 [&_svg]:shrink-0 ${model.collapsed ? "justify-center" : "px-2"}`).attr("href", "#account").children(
          Icon(h, { icon: User }),
          model.collapsed ? h.span.class("sr-only").children("Account") : "Account"
        )
      }),
      h.div.class("flex-1 p-4 text-[13px] text-muted-foreground").children("This week's rota")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "sidebar-groups" })
