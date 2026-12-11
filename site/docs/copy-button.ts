import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Next to a value people copy rather than read, such as a command, an ID, a colour or a link.",
    "On a chat message or a snippet, where copying is the one thing to do with it."
  ],
  whenNotToUse: [
    { text: "A block of code: it has a copy button built in.", instead: "code-block" },
    { text: "A row of actions on a chat message, with copy among them.", instead: "message-actions" },
    { text: "Text people will read or change in place: leave it selectable instead." }
  ],
  usage: `
import { CopyButton } from "#ui/copy-button"

// It keeps its own state, so mount it with a \`key\` that's unique on the page.
CopyButton(h, {
  key: "install",
  props: {
    text: "bunx shadcn@latest add @fibre/copy-button",
    label: "Copy the command"
  }
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the button." },
    { keys: ["Enter"], action: "Copies `text`. `Space` does the same." }
  ],
  accessibility: [
    "It's a native `button` named by `label`, so a screen reader says \"Copy the command, button\". The icon is hidden from screen readers.",
    "After a press, a status region beside the button (not inside it, where a screen reader would only read the button's name) says \"Copied\", or \"Couldn't copy\" if the browser refused, without moving focus. It goes back after two seconds, and says nothing then.",
    "Success shows as a tick in place of the copy icon, and with `showLabel` as the word \"Copied\", not by colour alone. With the `ghost` or `outline` look the button also turns the theme's done colour; on the filled looks it keeps its own, which the done colour wouldn't stand out from at 4.5:1.",
    "Icon only, the button is named by `label` throughout. With `showLabel`, the shown words are its name, so for the two seconds \"Copied\" shows, that is its name too, and the name always matches what's on screen.",
    "The clipboard needs a secure page (https or localhost). Elsewhere every press says \"Couldn't copy\".",
    "Make `label` say what it copies, such as \"Copy the API key\". A page with several plain \"Copy\" buttons is hard to move through."
  ],
  motion: "Its colours change over 150ms on hover and after a copy, and it nudges down 1px while pressed. With `prefers-reduced-motion: reduce`, the colour change is instant. The icon swap is instant.",
  responsive: "By default it's an icon button 28px square; `size: \"icon\"` makes it 34px, and `showLabel` makes it 28px tall with the label. All are small for a finger, so leave space round it on touch screens.",
  aiNotes: [
    "Translate it with its props: `label` names it, and `copiedLabel` and `failedLabel` are what it says after a press.",
    "It's a component: call it with `key` and `props`, not with options directly.",
    "`text` and `label` are required. `label` is the button's name even when only the icon shows.",
    "Each copy button needs its own `key`. Two with the same key share one state.",
    "Don't copy from your own `update` instead: the copy runs inside the click, which is what lets the browser allow it.",
    "`variant` is `default`, `secondary`, `outline` or `ghost` (the default); `size` is `default`, `sm`, `icon` or `icon-sm`.",
    "`title` sets the browser's hover tooltip, such as the same words as `label` on an icon-only button. It isn't shown on keyboard focus, so it never replaces `label`."
  ],
  related: ["code-block", "message-actions", "button", "toast"]
} satisfies Doc
