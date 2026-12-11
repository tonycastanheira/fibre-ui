import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NotificationSettings } from "#ui/notification-settings"

export const meta = { title: "In a settings card", about: "Under a visible heading and a sentence, with nothing ticked to start." }

const Message = UiSchema.TaggedEnum({ Toggled: { topic: Schema.String, channel: Schema.String, on: Schema.Boolean } })

const Card = Html.component({
  name: "ExampleNotificationSettingsCard",
  model: Schema.Struct({ value: Schema.Record(Schema.String, Schema.Array(Schema.String)) }),
  message: Message
}).make({
  init: () => ({ value: {} }),
  update: {
    Toggled: ($, { channel, on, topic }) => {
      const current = $.model.value[topic] ?? []
      return { value: { ...$.model.value, [topic]: on ? [...current, channel] : current.filter((each) => each !== channel) } }
    }
  },
  view: (h, model) =>
    h.div.class("grid gap-3 rounded-lg border bg-card p-4").children(
      h.h4.class("m-0 text-sm font-semibold").children("Reports"),
      h.p.class("m-0 text-[13px] text-muted-foreground").children("Choose how you hear about new reports. Nothing is on yet."),
      NotificationSettings(h, {
        caption: "Report notifications by channel",
        topics: [{ id: "weekly", label: "Weekly summary" }, { id: "alerts", label: "Occupancy alerts" }],
        channels: [{ id: "email", label: "Email", by: "by email" }, { id: "app", label: "In app", by: "in the app" }],
        value: model.value,
        onToggle: (change) => Message.Toggled(change)
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Card(h, { key: "notification-settings-card" })
