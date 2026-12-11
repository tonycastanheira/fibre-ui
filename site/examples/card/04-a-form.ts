import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "#ui/card"
import { inputVariants } from "#ui/input"

export const meta = { title: "A form", about: "A settings section as a card: the fields in `CardContent`, and the save button in a `CardFooter` with `border: true`." }

export default <Msg>(h: Html.H<Msg>) =>
  Card(h, { class: "w-full max-w-md" }).children(
    CardHeader(h).children(
      CardTitle(h, { headingLevel: 4 }).children("Ward details"),
      CardDescription(h).children("Shown on the rota and in shift reminders.")
    ),
    CardContent(h, { class: "grid gap-3" }).children(
      h.label.class("grid gap-1.5 font-medium").children("Name", h.input.class(inputVariants()).attrs({ name: "ward-name", value: "Ward 3 North" })),
      h.label.class("grid gap-1.5 font-medium").children("Beds", h.input.class(inputVariants()).attrs({ name: "ward-beds", type: "number", value: "28" }))
    ),
    CardFooter(h, { border: true, class: "justify-end" }).children(Button(h, { size: "sm" }).children("Save"))
  )
