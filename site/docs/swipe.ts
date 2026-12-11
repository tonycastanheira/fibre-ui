import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Letting people dismiss notifications, banners or list rows by dragging them away with a finger or a mouse.",
    "Two quick actions on a row of a list on a touch screen, such as archive to one side and delete to the other.",
    "A card stack where each card is sent left or right."
  ],
  whenNotToUse: [
    { text: "The only way to do an action. A swipe can't be done from a keyboard or by many assistive technologies: always pair it with buttons." },
    { text: "A row that is itself a link or a button: a swipe never starts on one." },
    { text: "A panel with scrolling content that slides off the screen.", instead: "drawer" },
    { text: "A row that snaps open to show actions and stays open. Use a menu on the row.", instead: "menu" },
    { text: "Reordering items by dragging.", instead: "sortable-list" }
  ],
  usage: `
import { Mount } from "effect/ui"
import { Swipe } from "effect/ui/kit"
import { Button } from "#ui/button"
import { swipeCollapseVariants, swipeTrackVariants, swipeVariants } from "#ui/swipe"

// Each notice in the model: \`{ id, title, leaving: Schema.NullOr(Swipe.Direction), swiping: Schema.Boolean }\`.
// In the messages: \`Swiped: { id, event: Swipe.Event }\`, \`Pressed: { id, direction: Swipe.Direction }\`.
// On \`Dismissed\` or \`Pressed\`, set \`leaving\`, then remove the notice 340ms later from a Command.
// On \`Pressed\`, also move focus to the next notice: the pressed button leaves with its row.
h.ul.attr("aria-label", "Notifications").children(
  model.notices.map((notice) =>
    h.li.key(notice.id).class(swipeCollapseVariants({ class: "pb-2" })).children(
      h.div.class(swipeTrackVariants()).children(
        h.div
          .class(swipeVariants({ variant: "row", class: "rounded-md border" }))
          .attrs({
            "data-swiping": notice.swiping ? "" : undefined,
            "data-swipe-direction": notice.leaving ?? undefined
          })
          .onMount(
            Swipe.TrackSwipe({ directions: notice.leaving === null ? ["left", "right"] : [] }).pipe(
              Mount.map((event) => Msg.Swiped({ id: notice.id, event }))
            )
          )
          .children(
            h.span.class("flex-1 truncate").children(notice.title),
            Button(h, { variant: "ghost", onPress: Msg.Pressed({ id: notice.id, direction: "right" }) })
              .attr("aria-label", \`Archive: \${notice.title}\`)
              .children("Archive")
          )
      )
    )
  )
)`,
  keyboard: [],
  accessibility: [
    "The swipe itself takes no keyboard input and has no role: it is a pointer gesture only. Put a button in each item for every action a swipe does, as in the example, so keyboard, switch and screen reader users can do the same thing.",
    "When a button dismisses an item, render `data-swipe-direction` on it, so it leaves the same way a swipe sends it.",
    "Give each button a name that says which item it acts on, such as \"Archive: Invoice #2041 was paid\", since many rows have the same buttons.",
    "Once an item has left, `swipeVariants` makes it `visibility: hidden` as well as transparent, so its buttons leave the Tab order and the accessibility tree even before you remove it. A button that sends its own item away therefore loses focus: in its message, move focus with `HtmlCommand.Focus` to the next item, to an Undo button, or to the list, as the examples do, and announce what happened if it isn't obvious.",
    "The underlay labels (`swipeUnderlayVariants`, `swipeActionVariants`) are hints for sighted pointer users. Hide them with `aria-hidden`, and pair each colour with a word, such as \"Archive\" or \"Delete\". Swipe directions are physical, so the first label sits at the left, under a swipe to the right, in a right-to-left page too.",
    "A swipe never starts on a button, a link, a form control or anything with `data-swipe-ignore`, so the buttons inside still work."
  ],
  motion: "While dragged, the item follows the pointer with no delay and lifts with a shadow. Released short of the threshold, it slides back over 200ms. Dismissed, it slides out of its track and fades over 200ms, and is then hidden. Inside `swipeCollapseVariants`, its row's height then folds to zero over 200ms after a 120ms delay, so the items below slide up. With `prefers-reduced-motion: reduce`, these transitions are switched off, so the item and its row leave at once; it still follows the pointer while dragged, since that is the person's own movement.",
  responsive: "A drag locks to an axis after 6px. With only left and right allowed, the browser keeps vertical scrolling, so a list of swipeable rows still scrolls on a phone. A release dismisses past 40px or faster than 0.5px per millisecond. The items are as wide as their container, and a `row` is at least 44px tall.",
  aiNotes: [
    "Swipe has no component: use `Swipe.TrackSwipe` from the kit in `.onMount(...)`, and the class helpers from `#ui/swipe` for the look.",
    "Render `data-swiping` from `Started` until `Cancelled` or `Dismissed`, and `data-swipe-direction` from `Dismissed` or a button press. The kit doesn't write either.",
    "Remove the item after its exit: 200ms for a plain item, or 340ms inside `swipeCollapseVariants`. Run a Command that sleeps that long, then removes it.",
    "Pass `directions: []` once the item is leaving, so it can't be grabbed again.",
    "Space a collapsing list with padding on each wrapper (`pb-2`), not a `gap`, and put no padding or border on the wrapper's one child.",
    "`swipeVariants` takes `variant`: `default` adds no surface, `row` is a list row and `card` a bordered card. `swipeActionVariants` takes `tone`.",
    "Always add buttons for the same actions. Never make the swipe the only way."
  ],
  related: ["toast", "banner", "sortable-list", "drawer"]
} satisfies Doc
