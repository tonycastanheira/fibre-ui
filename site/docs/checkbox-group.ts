import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Picking any number of options from a short list, such as which topics to get email about.",
    "A list with a parent checkbox that ticks or unticks every member at once.",
    "A form field whose value is a list of strings, submitted under one `name`."
  ],
  whenNotToUse: [
    { text: "Picking exactly one option.", instead: "radio-group" },
    { text: "One setting that is on or off and takes effect at once.", instead: "switch" },
    { text: "A long list, or one people search through.", instead: "combobox" },
    { text: "A few large options with a description each.", instead: "choice-cards" }
  ],
  usage: `
import { Checkbox, CheckboxGroup } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxRoot } from "#ui/checkbox"
import { CheckboxGroupItem, CheckboxGroupLegend, CheckboxGroupMembers, CheckboxGroupRoot } from "#ui/checkbox-group"

// In the model: \`topics: Schema.Array(Schema.String)\`.
// In the messages: \`UpdatedTopics: { value: Schema.Array(Schema.String) }\`.
const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" }
]

h.div.children(
  CheckboxGroupLegend(h).attr("id", "topics-legend").children("Email me about"),
  CheckboxGroup(h, {
    props: { value: model.topics, allValues: topics.map((topic) => topic.value), name: "topics" },
    onEmit: { Updated: ({ value }) => Msg.UpdatedTopics({ value }) },
    view: (group) =>
      CheckboxGroupRoot(h, group).attr("aria-labelledby", "topics-legend").children(
        CheckboxGroupItem(h).children(
          Checkbox(h, {
            key: "topics-all",
            props: { parent: true },
            view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox))
          }),
          "All activity"
        ),
        CheckboxGroupMembers(h).children(
          topics.map((topic) =>
            CheckboxGroupItem(h).children(
              Checkbox(h, {
                key: \`topics-\${topic.value}\`,
                props: { value: topic.value },
                view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox))
              }),
              topic.label
            )
          )
        )
      )
  })
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the next checkbox. Every checkbox in the group is its own Tab stop." },
    { keys: ["Shift+Tab"], action: "Moves focus to the previous checkbox." },
    { keys: ["Space"], action: "Ticks or unticks the focused checkbox. On the parent, it ticks all, unticks all, or brings back the last mix. `Enter` does nothing, as on a native checkbox." }
  ],
  accessibility: [
    "The root is a `group`. Name it with `aria-labelledby` pointing at the legend's `id`, so a screen reader says \"Email me about, group\" as focus enters it. The group has no name otherwise.",
    "Each checkbox is a `button` with `role=\"checkbox\"` and `aria-checked`, named by the label around it, so a screen reader says \"Mentions, checkbox, checked\".",
    "The parent says \"mixed\" while only some members are ticked, and points at the members with `aria-controls`.",
    "Clicking a member's text ticks it, because `CheckboxGroupItem` is a `label` around the checkbox.",
    "Ticked and mixed boxes show a tick or a dash as well as the brand fill, so the state doesn't rest on colour alone. A disabled member dims and its label turns muted.",
    "`CheckboxGroupChip` puts the text inside the checkbox itself. Ticked, it shows a tick before the text and a brand border as well as the soft brand fill, so the state doesn't rest on colour alone."
  ],
  motion: "A checkbox's colours fade over 150ms when it's ticked or unticked, and a chip's fill and border do the same. The tick appears at once. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "The default layout is a column. `orientation: \"horizontal\"` puts the members in a row that wraps onto more lines on a narrow screen. Each checkbox is 16px square with a 24px press area, and its label is part of the target, so tapping the text works on touch screens. Members under a parent are indented by 24px. Chips are 30px tall pills.",
  aiNotes: [
    "It has no words of its own, so no `labels`: the legend and every row's text are yours, in whatever language the page is.",
    "`props.value` is required and controlled: keep the ticked values in the model and replace them with the list `Updated` reports.",
    "A parent checkbox needs `allValues` on the group. Without it, the parent follows its own `checked` instead of the members.",
    "Members are `Checkbox` with `props: { value }`; the parent is a `Checkbox` with `props: { parent: true }`. Give each a unique `key`.",
    "Name the group: put an `id` on `CheckboxGroupLegend` and `aria-labelledby` on `CheckboxGroupRoot`.",
    "Draw members inside the group's `view`, or they won't join it.",
    "The parent submits nothing to a form; each ticked member submits its `value` under its own `name` or the group's."
  ],
  related: ["checkbox", "radio-group", "fieldset", "choice-cards", "switch"]
} satisfies Doc
