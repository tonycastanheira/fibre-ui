import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A bar fixed to the bottom of the screen that must stay above a phone's on-screen keyboard, such as a chat composer or a Save strip, with `KeyboardBar`.",
    "A full-height page or panel whose last field would otherwise sit under the keyboard, with `KeyboardInset`.",
    "Knowing in your model whether a keyboard is up and how much it covers, with `onBand`."
  ],
  whenNotToUse: [
    { text: "Content that scrolls with the page. The browser already scrolls a focused field into view." },
    { text: "A toolbar at the top of the screen. The keyboard doesn't cover it.", instead: "toolbar" },
    { text: "A whole chat layout, which handles the composer for you.", instead: "chat-composer" }
  ],
  usage: `
import { VirtualKeyboard } from "effect/ui/kit"
import { KeyboardBar } from "#ui/virtual-keyboard"

// In the model: \`keyboard: Schema.NullOr(VirtualKeyboard.Band)\`, only if you need it.
// In the messages: \`KeyboardChanged: { band: Schema.NullOr(VirtualKeyboard.Band) }\`.
h.div.class("pb-16").children(
  // The page, with room at the bottom for the bar.
  KeyboardBar(h, { onBand: (band) => Msg.KeyboardChanged({ band }) }).children(
    h.input.attrs({ type: "text", "aria-label": "Message" }),
    h.button.attrs({ type: "button" }).children("Send")
  )
)`,
  keyboard: [],
  accessibility: [
    "It takes no keys and adds no roles or names. It only moves things out from under the on-screen keyboard.",
    "`KeyboardBar` is a plain `<div>`. Give what's inside it the right roles and names, such as a labelled input and a named button.",
    "A bar fixed to the bottom can cover the field that has focus, at high zoom or on a short screen. Leave room under the page's content at least as tall as the bar, so nothing focusable ends up behind it.",
    "The keyboard counts as up only while a text field has focus, so the inset never changes for people using a hardware keyboard."
  ],
  motion: "`KeyboardBar` slides up and down with the keyboard over 150ms, and `KeyboardInset`'s bottom padding changes over 150ms. With `prefers-reduced-motion: reduce`, both jump at once.",
  responsive: "It only does anything on a touch device with an on-screen keyboard. On a desktop, or while no text field has focus, the inset is 0. `KeyboardBar` spans the screen's width, lays its contents out in a row with a hairline along its top, and pads its bottom by the phone's safe area, so it clears the home indicator when no keyboard is up. In browsers where the page already shrinks above the keyboard, the inset stays 0 because nothing is covered.",
  aiNotes: [
    "Both parts work from CSS alone. Pass `onBand` only when your model needs to know about the keyboard.",
    "`onBand` sends `null` while no keyboard is up, so store a nullable band.",
    "Use `KeyboardBar` for something fixed to the bottom, and `KeyboardInset` around content that scrolls. Each tracks the keyboard on its own.",
    "`KeyboardBar` is `position: fixed`, so it doesn't take up room. Pad the bottom of the page by its height.",
    "Don't use it to hide content when the keyboard opens. People still need to see what they're typing into."
  ],
  related: ["chat-composer", "app-shell", "toolbar", "input"]
} satisfies Doc
