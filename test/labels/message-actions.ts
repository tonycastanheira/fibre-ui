import { MessageActions, messageActionsLabels } from "../../ui/message-actions.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "message-actions",
  english: messageActionsLabels,
  view: (h, labels) =>
    MessageActions(h, {
      key: "fixture",
      text: "Lorem ipsum",
      onRegenerate: noop,
      feedback: "good",
      onFeedback: () => noop,
      labels
    })
} satisfies LabelFixture
