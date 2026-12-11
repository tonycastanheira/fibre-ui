import { Run } from "../../src/index.ts"
import { ChatMessage, chatMessageLabels } from "../../ui/chat-message.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "chat-message",
  english: chatMessageLabels,
  // One of each speaker; the agent's finished reply shows the copy button.
  view: (h, labels) =>
    h.div.children(
      ChatMessage(h, { key: "mine", message: Run.Message.make({ id: "m1", role: "user", text: "Olá", streaming: false }), labels }),
      ChatMessage(h, { key: "theirs", message: Run.Message.make({ id: "m2", role: "assistant", text: "Bom dia", streaming: false }), labels })
    )
} satisfies LabelFixture
