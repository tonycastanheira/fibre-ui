import type { Html } from "effect/ui/html"
import { Check } from "lucide"
import { Card, CardContent, CardHeader, CardTitle } from "#ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import { Icon } from "#ui/icon"

export const meta = { title: "Small, in a card", about: "`size: \"sm\"` tightens the spacing and the text for a panel or a dashboard card." }

export default <Msg>(h: Html.H<Msg>) =>
  Card(h, { class: "w-full max-w-sm" }).children(
    CardHeader(h).children(CardTitle(h, { headingLevel: 4 }).children("Leave requests")),
    CardContent(h).children(
      Empty(h, { size: "sm", variant: "outline" }).children(
        EmptyHeader(h).children(
          EmptyMedia(h, { variant: "icon" }).children(
            Icon(h, { icon: Check })
          ),
          EmptyTitle(h).children("All caught up"),
          EmptyDescription(h).children("New requests show up here.")
        )
      )
    )
  )
