import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type FlashcardData, FlashcardDeck, type FlashcardLabels } from "#ui/flashcard"

export const meta = {
  title: "In Portuguese",
  about: "`labels` replaces every word the deck shows or says, including the card button's name and what a screen reader hears when a side comes into view. `locale` writes the position's numbers for the language."
}

const labels: Partial<FlashcardLabels> = {
  previous: "Anterior",
  next: "Próximo",
  position: ({ count, current }) => `${current} de ${count}`,
  front: "Termo",
  back: "Significado",
  flip: ({ flipped, text }) =>
    flipped ? `Significado (pressione para ver o termo): ${text}` : `Termo (pressione para ver o significado): ${text}`,
  shown: ({ side, text }) => `${side}: ${text}`,
  empty: "Este baralho ainda não tem cartões"
}

const cards: ReadonlyArray<FlashcardData> = [
  { id: "passagem", front: "Passagem de plantão", back: "Entregar o cuidado de um paciente ao próximo turno, com tudo o que ele precisa saber." },
  { id: "triagem", front: "Triagem", back: "Ordenar os pacientes pela urgência do atendimento." },
  { id: "escalonamento", front: "Escalonamento", back: "Pedir ajuda a um colega mais experiente quando o paciente piora." }
]

const Message = UiSchema.TaggedEnum({ Flipped: {}, Went: { index: Schema.Number } })

const Demo = Html.component({
  name: "ExampleFlashcardPortuguese",
  model: Schema.Struct({ current: Schema.Number, flipped: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ current: 0, flipped: false }),
  update: {
    Flipped: ($) => ({ ...$.model, flipped: !$.model.flipped }),
    Went: (_, { index }) => ({ current: index, flipped: false })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-sm").attr("lang", "pt-BR").children(
      FlashcardDeck(h, {
        id: "example-flashcard-portuguese",
        label: "Termos da enfermaria",
        cards,
        current: model.current,
        flipped: model.flipped,
        onFlip: () => Message.Flipped(),
        onGo: (index) => Message.Went({ index }),
        labels,
        locale: "pt-BR"
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "flashcard-portuguese" })
