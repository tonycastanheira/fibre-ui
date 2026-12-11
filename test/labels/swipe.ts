import { swipeActionVariants, swipeTrackVariants, swipeUnderlayVariants, swipeVariants } from "../../ui/swipe.ts"
import type { LabelFixture } from "./fixture.ts"

// Class helpers only: the underlay's words and the element are the caller's.
export default {
  component: "swipe",
  english: {},
  view: (h) =>
    h.div.class(swipeTrackVariants()).children(
      h.div.class(swipeUnderlayVariants()).attr("aria-hidden", "true").children(
        h.span.class(swipeActionVariants({ tone: "success" })).children("Arquivar"),
        h.span.class(swipeActionVariants({ tone: "destructive" })).children("Apagar")
      ),
      h.div.class(swipeVariants({ variant: "row" })).children("Aula 1")
    )
} satisfies LabelFixture
