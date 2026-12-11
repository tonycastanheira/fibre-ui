import { SettingsSection } from "../../ui/settings-section.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: the heading, the sentence, the fields and the footer come from the caller.
export default {
  component: "settings-section",
  english: {},
  view: (h) =>
    SettingsSection(h, { id: "profile", title: "Profile", description: "Your public name.", children: "Fields", footer: "Save", danger: true })
} satisfies LabelFixture
