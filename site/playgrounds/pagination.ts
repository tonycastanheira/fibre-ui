import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  type PaginationSize,
  type PaginationVariant,
  paginationRange
} from "#ui/pagination"
import { options, playground } from "../playground.ts"

const variants = ["ghost", "outline"] as const satisfies ReadonlyArray<PaginationVariant>
const sizes = ["default", "sm"] as const satisfies ReadonlyArray<PaginationSize>
const total = 20

const Message = UiSchema.TaggedEnum({ Went: { page: Schema.Number } })

const Preview = Html.component({
  name: "PlaygroundPaginationPreview",
  props: Schema.Struct({ variant: Schema.Literals(variants), size: Schema.Literals(sizes), iconOnly: Schema.Boolean, siblings: Schema.Number }),
  model: Schema.Struct({ page: Schema.Number }),
  message: Message
}).make({
  init: () => ({ page: 7 }),
  update: { Went: (_, { page }) => ({ page: Math.min(total, Math.max(1, page)) }) },
  view: (h, model) => {
    const look = { variant: h.props.variant, size: h.props.size }
    return Pagination(h, { label: "Playground pages" }).children(
      PaginationContent(h).children(
        PaginationItem(h).children(
          PaginationPrevious(h, { ...look, iconOnly: h.props.iconOnly })
            .attr("disabled", model.page === 1 ? "" : undefined)
            .on("click", Message.Went({ page: model.page - 1 }))
            .children(h.props.iconOnly ? null : "Previous")
        ),
        ...paginationRange(model.page, total, h.props.siblings).map((entry) =>
          PaginationItem(h).children(
            typeof entry === "number"
              ? PaginationButton(h, { ...look, active: entry === model.page })
                .attr("aria-label", `Page ${entry}`)
                .on("click", Message.Went({ page: entry }))
                .children(String(entry))
              : PaginationEllipsis(h)
          )
        ),
        PaginationItem(h).children(
          PaginationNext(h, { ...look, iconOnly: h.props.iconOnly })
            .attr("disabled", model.page === total ? "" : undefined)
            .on("click", Message.Went({ page: model.page + 1 }))
            .children(h.props.iconOnly ? null : "Next")
        )
      )
    )
  }
})

export default playground({
  name: "pagination",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "ghost" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "siblings", label: "Pages either side", options: ["0", "1", "2"], initial: "1" },
    { kind: "toggle", name: "iconOnly", label: "Icon-only Previous and Next", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-pagination-preview",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "ghost",
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        iconOnly: values.on("iconOnly"),
        siblings: Number(values.text("siblings"))
      }
    }),
  code: (values) => {
    const look = options({ variant: values.text("variant"), size: values.text("size") }, { variant: "ghost", size: "default" })
    const step = options({ variant: values.text("variant"), size: values.text("size"), iconOnly: values.on("iconOnly") }, { variant: "ghost", size: "default" })
    const lookInner = look === "" ? "" : `${look.slice(2, -2)}, `
    const range = values.text("siblings") === "1" ? "paginationRange(model.page, total)" : `paginationRange(model.page, total, ${values.text("siblings")})`
    const label = (text: string) => (values.on("iconOnly") ? "" : `\n        .children(${JSON.stringify(text)})`)
    return `Pagination(h).children(
  PaginationContent(h).children(
    PaginationItem(h).children(
      PaginationPrevious(h${step === "" ? "" : `, ${step}`})
        .attr("disabled", model.page === 1 ? "" : undefined)
        .on("click", Msg.Went({ page: model.page - 1 }))${label("Previous")}
    ),
    ...${range}.map((entry) =>
      PaginationItem(h).children(
        typeof entry === "number"
          ? PaginationButton(h, { ${lookInner}active: entry === model.page })
            .attr("aria-label", \`Page \${entry}\`)
            .on("click", Msg.Went({ page: entry }))
            .children(String(entry))
          : PaginationEllipsis(h)
      )
    ),
    PaginationItem(h).children(
      PaginationNext(h${step === "" ? "" : `, ${step}`})
        .attr("disabled", model.page === total ? "" : undefined)
        .on("click", Msg.Went({ page: model.page + 1 }))${label("Next")}
    )
  )
)`
  }
})
