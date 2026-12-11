import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Content people ask for and can act on, next to the button that opened it, such as a filter form or a list of notifications.",
    "A small form that edits one thing on the page without leaving it, such as renaming an item.",
    "Extra detail about an item that people open on purpose, with links or buttons inside."
  ],
  whenNotToUse: [
    { text: "A short label for an icon button, shown on hover.", instead: "tooltip" },
    { text: "A list of actions or commands to pick from.", instead: "menu" },
    { text: "A task that needs people's full attention, or must be answered before going on.", instead: "dialog" },
    { text: "Confirming a destructive action.", instead: "alert-dialog" },
    { text: "A long form or a lot of content on a phone.", instead: "drawer" }
  ],
  usage: `
import { Popover } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { PopoverArrow, PopoverDescription, PopoverFooter, PopoverPopup, PopoverPositioner, PopoverTitle } from "#ui/popover"

// In the model: \`notificationsOpen: Schema.Boolean\`.
// In the messages: \`ToggledNotifications: { open: Schema.Boolean }\`.
Popover(h, {
  key: "notifications",
  props: { open: model.notificationsOpen, sideOffset: 12 },
  onEmit: {
    RequestedOpen: () => Msg.ToggledNotifications({ open: true }),
    RequestedClose: () => Msg.ToggledNotifications({ open: false }),
    Settled: () => undefined
  },
  view: (popover) =>
    h.div.children(
      popover.trigger({ element: h.button.class(buttonVariants({ variant: "outline" })) }).children("Notifications"),
      popover.portal(h.div)?.children(
        PopoverPositioner(h, popover).children(
          PopoverPopup(h, popover).children(
            PopoverArrow(h, popover),
            PopoverTitle(h, popover).children("Notifications"),
            PopoverDescription(h, popover).children("You're all caught up."),
            PopoverFooter(h).children(
              popover.close(h.button.class(buttonVariants({ variant: "outline", size: "sm" }))).children("Close")
            )
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Enter"], action: "On the trigger, opens or closes the popover. `Space` does the same. On the close button, closes it." },
    { keys: ["Tab"], action: "When the popover opens from a press, focus moves to the first thing in it that Tab reaches, or to the popup. Tab then moves through the popup; tabbing out of it closes the popover." },
    { keys: ["Escape"], action: "Closes the popover, wherever focus is, and puts focus back on the trigger if it was inside." }
  ],
  accessibility: [
    "The popup is a non-modal `dialog`, named by `PopoverTitle` with `aria-labelledby` and described by `PopoverDescription` with `aria-describedby`. A screen reader says \"Notifications, dialog\" as focus moves into it.",
    "The trigger has `aria-haspopup=\"dialog\"` and `aria-expanded`, and `aria-controls` points at the popup while it's open, so a screen reader says \"Notifications, button, collapsed\" before it opens.",
    "Focus moves into the popup when it opens from a press, and back to the trigger when it closes from inside. A popover opened by hover takes no focus.",
    "The page stays usable while it's open. Pass `modal: \"trap-focus\"` or `modal: true` to keep focus inside; then the popup has `aria-modal=\"true\"`.",
    "Always give it a `PopoverTitle`, or the dialog has no name. Hide the title visually if the design has none, but keep it.",
    "The popup is set apart from the page by a border and a shadow, not by colour alone.",
    "When the popup itself takes focus, because nothing in it can, it shows the same 2px focus ring as any control.",
    "The arrow is `aria-hidden`, and hidden from sight when it can't point at the trigger's middle."
  ],
  motion: "The popup fades in and grows from 97% to full size over the theme's fast duration (150ms by default), from the trigger, and the reverse as it closes. When a keyboard press, `Escape` or focus leaving opens or closes it, the change is instant. With several triggers, the content inside `PopoverViewport` cross-fades over 200ms. With `prefers-reduced-motion: reduce`, every change is instant.",
  responsive: "The popup is 18rem wide by default, 14rem at `size: \"sm\"`, or as wide as its content at `size: \"auto\"`, and never wider or taller than the room the screen has: past that it scrolls inside. When it doesn't fit on its side, it flips to the other side and shifts along the edge to stay on screen. On a phone, prefer a `drawer` for anything longer than a few lines. The trigger is a normal button, so its touch target is the button's size.",
  aiNotes: [
    "It has no words of its own, so there is no `labels` option: the title, text and buttons are yours.",
    "`props.open` is required and controlled: set it from `RequestedOpen` and `RequestedClose`. `onEmit` also needs `Settled`, which can return `undefined`.",
    "Use `popover.trigger({ element: ... })`, which takes an options object, unlike the other parts.",
    "`popover.portal(h.div)` is `undefined` while closed: chain with `?.children(...)`.",
    "Nest the parts in order: portal, `PopoverPositioner`, `PopoverPopup`, then the arrow, title, description and footer. `PopoverTitle` is an `h2`.",
    "With `PopoverArrow`, leave room for it with `sideOffset: 12`.",
    "For one popover shared by several triggers, store the `id` from `RequestedOpen`, pass it as `triggerId`, and wrap the content in `PopoverViewport`.",
    "Don't use a popover for hover-only hints: use `tooltip`."
  ],
  related: ["tooltip", "preview-card", "dialog", "menu", "drawer"]
} satisfies Doc
