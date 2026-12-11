import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AppShell } from "#ui/app-shell"
import { Sidebar } from "#ui/sidebar"

export const meta = { title: "With the sidebar", about: "The shell with `Sidebar` down the side. Collapse it and the page takes the room." }

// Every link has an icon, as collapsed the sidebar shows only the icons.
const icon = <M>(h: Html.H<M>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

const links = [
  { label: "Patients", d: "M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 13.5c.5-2.5 2.5-4 5-4s4.5 1.5 5 4" },
  { label: "Beds", d: "M2 12.5v-7M2 10h12v2.5M5 7.5h9V10" },
  { label: "Handover", d: "M3 5.5h9M9.5 3l2.5 2.5L9.5 8M13 10.5H4M6.5 8L4 10.5 6.5 13" }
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
          groups: [{ items: links.map(({ d, label }) => ({ id: label.toLowerCase(), label, href: `#${label.toLowerCase()}`, icon: icon(h, d) })) }]
        }),
        header: h.span.class("text-[13px] font-medium").children("Patients"),
        children: h.p.class("m-0 text-[13px] text-muted-foreground").children("18 patients, 2 waiting for a bed.")
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "app-shell-sidebar" })
