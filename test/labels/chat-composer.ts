import { ChatComposer } from "../../ui/chat-composer.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// It takes each piece of its text as its own option. These are its English defaults.
const english = { label: "Message", placeholder: "Ask anything", sendLabel: "Send", stopLabel: "Stop", attachLabel: "Attach files" }

export default {
  component: "chat-composer",
  english,
  // Drawn twice: ready, with the attach and send buttons, and working, with the stop button.
  view: (h, labels: typeof english) =>
    h.div.children(
      ChatComposer(h, { key: "ready", value: "", onInput: () => noop, onSend: noop, onFiles: () => noop, ...labels }),
      ChatComposer(h, { key: "working", value: "", onInput: () => noop, onSend: noop, onStop: noop, working: true, ...labels })
    )
} satisfies LabelFixture
