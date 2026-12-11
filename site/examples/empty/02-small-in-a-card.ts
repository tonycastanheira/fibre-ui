import type { Html } from "effect/ui/html"
import { Card, CardContent, CardHeader, CardTitle } from "#ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"

export const meta = { title: "Small, in a card", about: "`size: \"sm\"` tightens the spacing and the text for a panel or a dashboard card." }

export default <Msg>(h: Html.H<Msg>) =>
  Card(h, { class: "w-full max-w-sm" }).children(
    CardHeader(h).children(CardTitle(h, { headingLevel: 4 }).children("Leave requests")),
    CardContent(h).children(
      Empty(h, { size: "sm", variant: "outline" }).children(
        EmptyHeader(h).children(
          EmptyMedia(h, { variant: "icon" }).children(
            h.svg.attrs({ viewBox: "0 0 24 24" }).children(
              h.path.attrs({ d: "M5 12.5 10 17l9-10", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
            )
          ),
          EmptyTitle(h).children("All caught up"),
          EmptyDescription(h).children("New requests show up here.")
        )
      )
    )
  )
