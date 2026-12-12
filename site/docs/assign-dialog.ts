import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Giving a course to people and groups, with an optional due date and reminder emails, from one button on the course.",
    "Any \"assign to people by a date\" step that fits the same fields: who, by when, reminders, then confirm."
  ],
  whenNotToUse: [
    { text: "Inviting new people to the workspace by email: that is a form on the People page, not an assignment." },
    { text: "Choosing people in a page's own form, not in a dialog.", instead: "multi-select" },
    { text: "A dialog with other fields: build it from the parts.", instead: "dialog" }
  ],
  usage: `
import { AssignDialog } from "#ui/assign-dialog"

// In the model: \`open\`, \`selected\`, \`query\`, \`results\`, \`due\` (a Date or
// undefined), \`reminders\` (true at first), \`peopleCount\`, \`submitting\` and \`error\`.
h.div.children(
  h.button.attr("type", "button").on("click", Msg.OpenedAssign()).children("Assign"),
  AssignDialog(h, {
    id: "assign",
    open: model.open,
    course: { title: model.course.title },
    people: {
      selected: model.selected,
      query: model.query,
      results: model.results,
      onQuery: (query) => Msg.Queried({ query }),
      onChange: (selected) => Msg.Changed({ selected })
    },
    due: model.due,
    onDue: (due) => Msg.Dated({ due }),
    reminders: model.reminders,
    onReminders: (reminders) => Msg.Reminded({ reminders }),
    summary: { people: model.peopleCount },
    submitting: model.submitting,
    error: model.error,
    onSubmit: () => Msg.Assigned(),
    onClose: () => Msg.ClosedAssign()
  })
)`,
  keyboard: [
    { keys: ["Tab", "Shift+Tab"], action: "Moves through the fields and buttons, and stays inside the dialog." },
    { keys: ["Escape"], action: "Closes the open popup, the results or the calendar, first; then asks the dialog to close." },
    { keys: ["Enter", "Space"], action: "On the reminders switch, turns it on or off. On Assign or Cancel, presses it." },
    { keys: ["ArrowDown", "ArrowUp"], action: "In the people field, opens the results and moves through them, as `multi-select` describes." },
    { keys: ["Backspace"], action: "In the empty people field, focuses the last chip; again, removes it." }
  ],
  accessibility: [
    "The dialog is modal and named by its title, \"Assign\" and the course's title; the sentence under it describes it.",
    "Focus moves into the dialog as it opens. When it closes, focus goes back to the button that opened it, as the kit's `Dialog` does. Open it from a real button.",
    "The people field is a `multi-select` named by its label, and says each add and remove. The due date has a visible label, \"Optional\" beside it, and a calendar button named \"Choose the due date\".",
    "Days before today are disabled in the calendar, and a typed one is refused, so a past date can't be chosen.",
    "The reminders switch is named by its label and described by its hint.",
    "Assign is disabled until someone is chosen. While `submitting`, it shows a spinner and stays focusable but ignores presses.",
    "An `error` shows in an alert above the buttons with `role=\"alert\"`, so it is announced as it appears, with an icon as well as its colour."
  ],
  motion: "The dialog fades and grows as it opens and closes, over the theme's fast duration; the calendar does the same. The switch's thumb slides. With `prefers-reduced-motion: reduce`, each change is instant.",
  responsive: "The dialog is as wide as the screen less 16px on each side, up to 448px, and scrolls inside itself when taller than the screen. Chips and the buttons wrap onto new lines. Every control has a press area at least 24px tall.",
  aiNotes: [
    "The dialog holds no data. Keep `open`, the people field's state, `due`, `reminders`, `submitting` and `error` in the model.",
    "Start `reminders` at `true`: reminders are on by default.",
    "Pass `summary: { people }` with the number of people the choice reaches, counting the members of each chosen group; only the app knows that. Without it there is no summary line.",
    "`due` is a `Date` for a day in the browser's time zone. `onDue` sends `undefined` when the field is cleared.",
    "Pass `now` in tests, so \"today\" and the refused past days don't change with the clock.",
    "Set `submitting` while the assignment is sent, and `error` if it fails; keep the dialog open then. Close it with `open: false` once it is saved.",
    "For another language, pass every label in `labels` and `locale`. `title` and `summary` are functions, so a translation can put the words in its own order; `summary` gets the count and date already written for the locale, and the plural category."
  ],
  related: ["dialog", "multi-select", "date-picker", "switch", "alert"]
} satisfies Doc
