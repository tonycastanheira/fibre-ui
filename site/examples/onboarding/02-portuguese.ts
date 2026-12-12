import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { LanguageSwitcher, type LanguageSwitcherLabels } from "#ui/language-switcher"
import { Onboarding, type OnboardingLabels } from "#ui/onboarding"
import { Textarea } from "#ui/textarea"

export const meta = {
  title: "In Portuguese",
  about: "Every word of the block comes from `labels`, and `locale` writes the step numbers. The steps' own titles and fields are yours, so they are in Portuguese too. Portuguese runs longer: the buttons wrap before they are cut."
}

const labels: OnboardingLabels = {
  steps: "Etapas da configuração",
  progress: ({ current, count }) => `Etapa ${current} de ${count}`,
  optional: "Opcional",
  back: "Voltar",
  continue: "Continuar",
  skip: "Pular",
  finish: "Concluir",
  stepper: { completed: "Concluída:", failed: "Com erro:" }
}

const languageLabels: LanguageSwitcherLabels = {
  label: "Idioma",
  current: ({ language }) => `Idioma: ${language}`,
  dismiss: "Fechar a lista"
}

const Message = UiSchema.TaggedEnum({
  Named: { value: Schema.String },
  Spoke: { tag: Schema.String },
  Invited: { value: Schema.String },
  Went: { index: Schema.Number },
  Finished: {}
})

const Demo = Html.component({
  name: "ExampleOnboardingPortuguese",
  model: Schema.Struct({ current: Schema.Number, name: Schema.String, language: Schema.String, invites: Schema.String, done: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ current: 0, name: "", language: "pt-BR", invites: "", done: false }),
  update: {
    Named: ($, { value }) => ({ ...$.model, name: value }),
    Spoke: ($, { tag }) => ({ ...$.model, language: tag }),
    Invited: ($, { value }) => ({ ...$.model, invites: value }),
    Went: ($, { index }) => ({ ...$.model, current: index }),
    Finished: ($) => ({ ...$.model, done: true })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-xl gap-3").attr("lang", "pt-BR").children(
      Onboarding(h, {
        id: "onboarding-portuguese",
        current: model.current,
        onGo: (index) => Message.Went({ index }),
        onSkip: () => Message.Finished(),
        onFinish: () => Message.Finished(),
        labels,
        locale: "pt-BR",
        class: "rounded-lg border bg-card p-5",
        steps: [
          {
            id: "nome",
            title: "Dê um nome ao seu espaço de trabalho",
            description: "Use o nome da sua organização. As pessoas o veem quando você as convida.",
            canContinue: model.name.trim() !== "",
            content: Field(h, {
              props: { filled: model.name !== "" },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Nome do espaço de trabalho"),
                  Input(h, { element: field.control(h.input), props: { value: model.name }, onUpdate: ({ value }) => Message.Named({ value }) })
                    .attrs({ name: "espaco", autocomplete: "organization" })
                )
            })
          },
          {
            id: "idioma",
            title: "Escolha um idioma",
            description: "Os cursos, os e-mails e o tutor usam este idioma.",
            canContinue: true,
            content: LanguageSwitcher(h, {
              key: "onboarding-portuguese-language",
              value: model.language,
              languages: [{ tag: "pt-BR" }, { tag: "en" }, { tag: "es" }],
              onChange: (tag) => Message.Spoke({ tag }),
              hideLabel: true,
              labels: languageLabels
            })
          },
          {
            id: "convites",
            title: "Convide pessoas",
            description: "Você também pode fazer isso depois, nas configurações.",
            optional: true,
            canContinue: model.invites.trim() !== "",
            content: Field(h, {
              props: { described: true, filled: model.invites !== "" },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Endereços de e-mail"),
                  field.control(Textarea(h)).attr("name", "convites").value(model.invites).on("input", ({ value }) =>
                    Message.Invited({ value })
                  ),
                  FieldDescription(h, field).children("Um endereço por linha.")
                )
            })
          }
        ]
      }),
      h.p.class("m-0 text-[13px] text-muted-foreground").attr("role", "status").children(
        model.done ? "Tudo pronto. O espaço de trabalho foi criado." : ""
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "onboarding-portuguese" })
