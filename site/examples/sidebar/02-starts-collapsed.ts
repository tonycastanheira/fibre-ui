import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Sidebar } from "#ui/sidebar"

export const meta = { title: "Starts collapsed", about: "`collapsed: true` shows icons only. Each link keeps its name for a screen reader, as a tooltip on hover, and beside it on keyboard focus." }

const icon = <M>(h: Html.H<M>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

const Message = UiSchema.TaggedEnum({ Toggled: {} })

const Demo = Html.component({ name: "ExampleSidebarCollapsed", model: Schema.Struct({ collapsed: Schema.Boolean }), message: Message }).make({
  init: () => ({ collapsed: true }),
  update: { Toggled: ($) => ({ collapsed: !$.model.collapsed }) },
  view: (h, model) =>
    h.div.class("flex h-64 w-full max-w-lg overflow-hidden rounded-md border").children(
      Sidebar(h, {
        label: "Reports navigation",
        collapsed: model.collapsed,
        onToggle: Message.Toggled(),
        current: "invoices",
        header: h.span.children("Reports"),
        groups: [{
          items: [
            { id: "overview", label: "Overview", href: "#overview", icon: icon(h, "M2.5 13.5h11M4.5 11V7M8 11V4M11.5 11V8") },
            { id: "invoices", label: "Invoices", href: "#invoices", badge: "12", icon: icon(h, "M4 2.5h8v11l-2-1.2-2 1.2-2-1.2-2 1.2zM6 6h4M6 9h4") },
            { id: "exports", label: "Exports", href: "#exports", icon: icon(h, "M8 2.5v8M4.5 7L8 10.5 11.5 7M3 13.5h10") }
          ]
        }]
      }),
      h.div.class("flex-1 p-4 text-[13px] text-muted-foreground").children("Invoices")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "sidebar-collapsed" })
