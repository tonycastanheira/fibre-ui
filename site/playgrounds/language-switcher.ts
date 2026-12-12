import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { LanguageSwitcher } from "#ui/language-switcher"
import { options, playground } from "../playground.ts"

const variants = ["select", "menu"] as const

const Message = UiSchema.TaggedEnum({ Changed: { tag: Schema.String } })

// The preview keeps the language picked, as an app would.
const Demo = Html.component({
  name: "PlaygroundLanguageSwitcher",
  props: Schema.Struct({ variant: Schema.Literals(variants), tags: Schema.Array(Schema.String), hideLabel: Schema.Boolean }),
  model: Schema.Struct({ language: Schema.String }),
  message: Message
}).make({
  init: () => ({ language: "en" }),
  update: { Changed: (_, { tag }) => ({ language: tag }) },
  view: (h, model) =>
    h.div.class("grid gap-2").children(
      LanguageSwitcher(h, {
        key: "playground-language",
        value: model.language,
        languages: h.props.tags.map((tag) => ({ tag })),
        onChange: (tag) => Message.Changed({ tag }),
        variant: h.props.variant,
        hideLabel: h.props.hideLabel
      }),
      h.p.class("m-0 text-[13px] text-muted-foreground").children(`onChange: "${model.language}"`)
    )
})

const tagsOf = (text: string) => text.split(",").map((tag) => tag.trim()).filter((tag) => tag !== "")

export default playground({
  name: "language-switcher",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "select" },
    { kind: "text", name: "tags", label: "Languages", initial: "en, pt-BR, es, fr" },
    { kind: "toggle", name: "hideLabel", label: "Hide label", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-language-switcher",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "select",
        tags: tagsOf(values.text("tags")),
        hideLabel: values.on("hideLabel")
      }
    }),
  code: (values) => {
    const rest = options({ variant: values.text("variant"), hideLabel: values.on("hideLabel") }, { variant: "select" })
    const languages = tagsOf(values.text("tags")).map((tag) => `{ tag: ${JSON.stringify(tag)} }`).join(", ")
    return `LanguageSwitcher(h, {
  key: "language",
  value: model.language,
  languages: [${languages}],
  onChange: (tag) => Msg.ChangedLanguage({ tag })${rest === "" ? "" : `,\n  ${rest.slice(2, -2)}`}
})`
  }
})
