import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationLinks } from "effect/ui/kit"
import { NavigationLinksItem, NavigationLinksLink, NavigationLinksList, NavigationLinksRoot, type NavigationLinksVariant } from "#ui/navigation-links"
import { options, playground } from "../playground.ts"

const variants = ["default", "segmented"] as const satisfies ReadonlyArray<NavigationLinksVariant>
const orientations = ["horizontal", "vertical"] as const

const pages = ["Overview", "Projects", "Members", "Billing"] as const

const Message = UiSchema.TaggedEnum({ Went: { page: Schema.String } })

const Preview = Html.component({
  name: "PlaygroundNavigationLinksPreview",
  props: Schema.Struct({ variant: Schema.Literals(variants), orientation: Schema.Literals(orientations), disabled: Schema.Boolean }),
  model: Schema.Struct({ page: Schema.String }),
  message: Message
}).make({
  init: () => ({ page: "Overview" }),
  update: { Went: (_, { page }) => ({ page }) },
  view: (h, model) =>
    NavigationLinks(h, {
      key: "playground-navigation-links",
      props: { orientation: h.props.orientation },
      view: (links) =>
        NavigationLinksRoot(h, links, { label: "Account", variant: h.props.variant, orientation: h.props.orientation }).children(
          NavigationLinksList(h, links).children(
            ...pages.map((page) =>
              NavigationLinksItem(h, links, { key: page }).children(
                NavigationLinksLink(h, links, {
                  href: "#playground-navigation-links",
                  active: page === model.page,
                  disabled: h.props.disabled && page === "Billing"
                })
                  .on("click", Message.Went({ page }), { preventDefault: "always" })
                  .children(page)
              )
            )
          )
        )
    })
})

export default playground({
  name: "navigation-links",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "default" },
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "disabled", label: "Billing disabled", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-navigation-links-preview",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "default",
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const vertical = values.text("orientation") === "vertical"
    const root = options({ label: "Account", variant: values.text("variant"), orientation: values.text("orientation") }, { variant: "default", orientation: "horizontal" })
    const link = values.on("disabled")
      ? `{ href: page.href, active: page.href === model.path, disabled: page.label === "Billing" }`
      : `{ href: page.href, active: page.href === model.path }`
    return `NavigationLinks(h, {${vertical ? `\n  props: { orientation: "vertical" },` : ""}
  view: (links) =>
    NavigationLinksRoot(h, links, ${root}).children(
      NavigationLinksList(h, links).children(
        ...pages.map((page) =>
          NavigationLinksItem(h, links, { key: page.href }).children(
            NavigationLinksLink(h, links, ${link}).children(page.label)
          )
        )
      )
    )
})`
  }
})
