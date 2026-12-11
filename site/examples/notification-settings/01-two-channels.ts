import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NotificationSettings } from "#ui/notification-settings"

export const meta = { title: "Two channels, kept in a model", about: "The app keeps `value`; `onToggle` sends which topic and channel changed, and the update adds or removes it." }

const Message = UiSchema.TaggedEnum({ Toggled: { topic: Schema.String, channel: Schema.String, on: Schema.Boolean } })

const Settings = Html.component({
  name: "ExampleNotificationSettingsTwoChannels",
  model: Schema.Struct({ value: Schema.Record(Schema.String, Schema.Array(Schema.String)) }),
  message: Message
}).make({
  init: () => ({ value: { rota: ["email"], swaps: ["email", "sms"] } }),
  update: {
    Toggled: ($, { channel, on, topic }) => {
      const current = $.model.value[topic] ?? []
      return { value: { ...$.model.value, [topic]: on ? [...current, channel] : current.filter((each) => each !== channel) } }
    }
  },
  view: (h, model) =>
    NotificationSettings(h, {
      caption: "Rota notifications by channel",
      topicsLabel: "Tell me when",
      topics: [
        { id: "rota", label: "The rota is published" },
        { id: "swaps", label: "Someone asks to swap", description: "With the shift and who asked" },
        { id: "cover", label: "Cover is needed" }
      ],
      channels: [{ id: "email", label: "Email", by: "by email" }, { id: "sms", label: "Text", by: "by text message" }],
      value: model.value,
      onToggle: (change) => Message.Toggled(change)
    })
})

export default <Msg>(h: Html.H<Msg>) => Settings(h, { key: "notification-settings-two-channels" })
