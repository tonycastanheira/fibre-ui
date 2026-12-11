import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Giving a quick look at what a link leads to, such as a person's profile or a linked document, before people follow it.",
    "Links in running text where a short summary saves a trip to another page.",
    "A list of links to people or items, where one card moves from link to link as the pointer does."
  ],
  whenNotToUse: [
    { text: "A short name or hint for a button or an icon.", instead: "tooltip" },
    { text: "Content people must interact with, such as a form or several actions.", instead: "popover" },
    { text: "Information people need in order to continue. A preview is easy to miss and never opens on touch, so put it on the page." },
    { text: "Something that isn't a link. The card only opens from a link." }
  ],
  usage: `
import { PreviewCard } from "effect/ui/kit"
import {
  PreviewCardArrow,
  PreviewCardLink,
  PreviewCardMeta,
  PreviewCardPopup,
  PreviewCardPositioner
} from "#ui/preview-card"

// In the model: \`open: Schema.Boolean\`.
// In the messages: \`ChangedPreview: { open: Schema.Boolean }\`.
PreviewCard(h, {
  key: "effect-ui-preview",
  props: { open: model.open, sideOffset: 10 },
  onEmit: {
    RequestedOpen: () => Msg.ChangedPreview({ open: true }),
    RequestedClose: () => Msg.ChangedPreview({ open: false }),
    Settled: () => undefined
  },
  view: (previewCard) =>
    h.div.children(
      h.p.children(
        "Built on ",
        PreviewCardLink(h, previewCard, { href: "/effect-ui" }).children("Effect UI"),
        "."
      ),
      previewCard.portal(h.div)?.children(
        PreviewCardPositioner(h, previewCard).children(
          PreviewCardPopup(h, previewCard).children(
            PreviewCardArrow(h, previewCard),
            h.strong.children("Effect UI"),
            h.p.children("Headless components for Effect apps."),
            PreviewCardMeta(h).children("effect/ui/kit")
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Focusing the link with the keyboard opens the card after its `delay`. The card's own links follow the link in the Tab order when the portal is drawn right after it; focus leaving both closes the card." },
    { keys: ["Escape"], action: "Closes the open card, wherever focus is. If focus was in the card, it goes back to the link." },
    { keys: ["Enter"], action: "Follows the link, as any link does. The card adds nothing to it." }
  ],
  accessibility: [
    "The link is a plain `a` and the only way in for assistive technology. The card adds no ARIA to it, the card has no role, and focus never moves into it on its own. A screen reader hears only the link.",
    "So put nothing in the card that the link's page doesn't also offer: it is an extra for pointer and sighted keyboard users, not the only place for any information.",
    "Only keyboard focus that shows a focus ring opens the card, so clicking the link doesn't pop it open.",
    "The link is in the brand colour and underlined, so it doesn't rely on colour. Its underline darkens while the card is open, and it shows the 2px focus ring when focused.",
    "The card opens after 600ms of hover and closes 300ms after the pointer leaves, by default. The pointer can cross the gap diagonally to the card without closing it.",
    "Its text is muted grey on the popover background; both come from the theme, which keeps 4.5:1 for text."
  ],
  motion: "The card fades in and grows from 97% scale over the theme's fast duration (150ms by default), and shrinks and fades out the same way. Opened by keyboard focus, or closed with `Escape`, it appears and disappears with no transition. In a card that moves between several links, inside `PreviewCardViewport`, the old content fades out and the new fades in over 200ms. The link's underline colour changes over the same fast duration. With `prefers-reduced-motion: reduce`, every change is instant.",
  responsive: "The card is 288px wide, or 208px at `size: \"sm\"`, never wider or taller than the screen has room for (it scrolls inside past that), and moves to whichever side of the link has room. A touch on the link opens nothing and simply follows it, so on touch screens the card is never seen: never rely on it there.",
  aiNotes: [
    "It has no words of its own, so there is no `labels` option: the link and the card's content are yours.",
    "`open` is required and controlled: open on `RequestedOpen` and close on `RequestedClose`, or the card never shows. Handle `Settled` too, even with `undefined`.",
    "Draw the popup inside `previewCard.portal(h.div)?.children(...)`, soon after the link. The portal returns `undefined` while closed.",
    "Give `sideOffset: 10` in the props when you draw `PreviewCardArrow`, so the arrow has room.",
    "With several links in one card, give each `PreviewCardLink` an `id`, store the `id` from `RequestedOpen` and pass it as `triggerId`, and wrap the changing content in `PreviewCardViewport`.",
    "Don't put the only copy of any information or action in the card. Don't use it on a button or plain text."
  ],
  related: ["tooltip", "popover", "user-card"]
} satisfies Doc
