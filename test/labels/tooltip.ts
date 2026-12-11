import { Tooltip } from "effect/ui/kit"
import { TooltipArrow, TooltipPopup, TooltipPositioner, TooltipShortcut } from "../../ui/tooltip.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Drawn open. Its words are the caller's.
export default {
  component: "tooltip",
  english: {},
  view: (h) =>
    Tooltip(h, {
      key: "fixture",
      props: { open: true },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop },
      view: (tooltip) =>
        h.div.children(
          tooltip.trigger(h.button.attrs({ type: "button", "aria-label": "Negrito" })).children("N"),
          TooltipPositioner(h, tooltip).children(
            TooltipPopup(h, tooltip).children(TooltipArrow(h, tooltip), "Negrito", TooltipShortcut(h).children("⌘N"))
          )
        )
    })
} satisfies LabelFixture
