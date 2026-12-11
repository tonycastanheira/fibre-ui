import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A bottom sheet on a phone for a short task, such as setting a goal or picking filters, that people swipe away when done.",
    "A side panel for navigation or details that slides in from the left or right edge.",
    "A sheet that rests at more than one height, such as half and full, using snap points."
  ],
  whenNotToUse: [
    { text: "A task on a wide screen that needs people's full attention.", instead: "dialog" },
    { text: "Confirming a destructive action.", instead: "alert-dialog" },
    { text: "A few controls next to the button that opened them.", instead: "popover" },
    { text: "Navigation that should always be visible on a wide screen.", instead: "sidebar" },
    { text: "A message that needs no response.", instead: "toast" }
  ],
  usage: `
import { Drawer } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { DrawerBackdrop, DrawerContent, DrawerDescription, DrawerFooter, DrawerHandle, DrawerHeader, DrawerPopup, DrawerTitle, DrawerViewport } from "#ui/drawer"

// In the model: \`goalOpen: Schema.Boolean\`.
// In the messages: \`ToggledGoal: { open: Schema.Boolean }\`.
Drawer(h, {
  key: "goal",
  props: { open: model.goalOpen },
  onEmit: {
    RequestedOpen: () => Msg.ToggledGoal({ open: true }),
    RequestedClose: () => Msg.ToggledGoal({ open: false }),
    Settled: () => undefined,
    Snapped: () => undefined
  },
  view: (drawer) =>
    h.div.children(
      drawer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Set goal"),
      drawer.portal(h.div)?.children(
        DrawerBackdrop(h, drawer),
        DrawerViewport(h, drawer).children(
          DrawerPopup(h, drawer).children(
            DrawerHandle(h),
            DrawerContent(h).children(
              DrawerHeader(h).children(
                DrawerTitle(h, drawer).children("Move goal"),
                DrawerDescription(h, drawer).children("Set your daily activity goal.")
              ),
              DrawerFooter(h).children(
                drawer.close(h.button.class(buttonVariants({ class: "w-full" }))).children("Done")
              )
            )
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Enter", "Space"], action: "On the trigger, open the drawer. On the close button, close it. On `DrawerSnapHandle`, move the sheet to its next snap point." },
    { keys: ["Tab"], action: "Moves focus through the drawer. It stays inside while the drawer is open, which is the default." },
    { keys: ["Shift+Tab"], action: "Moves focus back through the drawer, staying inside." },
    { keys: ["Escape"], action: "Closes the drawer, and focus goes back to the trigger." }
  ],
  accessibility: [
    "The popup is a `dialog`, named by `DrawerTitle` and described by `DrawerDescription`, so a screen reader says \"Move goal, dialog\" and reads the description as it opens.",
    "It's modal by default: the page behind can't be reached, focus moves into the drawer when it opens and back to the trigger when it closes.",
    "A swipe is never the only way out. Always draw a close button with `drawer.close`, since `Escape` needs a keyboard and many people can't swipe.",
    "`DrawerHandle` is decoration and isn't announced. With snap points, use `DrawerSnapHandle`, a button with a 24px-tall target, give it an `aria-label` such as \"Resize filters\", and put the current height as text in `DrawerSnapStatus`, a polite live region that announces it after each change.",
    "The panel is set apart from the page by the dimmed backdrop, its border and a shadow, not by colour alone."
  ],
  motion: "The panel slides in from its edge and out again, and the backdrop fades, over the theme's slow duration (300ms by default). During a swipe they follow the finger, and a fast swipe ends the close sooner. A drawer behind an open nested one steps back to 97% of its size. `DrawerIndent` scales the page back to 96% while a drawer is open. With `prefers-reduced-motion: reduce`, every part has `motion-reduce:transition-none`, so the slide and fade are instant, though a swipe still moves the panel with the finger.",
  responsive: "A bottom or top sheet fills the screen's width and stops 3rem short of the far edge, so the page shows behind it. A side drawer is 24rem wide, or 85% of a narrow screen. When the content is taller than the room it has, the panel scrolls inside itself, so nothing is cut off at 400% zoom. `DrawerContent` keeps the text to a readable width on a wide screen. On touch screens, a finger swipes the panel away; inside `DrawerScrollArea` it scrolls instead, until the content is at its top.",
  aiNotes: [
    "It has no words of its own, so no `labels`: the title, the description and the content are yours. Name a `DrawerSnapHandle` with an `aria-label` in the page's language.",
    "`props.open` is required and controlled: set it from `RequestedOpen` and `RequestedClose`. `onEmit` needs `Settled` and `Snapped` too, even when they return `undefined`.",
    "`drawer.portal(h.div)` is `undefined` while closed: chain with `?.children(...)`.",
    "Nest the parts in order: portal, `DrawerBackdrop` and `DrawerViewport`, then `DrawerPopup` inside the viewport.",
    "Always give it a `DrawerTitle`, and a close button.",
    "Set the edge with `props.swipeDirection` on the kit's `Drawer`: `\"down\"` (the default) for a bottom sheet, `\"left\"` or `\"right\"` for a side drawer. The popup follows it.",
    "For snap points, pass `snapPoints` lowest first and keep `snapPoint` in the model from `Snapped`. Use `size: \"full\"` on `DrawerPopup` so the sheet has room for its tallest point.",
    "Put long content in `DrawerScrollArea`, so it scrolls rather than swiping the drawer.",
    "With `topLayer: false`, pass `contained: true` to `DrawerBackdrop` and `DrawerViewport` so they fill the positioned parent, not the screen."
  ],
  related: ["dialog", "alert-dialog", "popover", "sidebar", "swipe"]
} satisfies Doc
