import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Two to four related actions on the same thing that belong together, such as Archive, Report and Snooze on a message.",
    "A split button: a main action joined to a small button that opens more ways to do it.",
    "A button beside a piece of fixed text, such as Previous, \"Page 2 of 8\" and Next.",
    "An input joined to a button, such as a search box with its Search button."
  ],
  whenNotToUse: [
    { text: "Picking one value from a few, where the picked one stays shown.", instead: "segmented-control" },
    { text: "Buttons that stay pressed or not, such as Bold and Italic.", instead: "toggle-group" },
    { text: "A long row of tools that needs arrow-key movement between them.", instead: "toolbar" },
    { text: "Actions that are not related, such as Save next to Delete. Space them apart instead." }
  ],
  usage: `
import { Button } from "#ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "#ui/button-group"

h.div.children(
  ButtonGroup(h, { label: "Message actions" }).children(
    Button(h, { variant: "outline" }).on("click", Msg.Archived()).children("Archive"),
    Button(h, { variant: "outline" }).on("click", Msg.Reported()).children("Report")
  ),
  ButtonGroup(h, { label: "Pages" }).children(
    Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Previous page").children(icons.chevronLeft),
    ButtonGroupText(h).children("Page 2 of 8"),
    Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Next page").children(icons.chevronRight)
  ),
  ButtonGroup(h, { label: "Publish" }).children(
    Button(h).children("Publish"),
    ButtonGroupSeparator(h, { class: "bg-primary-foreground/25" }),
    Button(h, { size: "icon" }).attr("aria-label", "More ways to publish").children(icons.chevronDown)
  )
)`,
  keyboard: [],
  accessibility: [
    "The group is a `div` with `role=\"group\"`, named by `label`, so a screen reader says \"Message actions, group\" as focus enters it. Without `label` the group has no name.",
    "It takes no keys of its own. Each button inside is its own Tab stop and responds to `Enter` and `Space` as a button does.",
    "The focused button is raised above its neighbours, so its whole focus ring shows rather than being cut by the shared borders.",
    "`ButtonGroupSeparator` is a `separator` with `aria-orientation`, so it's announced as a separator between the two buttons.",
    "`ButtonGroupText` is plain text. A screen reader reads it in order, between the buttons, but it isn't a Tab stop: don't put anything there that people must act on.",
    "Icon-only buttons in the group still need their own `aria-label`."
  ],
  motion: "The group itself doesn't move. Buttons inside keep their own hover and focus transitions.",
  responsive: "The group is only as wide as its buttons and never wraps, so on a narrow screen a long group overflows its container. Keep it to a few short buttons, or use `orientation: \"vertical\"` to stack them. Touch targets are the size of the buttons inside; prefer the default button size on touch screens.",
  aiNotes: [
    "Always pass `label`: it's the group's accessible name.",
    "Put buttons directly in the group. A wrapper with a button as its direct child, such as a menu trigger's wrapper, also joins in, but anything nested deeper keeps its own corners and border.",
    "Use outline buttons, which have borders to share. Between two filled buttons add a `ButtonGroupSeparator`.",
    "In a vertical group, pass `orientation: \"vertical\"` to `ButtonGroup` and `orientation: \"horizontal\"` to each `ButtonGroupSeparator`.",
    "Don't use it to show a picked value. It has no selected state: use `segmented-control` or `toggle-group` for that."
  ],
  related: ["button", "toggle-group", "segmented-control", "toolbar", "menu"],
  options: {
    ButtonGroup: {
      orientation: "`\"horizontal\"` (the default) puts the buttons in a row, `\"vertical\"` stacks them in a column. Also sets `data-orientation`.",
      label: "The group's accessible name, set as `aria-label`. Not shown."
    },
    ButtonGroupSeparator: {
      orientation: "The direction of the line, set as `aria-orientation`. `\"vertical\"` (the default) for a horizontal group, `\"horizontal\"` for a vertical one."
    }
  }
} satisfies Doc
