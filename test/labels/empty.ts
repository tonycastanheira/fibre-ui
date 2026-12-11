import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "empty",
  english: {},
  view: (h) =>
    Empty(h, { variant: "outline" }).children(
      EmptyHeader(h).children(
        EmptyMedia(h, { variant: "icon" }).children("◇"),
        EmptyTitle(h).children("Nenhum projeto"),
        EmptyDescription(h).children("Crie um para começar.")
      ),
      EmptyContent(h).children(h.button.children("Criar"))
    )
} satisfies LabelFixture
