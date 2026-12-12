import { AssignDialog, assignDialogLabels } from "../../ui/assign-dialog.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const chosen = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta"].map((label) => ({ value: label.toLowerCase(), label }))

export default {
  component: "assign-dialog",
  english: assignDialogLabels,
  view: (h, labels) =>
    // Open, with folded chips, a due date, a summary and an error.
    AssignDialog(h, {
      id: "fixture-assign",
      open: true,
      course: { title: "Theta" },
      people: {
        selected: chosen,
        query: "iota",
        results: [],
        onQuery: () => noop,
        onChange: () => noop
      },
      due: new Date(2027, 0, 20),
      onDue: () => noop,
      reminders: true,
      onReminders: () => noop,
      summary: { people: 7 },
      error: "Kappa",
      onSubmit: () => noop,
      onClose: () => noop,
      now: new Date(2026, 11, 11),
      labels
    })
} satisfies LabelFixture
