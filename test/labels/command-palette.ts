import { CommandPalette } from "../../ui/command-palette.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// It takes each piece of its text as its own option. These are its English defaults.
const english = {
  title: "Command palette",
  placeholder: "Type a command or search",
  emptyLabel: "No commands found.",
  resultsLabel: (count: number) => (count === 1 ? "1 result" : `${count} results`)
}

export default {
  component: "command-palette",
  english,
  // Open, once with commands and once with none matching, so both the count and `emptyLabel` show.
  view: (h, labels: typeof english) =>
    h.div.children(
      CommandPalette(h, {
        key: "some",
        open: true,
        query: "",
        commands: [{ value: "new", label: "Novo", group: "Ficheiro" }, { value: "open", label: "Abrir" }],
        onOpenChange: () => noop,
        onQuery: () => noop,
        onRun: () => noop,
        ...labels
      }),
      CommandPalette(h, {
        key: "none",
        open: true,
        query: "zzz",
        commands: [{ value: "new", label: "Novo" }],
        onOpenChange: () => noop,
        onQuery: () => noop,
        onRun: () => noop,
        ...labels
      })
    )
} satisfies LabelFixture
