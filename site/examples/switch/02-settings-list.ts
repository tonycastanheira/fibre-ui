import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch } from "#ui/switch"

export const meta = { title: "In a settings list", about: "The switch at the end of each row, named by `aria-labelledby` and described by the line under the title." }

const settings = [
  { id: "digest", title: "Daily digest", note: "One email each morning with the day's changes." },
  { id: "mentions", title: "Mentions", note: "A notification whenever someone mentions you." }
] as const

const Message = UiSchema.TaggedEnum({ Toggled: { id: Schema.String, checked: Schema.Boolean } })

const Demo = Html.component({ name: "ExampleSwitchSettings", model: Schema.Struct({ on: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ on: ["mentions"] }),
  update: { Toggled: ($, { id, checked }) => ({ on: checked ? [...$.model.on, id] : $.model.on.filter((each) => each !== id) }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md divide-y rounded-md border bg-card").children(
      ...settings.map((setting) =>
        h.div.key(setting.id).class("flex items-center justify-between gap-4 p-3").children(
          h.div.class("grid gap-0.5").children(
            h.span.attr("id", `switch-settings-${setting.id}`).class("text-[13px] font-medium").children(setting.title),
            h.span.attr("id", `switch-settings-${setting.id}-note`).class("text-xs text-muted-foreground").children(setting.note)
          ),
          Switch(h, {
            props: { checked: model.on.includes(setting.id) },
            onToggle: ({ checked }) => Message.Toggled({ id: setting.id, checked })
          }).attrs({ "aria-labelledby": `switch-settings-${setting.id}`, "aria-describedby": `switch-settings-${setting.id}-note` })
        )
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "switch-settings" })
