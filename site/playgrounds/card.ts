import { Badge } from "#ui/badge"
import { Button } from "#ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  type CardSize,
  CardTitle,
  type CardVariant
} from "#ui/card"
import { options, playground } from "../playground.ts"

const variants = ["default", "outline", "muted"] as const satisfies ReadonlyArray<CardVariant>
const sizes = ["default", "sm"] as const satisfies ReadonlyArray<CardSize>

export default playground({
  name: "card",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "default" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "action", label: "Header action", initial: true },
    { kind: "toggle", name: "border", label: "Footer border", initial: false },
    { kind: "text", name: "title", label: "Title", initial: "Ward rota" }
  ],
  render: (h, values) =>
    Card(h, {
      variant: variants.find((each) => each === values.text("variant")) ?? "default",
      size: sizes.find((each) => each === values.text("size")) ?? "default",
      class: "w-full max-w-sm"
    }).children(
      CardHeader(h).children(
        CardTitle(h, { headingLevel: 3 }).children(values.text("title")),
        CardDescription(h).children("Next week's shifts, published on Friday."),
        values.on("action") ? CardAction(h).children(Badge(h, { variant: "brand" }).children("Draft")) : ""
      ),
      CardContent(h).children(h.p.class("m-0 text-muted-foreground").children("14 of 16 shifts are covered.")),
      CardFooter(h, { border: values.on("border") }).children(
        Button(h, { size: "sm" }).children("Publish"),
        Button(h, { size: "sm", variant: "ghost" }).children("Preview")
      )
    ),
  code: (values) => {
    const given = options({ variant: values.text("variant"), size: values.text("size") }, { variant: "default", size: "default" })
    const footer = options({ border: values.on("border") })
    return `Card(h${given === "" ? "" : `, ${given}`}).children(
  CardHeader(h).children(
    CardTitle(h).children(${JSON.stringify(values.text("title"))}),
    CardDescription(h).children("Next week's shifts, published on Friday.")${
      values.on("action") ? `,\n    CardAction(h).children(Badge(h, { variant: "brand" }).children("Draft"))` : ""
    }
  ),
  CardContent(h).children(h.p.children("14 of 16 shifts are covered.")),
  CardFooter(h${footer === "" ? "" : `, ${footer}`}).children(
    Button(h, { size: "sm", onPress: Msg.Published() }).children("Publish"),
    Button(h, { size: "sm", variant: "ghost", onPress: Msg.Previewed() }).children("Preview")
  )
)`
  }
})
