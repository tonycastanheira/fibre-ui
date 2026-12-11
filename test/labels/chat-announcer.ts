import { ChatAnnouncer } from "../../ui/chat-announcer.ts"
import type { LabelFixture } from "./fixture.ts"

/** No text of its own: it says only the `text` it is given. */
export default {
  component: "chat-announcer",
  english: {},
  view: (h) => ChatAnnouncer(h, { text: "Resposta pronta" })
} satisfies LabelFixture
