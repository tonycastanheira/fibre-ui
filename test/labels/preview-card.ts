import { PreviewCard } from "effect/ui/kit"
import {
  PreviewCardArrow,
  PreviewCardLink,
  PreviewCardMeta,
  PreviewCardPopup,
  PreviewCardPositioner,
  PreviewCardViewport
} from "../../ui/preview-card.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The card has no words of its own: the link and the card's content are the
// caller's. Drawn open.
export default {
  component: "preview-card",
  english: {},
  view: (h) =>
    PreviewCard(h, {
      props: { open: true, triggerId: "a", sideOffset: 10 },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop, Settled: () => undefined },
      view: (previewCard) =>
        h.div.children(
          PreviewCardLink(h, previewCard, { href: "#a", id: "a" }).children("Alpha"),
          previewCard.portal(h.div)?.children(
            PreviewCardPositioner(h, previewCard).children(
              PreviewCardPopup(h, previewCard).children(
                PreviewCardArrow(h, previewCard),
                PreviewCardViewport(h, previewCard).children(
                  h.div.key("a").children(h.strong.children("Lorem"), PreviewCardMeta(h).children("Ipsum"))
                )
              )
            )
          )
        )
    })
} satisfies LabelFixture
