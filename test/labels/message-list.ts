import { MessageList } from "../../ui/message-list.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The list takes its one fixed text as `jumpLabel`.
export default {
  component: "message-list",
  english: { jumpLabel: "Jump to latest" },
  view: (h, labels) =>
    MessageList(h, {
      key: "fixture",
      label: "Lorem",
      keys: ["a", "b"],
      item: (index) => h.p.children(index === 0 ? "Alpha" : "Beta"),
      atEnd: false,
      jump: 0,
      onScrolled: () => noop,
      onJump: noop,
      jumpLabel: labels.jumpLabel
    })
} satisfies LabelFixture
