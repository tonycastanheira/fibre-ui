import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateRangePicker, type DateRangePickerLabels } from "#ui/date-range-picker"

export const meta = {
  title: "In Portuguese",
  about: "Every word comes from `labels`, the default presets' names included, and `locale: \"pt-BR\"` writes the range on the button, the month names and the fields' order. The fields' placeholder writes the year `aaaa`."
}

const labels: Partial<DateRangePickerLabels> = {
  trigger: ({ label, range }) => `${label}: ${range}`,
  empty: "Qualquer data",
  presets: "Períodos rápidos",
  last7Days: "Últimos 7 dias",
  last30Days: "Últimos 30 dias",
  thisMonth: "Este mês",
  lastMonth: "Mês passado",
  thisYear: "Este ano",
  start: "Data inicial",
  end: "Data final",
  apply: "Aplicar",
  cancel: "Cancelar",
  previousMonth: "Mês anterior",
  nextMonth: "Próximo mês",
  year: "aaaa"
}

const Message = UiSchema.TaggedEnum({ Changed: { start: Schema.Date, end: Schema.Date } })

const Demo = Html.component({
  name: "ExampleDateRangePickerPortuguese",
  model: Schema.Struct({ range: Schema.NullOr(Schema.Struct({ start: Schema.Date, end: Schema.Date })) }),
  message: Message
}).make({
  init: () => ({ range: null }),
  update: { Changed: (_, { end, start }) => ({ range: { start, end } }) },
  view: (h, model) =>
    DateRangePicker(h, {
      id: "example-date-range-portuguese",
      label: "Concluído entre",
      ...(model.range === null ? {} : { value: model.range }),
      onChange: ({ end, start }) => Message.Changed({ start, end }),
      locale: "pt-BR",
      labels
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-range-picker-portuguese" })
