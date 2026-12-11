import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../ui/card.ts"
import type { LabelFixture } from "./fixture.ts"

// The card has no text of its own: every word in it is the caller's.
export default {
  component: "card",
  english: {},
  view: (h) =>
    Card(h).children(
      CardHeader(h).children(
        CardTitle(h).children("Plano"),
        CardDescription(h).children("Para equipas pequenas."),
        CardAction(h).children(h.span.children("Novo"))
      ),
      CardContent(h).children("Dez pessoas."),
      CardFooter(h).children(h.button.children("Escolher"))
    )
} satisfies LabelFixture
