import { ActivityFeed } from "../../ui/activity-feed.ts"
import type { LabelFixture } from "./fixture.ts"

// The feed has no text of its own: every word comes from its items.
export default {
  component: "activity-feed",
  english: {},
  view: (h) =>
    ActivityFeed(h, {
      label: "Atividade",
      items: [{ id: "a", actor: "Rui Costa", action: "comentou", time: "ontem", content: "Certo." }]
    })
} satisfies LabelFixture
