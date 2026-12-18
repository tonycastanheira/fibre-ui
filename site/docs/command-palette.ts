import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "An app with many commands, so people who know what they want can type it instead of finding it in menus.",
    "A shortcut such as ⌘K that opens one place to search the app's actions and pages.",
    "Showing each command's own shortcut next to it, so people learn them.",
    "Searching a site's pages from a search index: pass the results as commands with `filter: \"none\"`, and say where each one is with `description`."
  ],
  whenNotToUse: [
    { text: "Picking one value for a form field from a long list.", instead: "combobox" },
    { text: "Suggestions while typing free text, such as a search box.", instead: "autocomplete" },
    { text: "A handful of actions on one thing, opened from a button.", instead: "menu" },
    { text: "Listing the app's shortcuts for people to read.", instead: "shortcut-list" }
  ],
  usage: `
import { CommandPalette } from "#ui/command-palette"

// In the model: \`paletteOpen: Schema.Boolean\`, \`paletteQuery: Schema.String\`.
// In the messages: \`PaletteOpened: { open: Schema.Boolean }\`,
// \`PaletteQueried: { query: Schema.String }\`, \`CommandRan: { value: Schema.String }\`.
// Close the palette in \`CommandRan\`'s update as well as running the command.
CommandPalette(h, {
  key: "palette",
  open: model.paletteOpen,
  query: model.paletteQuery,
  commands: [
    { value: "new", label: "New file", group: "File", keys: ["⌘", "N"] },
    { value: "theme", label: "Toggle dark mode", group: "View" }
  ],
  onOpenChange: (open) => Msg.PaletteOpened({ open }),
  onQuery: (query) => Msg.PaletteQueried({ query }),
  onRun: (value) => Msg.CommandRan({ value })
})`,
  keyboard: [
    { keys: ["ArrowDown"], action: "Highlights the next command. From the last, it goes round to the first." },
    { keys: ["ArrowUp"], action: "Highlights the previous command. From the first, it goes round to the last." },
    { keys: ["Enter"], action: "Runs the highlighted command, unless it is disabled. The first match is highlighted as soon as the list shows, so typing then Enter runs it." },
    { keys: ["Space"], action: "Types a space in the search field. It never runs a command." },
    { keys: ["Escape"], action: "Closes the palette and puts focus back where it was. The search text is cleared once it has closed." },
    { keys: ["Tab"], action: "Stays inside the palette: the page behind can't be reached until it closes." }
  ],
  accessibility: [
    "It is a modal dialog named by `title`, \"Command palette\" by default. The page behind is `inert`, so a screen reader and the keyboard can't reach it while the palette is open.",
    "When it opens, focus goes to the search field, and stays there. The highlighted command is named to a screen reader with `aria-activedescendant`, so it is read out as the arrows move.",
    "The search field is named by `title` too, as its placeholder is not a label.",
    "Groups are announced by their name. Each command's keys are shown but hidden from screen readers, so make sure the label says what the command does on its own.",
    "As the list changes, a polite live region says how many commands match, such as \"2 results\"; with none, the empty message says `emptyLabel`, \"No commands found.\" by default, which is a live region too. Change the count's words with `resultsLabel`.",
    "The highlighted command is marked by its background. Disabled commands are drawn at half opacity and have `aria-disabled`: the arrow keys still highlight them, so a screen reader hears that they exist and are unavailable, but Enter and a press don't run them.",
    "When it closes, focus goes back to what had it before, such as the button that opened it.",
    "The palette doesn't open itself. Give people a visible way to open it, such as a button, as well as the shortcut."
  ],
  motion: "The palette fades and grows from 95% to full size over 150ms as it opens, and back as it closes; with `prefers-reduced-motion: reduce` it appears and goes at once. The backdrop fades over 200ms, from `dialog`'s classes; when the app imports `fibre-ui/tailwind.css`, reduced motion cuts that fade too, so it appears and goes at once.",
  responsive: "The palette is at most 36rem wide and sits 12vh from the top, with 16px around it on a narrow screen. The list scrolls inside it, which is at most 28rem or 80% of the screen's height. Rows are at least 32px tall. Opened by touch, the dialog focuses itself rather than the field, so the on-screen keyboard doesn't cover the list until the person taps the field.",
  aiNotes: [
    "Translate its text with its own options: `title`, `placeholder`, `emptyLabel` and `resultsLabel`, which takes the count so a translation can choose its plural.",
    "`key`, `open`, `query`, `commands`, `onOpenChange`, `onQuery` and `onRun` are all required. It keeps no state: store `open` and `query` and update them from the messages.",
    "Picking a command doesn't close the palette: set `open` to false in the update for `onRun`'s message.",
    "Each command's `label` must be unique; picking is matched by label, then `onRun` sends its `value`.",
    "By default the search text filters the labels. For results the app finds itself, such as from a search index or a server, set `filter: \"none\"` and pass only the matches: they are shown as given, in order.",
    "`description` is a second line under the label, read out with it. Keep the label short and put where the command goes, or an excerpt, there.",
    "It doesn't listen for ⌘K. Open it from a document `keydown` subscription or the kit's `HtmlKeyboard`.",
    "`keys` are shown only, not bound. Bind the shortcuts yourself.",
    "Don't put a command's only explanation in its keys or its group: the label is what's read out."
  ],
  related: ["combobox", "autocomplete", "dialog", "kbd", "shortcut-list", "menu"]
} satisfies Doc
