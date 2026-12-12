import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { LanguageSwitcher, type LanguageSwitcherLabels } from "#ui/language-switcher"

export const meta = {
  title: "In a form, in Portuguese",
  about: "The default `select`, as in onboarding's language step, with the switcher's own words in Portuguese. The languages' names don't change: each is still named in itself. `name` sends the tag with the form."
}

const labels: LanguageSwitcherLabels = {
  label: "Idioma",
  current: ({ language }) => `Idioma: ${language}`,
  dismiss: "Fechar a lista"
}

const Message = UiSchema.TaggedEnum({ Changed: { tag: Schema.String } })

const Demo = Html.component({
  name: "ExampleLanguageSwitcherForm",
  model: Schema.Struct({ language: Schema.String }),
  message: Message
}).make({
  init: () => ({ language: "pt-BR" }),
  update: { Changed: (_, { tag }) => ({ language: tag }) },
  view: (h, model) =>
    h.form.class("grid w-full max-w-md gap-3 rounded-md border bg-card p-4").attr("lang", "pt-BR").children(
      h.p.class("m-0 text-sm font-medium text-foreground").children("Escolha um idioma"),
      LanguageSwitcher(h, {
        key: "example-language-form",
        value: model.language,
        languages: [{ tag: "pt-BR" }, { tag: "pt-PT" }, { tag: "en" }, { tag: "es" }],
        onChange: (tag) => Message.Changed({ tag }),
        name: "language",
        labels
      }),
      h.p.class("m-0 text-[13px] text-muted-foreground").children(`Idioma escolhido: ${model.language}`)
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "language-switcher-form" })
