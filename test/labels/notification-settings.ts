import { NotificationSettings, notificationSettingsLabels } from "../../ui/notification-settings.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "notification-settings",
  english: notificationSettingsLabels,
  view: (h, labels) =>
    NotificationSettings(h, {
      caption: "Lorem",
      topics: [{ id: "a", label: "Alpha", description: "Ipsum" }],
      channels: [{ id: "x", label: "Xray", by: "via xray" }],
      value: { a: ["x"] },
      onToggle: () => noop,
      labels
    })
} satisfies LabelFixture
