import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Hiding detail most people don't need, behind one button, such as advanced settings or the rest of a long list.",
    "A \"Show more\" that reveals extra items in place, without leaving the page.",
    "A single section that people open and close, where an accordion of one would be too much."
  ],
  whenNotToUse: [
    { text: "Several sections in a row, each opening on its own, such as an FAQ.", instead: "accordion" },
    { text: "Switching between views where only one shows at a time.", instead: "tabs" },
    { text: "Content that floats over the page and closes when people press outside it.", instead: "popover" },
    { text: "Content people need to finish a task. Don't hide required fields." }
  ],
  usage: `
import { Collapsible } from "effect/ui/kit"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"

// In the model: \`open: Schema.Boolean\`.
// In the messages: \`Toggled: { open: Schema.Boolean }\`.
Collapsible(h, {
  props: { open: model.open },
  onEmit: {
    Toggled: ({ open }) => Msg.Toggled({ open }),
    Settled: () => undefined
  },
  view: (collapsible) =>
    CollapsibleRoot(h, collapsible).children(
      CollapsibleTrigger(h, collapsible).children("Advanced settings"),
      CollapsiblePanel(h, collapsible)?.children(
        h.div.class("grid gap-3 p-3").children(/* the settings */)
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the trigger, then into the panel's content while it is open." },
    { keys: ["Enter"], action: "Opens or closes the panel when the trigger has focus. `Space` does the same. The trigger is a native button, so these come from the browser." }
  ],
  accessibility: [
    "The trigger is a `<button>` with `aria-expanded` and `aria-controls` pointing at the panel, so a screen reader says \"Advanced settings, button, collapsed\" and then \"expanded\" once it opens.",
    "A closed panel is removed from the page, so its content isn't in the Tab order and isn't read. With `hiddenUntilFound` it stays as `hidden=\"until-found\"` instead, and the browser's find in page can open it.",
    "The `row` trigger's chevron is drawn in CSS: it points to the end of the row when closed (right, or left in a right-to-left page) and down when open, so the state shows in its shape. A screen reader reads the state from `aria-expanded`.",
    "The `icon` trigger holds only an icon. Chain an `aria-label`, such as \"Show details\", and keep it the same whether open or closed: `aria-expanded` says which.",
    "If the trigger's text changes with the state, such as \"Show 3 more files\" and \"Show fewer files\", that's fine, but keep the button in the same place so focus doesn't jump.",
    "A disabled collapsible's trigger is dimmed to 50% and shows a not-allowed cursor.",
    "The `link` trigger's text is small, so its pressable area reaches 4px past it on each side and is at least 24px tall."
  ],
  motion: "The panel's height grows from nothing to its content's height over 200ms when it opens, and shrinks back when it closes. The `row` trigger's chevron turns over 200ms, and the trigger's background changes over the theme's fast duration on hover. A panel open on the first render doesn't animate. With `prefers-reduced-motion: reduce`, every one of these is switched off, so the panel opens at once.",
  responsive: "The root and the `row` trigger fill their container's width, so the trigger is a wide target on any screen. The `icon` trigger is a 32px square. The `link` trigger is only a little bigger than its text, so on touch screens prefer `row`. The panel's content wraps with its container.",
  aiNotes: [
    "It has no words of its own, so no `labels`: the trigger's and the panel's words are yours.",
    "`open` lives in your model. Update it from `Toggled`; the panel never opens on its own.",
    "Handle every event in `onEmit`. Return `undefined` from `Settled` unless you need to know when the animation ended.",
    "`CollapsiblePanel` returns `undefined` once closed, so chain `?.children(...)`.",
    "Put padding on the panel's children, not on `CollapsiblePanel`, or it can't shrink all the way to nothing.",
    "For an `icon` trigger, chain an `aria-label`.",
    "Use one `Collapsible` per section. For a list of sections, use `accordion`."
  ],
  related: ["accordion", "tabs", "popover"]
} satisfies Doc
