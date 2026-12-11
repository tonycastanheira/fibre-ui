import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Saying a finished reply, or a change in a run's state, to screen reader users in a chat, without moving focus.",
    "Any short news that people who can see already see on screen, such as \"Working.\" or \"Stopped.\""
  ],
  whenNotToUse: [
    { text: "A message everyone should see and that goes away on its own.", instead: "toast" },
    { text: "An error that stops the person, shown on screen.", instead: "alert" },
    { text: "Reading a reply as it streams, word by word: wait until it's finished, as `Run.announcement` does." }
  ],
  usage: `
import { ChatAnnouncer } from "#ui/chat-announcer"
import { Run } from "fibre-ui"

// In the model: \`announced: Schema.optionalKey(Schema.String)\`.
// In update, after applying an event to the run:
//   const said = Run.announcement({ before: model.run, after: run })
//   return { ...model, run, ...(said === undefined ? {} : { announced: said }) }
ChatAnnouncer(h, { text: model.announced })`,
  keyboard: [],
  accessibility: [
    "It's a `div` with `role=\"status\"`, `aria-live=\"polite\"` and `aria-atomic=\"true\"`: a screen reader waits until it has finished speaking, then reads the whole new text.",
    "It's visually hidden and has nothing to focus. It takes no keyboard input. People who can see get the same news from the conversation.",
    "Render it once, from the first render, and change `text`. A live region added at the moment it speaks is often not read.",
    "Setting the same text again says nothing, because the page doesn't change. `undefined` clears it and also says nothing.",
    "`Run.announcement` says a reply once it has finished streaming, and when the run starts working, waits for the person, fails or stops. A reply over 300 characters is cut, since the full text is in the message list.",
    "Use one per page. Two live regions with the same news read it twice."
  ],
  motion: "Nothing moves. It draws nothing on screen.",
  responsive: "Not shown at any size.",
  aiNotes: [
    "It has no words of its own, so no `labels`: it says only the `text` you give it.",
    "`text` is the only option. Always render the component; don't add it only when there's something to say.",
    "Set `text` from `Run.announcement`, and only when it returns a string, so a quiet event doesn't clear the last news.",
    "Don't feed it streamed tokens. It would read every word, over and over.",
    "Don't add `aria-live` to `message-list` to make up for it: that list is quiet on purpose, and this is how a chat speaks.",
    "Translate the words with `Run.announcement`'s `labels`, not here."
  ],
  related: ["message-list", "activity-log", "agent-status", "toast"]
} satisfies Doc
