import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { LanguageSwitcher } from "#ui/language-switcher"

export const meta = {
  title: "In a header",
  about: "`variant: \"menu\"` is a small button for the app's header. Each language is named in itself. The app keeps the language: here the greeting follows it, and the region below carries its `lang`."
}

const greetings: Readonly<Record<string, string>> = { "en": "Welcome back", "pt-BR": "Bem-vindo de volta", "es": "Bienvenido de nuevo" }

const Message = UiSchema.TaggedEnum({ Changed: { tag: Schema.String } })

const Demo = Html.component({
  name: "ExampleLanguageSwitcherHeader",
  model: Schema.Struct({ language: Schema.String }),
  message: Message
}).make({
  init: () => ({ language: "en" }),
  update: { Changed: (_, { tag }) => ({ language: tag }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md overflow-hidden rounded-md border bg-card").attr("lang", model.language).children(
      h.div.class("flex items-center justify-between gap-3 border-b px-3 py-2").children(
        h.span.class("text-[13px] font-medium text-foreground").children("Ward training"),
        LanguageSwitcher(h, {
          key: "example-language-header",
          value: model.language,
          languages: [{ tag: "en" }, { tag: "pt-BR" }, { tag: "es" }],
          onChange: (tag) => Message.Changed({ tag }),
          variant: "menu"
        })
      ),
      h.p.class("m-0 px-3 py-6 text-sm text-foreground").children(greetings[model.language] ?? "")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "language-switcher-header" })
