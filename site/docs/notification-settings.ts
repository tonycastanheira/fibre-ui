import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A settings page where people choose which notifications reach them, and by which channel.",
    "Several kinds of notification across the same two to four channels, such as email, push and in the app."
  ],
  whenNotToUse: [
    { text: "Only one channel, so each topic is on or off.", instead: "switch" },
    { text: "A few unrelated settings, each with its own label.", instead: "checkbox-group" },
    { text: "Choosing how often, such as daily or weekly.", instead: "radio-group" }
  ],
  usage: `
import { NotificationSettings } from "#ui/notification-settings"

// In the model: \`notifications: Schema.Record(Schema.String, Schema.Array(Schema.String))\`,
// such as \`{ comments: ["email", "app"], billing: ["email"] }\`.
// In the messages: \`NotificationToggled: { topic: Schema.String, channel: Schema.String, on: Schema.Boolean }\`.
NotificationSettings(h, {
  caption: "Notifications by channel",
  topics: [
    { id: "comments", label: "Comments", description: "On things you made or follow" },
    { id: "billing", label: "Billing", description: "Invoices and failed payments" }
  ],
  channels: [
    { id: "email", label: "Email", by: "by email" },
    { id: "app", label: "In app", by: "in the app" }
  ],
  value: model.notifications,
  onToggle: (change) => Msg.NotificationToggled(change)
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the table's scroll box, then through the checkboxes, along each row, then down to the next." },
    { keys: ["ArrowLeft", "ArrowRight"], action: "On the scroll box, scrolls the table sideways when it's wider than the box." },
    { keys: ["Space"], action: "Ticks or clears the focused checkbox, and sends `onToggle`." }
  ],
  accessibility: [
    "It sits in a scroll box that is a `region` named by `caption`, and a Tab stop, so a keyboard can scroll a table too wide for a phone. It is a table named by a hidden caption, the same `caption` option. Channels are column headings and topics row headings, so a screen reader can read either for any cell.",
    "Each checkbox is a native `input` named by the topic and the channel's `by` words, such as \"Comments by email\", so it makes sense on its own, as when reached with Tab.",
    "Ticked and cleared are shown by the checkbox's own tick, in the brand colour, not by colour alone.",
    "Each change takes effect at once, with no Save. Say so near the table, such as \"Saved as you change them\", and save each change as it comes.",
    "The first column's heading is `topicsLabel`, \"Notify me about\" by default."
  ],
  motion: "Nothing moves.",
  responsive: "Each channel's column is 80px wide; the topics take the rest. When the table is wider than its box, it scrolls sideways. The checkboxes are 16px square, but each sits in a label that takes presses across 32px around it, so they are easier to tap.",
  aiNotes: [
    "Pass `labels` (a `Partial<NotificationSettingsLabels>`) to translate the topics column's heading, `topics`, and `checkbox`, a function that names each checkbox from the topic and the channel's `by`. Each falls back to `notificationSettingsLabels`.",
    "`caption`, `topics`, `channels`, `value` and `onToggle` are all required.",
    "`value` maps each topic's `id` to the `id`s of the channels that are on. A topic missing from it has every channel off.",
    "Write `by` so it follows the topic's label: \"by email\", \"in the app\". The checkbox is named by the two together.",
    "`onToggle` sends whether the box is now on; add or remove the channel in the model from it.",
    "Pass `labels.topics` (or `topicsLabel`) to change or translate the first column's heading, \"Notify me about\" by default."
  ],
  related: ["settings-section", "checkbox", "switch", "table"]
} satisfies Doc
