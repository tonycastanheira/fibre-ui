import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ArrowLeftRight, Bed, User } from "lucide"
import { AppShell } from "#ui/app-shell"
import { Icon } from "#ui/icon"
import { Sidebar } from "#ui/sidebar"

export const meta = { title: "With the sidebar", about: "The shell with `Sidebar` down the side. Collapse it and the page takes the room." }

// Every link has an icon, as collapsed the sidebar shows only the icons.
const links = [
  { label: "Patients", icon: User },
  { label: "Beds", icon: Bed },
  { label: "Handover", icon: ArrowLeftRight }
]

const Message = UiSchema.TaggedEnum({ Toggled: {} })

const Demo = Html.component({ name: "ExampleAppShellSidebar", model: Schema.Struct({ collapsed: Schema.Boolean }), message: Message }).make({
  init: () => ({ collapsed: false }),
  update: { Toggled: ($) => ({ collapsed: !$.model.collapsed }) },
  view: (h, model) =>
    h.div.class("h-72 w-full overflow-hidden rounded-lg border").children(
      AppShell(h, {
        mainElement: "div",
        mainId: "app-shell-sidebar-content",
        sidebar: Sidebar(h, {
          label: "App shell example",
          collapsed: model.collapsed,
          onToggle: Message.Toggled(),
          current: "patients",
          header: h.span.children("Ward 4"),
          groups: [{ items: links.map(({ icon, label }) => ({ id: label.toLowerCase(), label, href: `#${label.toLowerCase()}`, icon: Icon(h, { icon }) })) }]
        }),
        header: h.span.class("text-[13px] font-medium").children("Patients"),
        children: h.p.class("m-0 text-[13px] text-muted-foreground").children("18 patients, 2 waiting for a bed.")
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "app-shell-sidebar" })
