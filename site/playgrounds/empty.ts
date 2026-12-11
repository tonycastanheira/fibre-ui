import { Button } from "#ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  type EmptySize,
  EmptyTitle,
  type EmptyVariant
} from "#ui/empty"
import { options, playground } from "../playground.ts"

const variants = ["default", "outline"] as const satisfies ReadonlyArray<EmptyVariant>
const sizes = ["default", "sm"] as const satisfies ReadonlyArray<EmptySize>

const folder = "M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2.5h9A1.5 1.5 0 0 1 21 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5Z"

export default playground({
  name: "empty",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "outline" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "media", label: "Icon", initial: true },
    { kind: "toggle", name: "actions", label: "Actions", initial: true },
    { kind: "text", name: "title", label: "Title", initial: "No projects yet" }
  ],
  render: (h, values) =>
    Empty(h, {
      variant: variants.find((each) => each === values.text("variant")) ?? "outline",
      size: sizes.find((each) => each === values.text("size")) ?? "default",
      class: "max-w-lg bg-background"
    }).children(
      EmptyHeader(h).children(
        values.on("media")
          ? EmptyMedia(h, { variant: "icon" }).children(
            h.svg.attrs({ viewBox: "0 0 24 24" }).children(
              h.path.attrs({ d: folder, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linejoin": "round" })
            )
          )
          : "",
        EmptyTitle(h).children(values.text("title")),
        EmptyDescription(h).children("Projects keep your pages and settings together.")
      ),
      values.on("actions")
        ? EmptyContent(h).children(
          Button(h, { size: values.text("size") === "sm" ? "sm" : "default" }).children("New project"),
          Button(h, { variant: "outline", size: values.text("size") === "sm" ? "sm" : "default" }).children("Browse templates")
        )
        : ""
    ),
  code: (values) => {
    const given = options({ variant: values.text("variant"), size: values.text("size") }, { variant: "default", size: "default" })
    const button = values.text("size") === "sm" ? `size: "sm", ` : ""
    const media = values.on("media") ? `\n    EmptyMedia(h, { variant: "icon" }).children(folderIcon(h)),` : ""
    const actions = values.on("actions")
      ? `,
  EmptyContent(h).children(
    Button(h, { ${button}onPress: Msg.Created() }).children("New project"),
    Button(h, { variant: "outline", ${button}onPress: Msg.Browsed() }).children("Browse templates")
  )`
      : ""
    return `Empty(h${given === "" ? "" : `, ${given}`}).children(
  EmptyHeader(h).children(${media}
    EmptyTitle(h).children(${JSON.stringify(values.text("title"))}),
    EmptyDescription(h).children("Projects keep your pages and settings together.")
  )${actions}
)`
  }
})
