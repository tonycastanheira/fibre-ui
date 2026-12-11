import { Popover } from "effect/ui/kit"
import {
  PopoverArrow,
  PopoverDescription,
  PopoverFooter,
  PopoverPopup,
  PopoverPositioner,
  PopoverTitle,
  PopoverViewport
} from "../../ui/popover.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The popover has no words of its own: its title, text and buttons are the
// caller's. Drawn open.
export default {
  component: "popover",
  english: {},
  view: (h) =>
    Popover(h, {
      props: { open: true, sideOffset: 12 },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop, Settled: () => undefined },
      view: (popover) =>
        h.div.children(
          popover.trigger({ element: h.button }).children("Alpha"),
          popover.portal(h.div)?.children(
            PopoverPositioner(h, popover).children(
              PopoverPopup(h, popover).children(
                PopoverArrow(h, popover),
                PopoverViewport(h, popover).children(
                  h.div.key("a").children(
                    PopoverTitle(h, popover).children("Lorem"),
                    PopoverDescription(h, popover).children("Ipsum"),
                    PopoverFooter(h).children(popover.close(h.button).children("Beta"))
                  )
                )
              )
            )
          )
        )
    })
} satisfies LabelFixture
