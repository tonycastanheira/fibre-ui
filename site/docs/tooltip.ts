import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing the name of an icon-only button, such as Bold in a text toolbar, for sighted mouse and keyboard users.",
    "Showing a keyboard shortcut next to a button's name.",
    "A short note that adds to a control's label, such as why it's disabled, made its description with `describesTrigger`."
  ],
  whenNotToUse: [
    { text: "Anything people need to read to do the task. Touch users never see a tooltip: put it in the page or in a hint." },
    { text: "Content people interact with, such as links or buttons.", instead: "popover" },
    { text: "A preview of what a link leads to, such as a profile card.", instead: "preview-card" },
    { text: "A message that a change has happened.", instead: "toast" }
  ],
  usage: `
import { Tooltip } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { TooltipArrow, TooltipPopup, TooltipPositioner, TooltipShortcut } from "#ui/tooltip"

// In the model: \`boldTip: Schema.Boolean\`.
// In the messages: \`OpenedBoldTip: {}\`, \`ClosedBoldTip: {}\`.
Tooltip(h, {
  key: "bold-tip",
  props: { open: model.boldTip, sideOffset: 8 },
  onEmit: {
    RequestedOpen: () => Msg.OpenedBoldTip(),
    RequestedClose: () => Msg.ClosedBoldTip()
  },
  view: (tooltip) =>
    h.div.children(
      tooltip.trigger(
        h.button
          .class(buttonVariants({ variant: "outline", size: "icon" }))
          .attrs({ type: "button", "aria-label": "Bold" })
      ).children("B"),
      TooltipPositioner(h, tooltip).children(
        TooltipPopup(h, tooltip).children(
          TooltipArrow(h, tooltip),
          "Bold",
          TooltipShortcut(h).children("⌘B")
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Focusing the trigger with the keyboard opens the tooltip at once, with no delay. Moving focus away closes it." },
    { keys: ["Escape"], action: "Closes the open tooltip, wherever focus is. An enclosing dialog stays open until the next `Escape`." },
    { keys: ["Enter"], action: "Activates the trigger and closes the tooltip. On a button trigger, `Space` does the same." }
  ],
  accessibility: [
    "A tooltip is a visual label. By default a screen reader doesn't hear it, so the trigger needs its own name, such as an `aria-label` with the same words as the tooltip.",
    "With `describesTrigger: true`, the popup gets `role=\"tooltip\"` and becomes the trigger's `aria-describedby`, so a screen reader reads it after the name. Use this only for text that adds to the name, not text that repeats it.",
    "The positioner has `role=\"presentation\"` and the arrow is `aria-hidden`.",
    "The default tooltip is primary ink on a primary background, both from the theme, which keeps 4.5:1 for text; the `rich` one is the theme's popover colours with a border.",
    "The trigger must be a `button` or a link with an `href`, so it can take focus. A tooltip on something that can't be focused is out of reach of the keyboard.",
    "Pointer users can move onto the tooltip without it closing, so a long tooltip can be read with a screen magnifier.",
    "Touch users without a screen reader never see a tooltip. Keep anything they need out of it."
  ],
  motion: "The tooltip fades in and grows from 97% to full size over the theme's fast duration (150ms by default), from the point on the trigger it's attached to. It closes at once. When keyboard focus or a tooltip group opens it, it appears at once too. With `prefers-reduced-motion: reduce`, every change is instant.",
  responsive: "When the tooltip doesn't fit on its side, it flips to the other side and shifts along the edge, keeping 5px from the screen's edge. Both variants wrap at 16rem, or at the screen's width when that is less, so a long label never runs off a narrow screen or a zoomed page; still keep the default one to a few words. A tooltip opens on hover and keyboard focus, never on touch.",
  aiNotes: [
    "`props.open` is required and controlled: set it from `RequestedOpen` and `RequestedClose`, or the tooltip never shows.",
    "Give the trigger an accessible name of its own. The tooltip is not its name.",
    "Wrap the trigger's builder in `tooltip.trigger(...)`. To use a kit `Button`, pass it as `element`.",
    "Put `TooltipPopup` inside `TooltipPositioner`, and `TooltipArrow` inside the popup. With an arrow, set `sideOffset` to leave room for it, such as `8`.",
    "When several tooltips share a model, close one only if it is still the open one, as the usage does with the tool's name.",
    "Use `variant: \"rich\"` for a few lines of text. Never put buttons or links in a tooltip."
  ],
  related: ["popover", "preview-card", "button", "toolbar", "kbd"]
} satisfies Doc
