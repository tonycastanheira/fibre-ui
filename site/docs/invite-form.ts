import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Inviting colleagues to a workspace from a People page, a few at a time or a whole team at once.",
    "Taking a list of emails pasted from a mail client or a spreadsheet column, and saying which entries aren't emails before anything is sent.",
    "Taking a CSV exported from a spreadsheet, in English or Portuguese, with commas or semicolons."
  ],
  whenNotToUse: [
    { text: "Choosing people who are already in the workspace, such as to assign a course.", instead: "multi-select" },
    { text: "Adding files of any kind to a form.", instead: "file-drop" },
    { text: "Showing who has been invited and changing their role.", instead: "members-list" }
  ],
  usage: `
import { InviteForm } from "#ui/invite-form"

// In the model: \`groupQuery\`, \`groupResults\`, \`sending\` and \`error\`.
// On \`SearchedGroups\`, search and store the results. On \`Invited\`, send the
// invites in a command; when it succeeds, change \`formId\` to start afresh.
InviteForm(h, {
  id: model.formId,
  onSubmit: (submission) => Msg.Invited({ submission }),
  onGroupQuery: (query) => Msg.SearchedGroups({ query }),
  groupResults: model.groupResults,
  submitting: model.sending,
  error: model.error
})`,
  keyboard: [
    { keys: ["ArrowLeft", "ArrowRight"], action: "On a tab, moves between Type emails and Upload a CSV." },
    { keys: ["Tab"], action: "Moves from the tabs into the panel, then to the role, the groups and the send button." },
    { keys: ["Enter"], action: "In the emails field, starts a new line; it never sends the form. On the send button, sends it." },
    { keys: ["Enter", "Space"], action: "On \"choose one\", opens the file picker. On a select, opens its list." },
    { keys: ["ArrowDown", "ArrowUp"], action: "In an open select, moves through its options; Enter picks one." },
    { keys: ["Escape"], action: "Closes an open select or the groups' results." }
  ],
  accessibility: [
    "The tabs are a tab list named \"How to add people\". Only the active tab is a Tab stop.",
    "The emails field is named by its label and described by its hint, which says how to separate the emails.",
    "The emails it finds are a list named \"Emails found\". An entry that isn't an email shows an alert icon and the words \"not an email\", so it never rests on colour.",
    "The drop zone's \"choose one\" button opens the file picker, so a CSV can be added without dragging. A refused file is explained in an alert.",
    "The column selects, the role select and the groups field are each named by their visible label.",
    "The preview table is a named region and a Tab stop, so keyboard users can scroll a wide file sideways.",
    "The CSV summary is a status region: how many people will be invited and which rows were skipped is said once, when a file is read or a column changes.",
    "With nobody to invite the send button is disabled but stays focusable. While `submitting` it shows a spinner and ignores presses. `error` shows in an alert above it."
  ],
  motion: "The active tab's underline slides to it, and the selects' lists fade in. With `prefers-reduced-motion: reduce` they change at once.",
  responsive: "The form fills its container, up to 42rem. On a narrow screen the column selects and the role and groups fields stack. A long email or file name is cut short with an ellipsis, and a wide CSV preview scrolls sideways inside its box.",
  aiNotes: [
    "The form keeps its own state: the typed text, the file and the columns. Don't store them; read what `onSubmit` sends.",
    "`onSubmit` gets `{ emails: [{ email, name? }], role, groups }`. Emails are unique, ignoring case, and every one is valid; `groups` holds the chosen groups' `value`s.",
    "The groups field shows only with `onGroupQuery`. Search on it and pass `groupResults`, already filtered, as for `multi-select`.",
    "After a successful send, give the form a new `id` to start it empty. Keep the same `id` on an error, so nothing typed is lost.",
    "The CSV's first row must name the columns. The form guesses the email column from \"email\" or \"e-mail\" and the name column from \"name\" or \"nome\"; people can change both.",
    "Skipped rows are numbered as a spreadsheet numbers them, with the header as row 1.",
    "`parseCsv`, `splitEmails`, `isEmail`, `guessColumns` and `csvInvites` are exported, so a server can check a list the same way.",
    "Pass `labels` and `locale` for another language. `summary`, `skipped` and `skippedRow` are functions, and the numbers in them are formatted for `locale`."
  ],
  related: ["multi-select", "file-drop", "tabs", "select", "textarea", "table", "members-list"]
} satisfies Doc
