import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardMedia, CardTitle } from "#ui/card"

export const meta = { title: "With media", about: "`CardMedia` first, with `class: \"pt-0\"` on the card, puts a picture flush with the top edge." }

export default <Msg>(h: Html.H<Msg>) =>
  Card(h, { class: "w-full max-w-xs pt-0" }).children(
    CardMedia(h).children(
      h.img.attrs({
        src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'%3E%3Crect width='16' height='9' fill='%23e8e2d6'/%3E%3Ccircle cx='12' cy='3' r='1.5' fill='%23c9bfae'/%3E%3Cpath d='M0 9l5-5 4 4 2-2 5 3z' fill='%23b5a993'/%3E%3C/svg%3E",
        alt: "",
        class: "aspect-video"
      })
    ),
    CardHeader(h).children(
      CardTitle(h, { headingLevel: 4 }).children("Handover basics"),
      CardDescription(h).children("A 12-minute course on safe shift handovers.")
    ),
    CardContent(h).children(h.p.class("m-0 text-muted-foreground").children("4 lessons · Certificate on completion")),
    CardFooter(h).children(Button(h, { size: "sm" }).children("Start course"))
  )
