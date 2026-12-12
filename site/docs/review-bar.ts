import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "At the bottom of a course editor, to show where the course is (draft, in review, published) while the editor scrolls.",
    "To hold the few actions that move a course on, such as Save draft, Request review, Approve and Publish.",
    "To say how many problems block publishing, with a button that shows them."
  ],
  whenNotToUse: [
    { text: "A status on its own, next to a record in a list.", instead: "badge" },
    { text: "A message about the whole page, such as a lost connection.", instead: "banner" },
    { text: "Actions on one item, such as a row or a block.", instead: "menu" },
    { text: "A short notice after an action, such as \"Course published\".", instead: "toast" }
  ],
  usage: `
import { ReviewBar } from "#ui/review-bar"

// At the bottom of the editor's scrolling container:
ReviewBar(h, {
  key: "course",
  state: model.course.state,
  savedAt: model.savedAt,
  saving: model.saving,
  problems: model.problems.length,
  onShowProblems: () => Msg.ShowedProblems(),
  actions: [
    { id: "save", label: "Save draft" },
    { id: "publish", label: "Publish", disabled: model.problems.length > 0, reason: "Fix the problems first" }
  ],
  onAction: (id) => Msg.Acted({ id })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the problems button, then each action, the menu button on a narrow bar included. A disabled action with a reason keeps its place, and its tooltip opens." },
    { keys: ["Enter", "Space"], action: "Presses the focused button, or opens the menu." },
    { keys: ["ArrowDown", "ArrowUp"], action: "Moves through the menu's actions." },
    { keys: ["Escape"], action: "Closes the menu or the tooltip." }
  ],
  accessibility: [
    "The bar is a `section` named by `labels.region`, \"Course status\" by default, so a screen reader lists it as a region. Give each bar on a page its own name.",
    "The state is a word in the badge, with a dot that repeats it in colour, so it never rests on colour.",
    "When a save finishes, a polite live region says `labels.saved` with the time, such as \"Saved now\". It says nothing while saving, nothing on every save, and at most once a minute, so autosave doesn't talk over the person.",
    "A disabled action with a `reason` stays focusable with `aria-disabled=\"true\"`. Its tooltip opens on hover and keyboard focus, and is the button's description, so a screen reader reads the reason after the name.",
    "In the menu, a disabled action is a disabled item with its reason under its label.",
    "The problems count has an icon in the destructive colour and the count in words."
  ],
  motion: "The menu and the tooltips fade and grow in from their button. With `prefers-reduced-motion: reduce` they show at once.",
  responsive: "The bar fills its container and sticks to its bottom. Under 640px wide (the container's width, not the window's) every action but the main one, the last, folds into a menu behind a 34px button, and the save status is cut short with an ellipsis. Buttons are 28px tall or more, large enough for touch.",
  aiNotes: [
    "Put the bar inside the editor's scrolling container, as its last child: it sticks to that container's bottom, not the window's.",
    "The last action is the main one: it stays a button on a narrow bar and is drawn in the `default` look unless `variant` says otherwise. Put Publish or Approve last.",
    "The app decides which actions to show for the state and the person's role; the bar only draws them.",
    "Give a `reason` with every disabled action. Without one, the button is plainly disabled and can't explain itself.",
    "Set `saving` to true while the save is in flight, then false with the new `savedAt`. Only that change is announced, so don't toggle `saving` for anything else.",
    "Pass `labels` and `locale` together for another language: \"Saved 2 minutes ago\" is written by `Intl.RelativeTimeFormat` in `locale`, and `labels.saved` places it, such as `Salvo ${time}`.",
    "The save time is a `relative-time` with `refresh`: it updates every minute on its own. Pass `now` in tests and on the server.",
    "Write `labels.saved` with `time` in it once, such as `Saved ${time}`: the bar puts the live time element where `time` is."
  ],
  related: ["badge", "button", "menu", "tooltip", "relative-time", "banner"]
} satisfies Doc
