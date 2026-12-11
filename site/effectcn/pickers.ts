// effectcn's pickers and special inputs, one live demo each: select,
// combobox, autocomplete, the number, code, date and time fields, the
// calendars, the file drop zone and the virtual keyboard inset. Each demo is a
// small component of its own, so its state stays out of the gallery's Model,
// and each says what it holds in words under the control.
import { ByteSize, DateTime, Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Autocomplete,
  Calendar,
  Combobox,
  DateField,
  DatePicker,
  Field,
  FileDrop,
  formatTimeOfDay,
  NumberField,
  OTPField,
  RangeCalendar,
  Select,
  TimeField,
  TimeOfDay,
  VirtualKeyboard
} from "effect/ui/kit"
import {
  AutocompleteClear,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePositioner,
  AutocompleteSearchIcon
} from "#ui/autocomplete"
import { CalendarGrid, CalendarHeader, CalendarRoot } from "#ui/calendar"
import {
  ComboboxClear,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxTrigger
} from "#ui/combobox"
import { DateFieldInput } from "#ui/date-field"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "#ui/date-picker"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FileDropHint, FileDropIcon, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"
import { NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "#ui/otp-field"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "#ui/range-calendar"
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue
} from "#ui/select"
import { TimeFieldInput } from "#ui/time-field"
import { KeyboardInset } from "#ui/virtual-keyboard"
import type { Entry } from "../catalogue.ts"

const locale = "en-GB"

const longDate = (date: DateTime.DateTime) =>
  DateTime.formatUtc(date, { locale, day: "numeric", month: "long", year: "numeric" })

const today = () => DateTime.startOf(DateTime.nowUnsafe(), "day")

/** The line under a control that says, in words, what it holds. */
const said = <Msg>(h: Html.H<Msg>, text: string) => h.p.class("m-0 text-[13px] text-muted-foreground").children(text)

const wards = [
  { value: "cardiology", label: "Cardiology" },
  { value: "maternity", label: "Maternity" },
  { value: "oncology", label: "Oncology" },
  { value: "paediatrics", label: "Paediatrics" },
  { value: "respiratory", label: "Respiratory" }
]

const labelOf = (value: string | null) => wards.find((ward) => ward.value === value)?.label

// Select ------------------------------------------------------------------

const PickerMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Picked: { value: Schema.NullOr(Schema.String) },
  Typed: { text: Schema.String }
})

const firstOf = (value: string | ReadonlyArray<string> | null) =>
  typeof value === "string" ? value : value?.[0] ?? null

const SelectDemo = Html.component({
  name: "EcSelectDemo",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: PickerMessage
}).make({
  init: () => ({ open: false, value: null }),
  update: {
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false }),
    Picked: ($, { value }) => $.evolve({ value }),
    Typed: ($) => $.model
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      Select(h, {
        props: { open: model.open, value: model.value, items: wards, placeholder: "Choose a ward" },
        onEmit: {
          RequestedOpen: () => PickerMessage.Opened(),
          RequestedClose: () => PickerMessage.Closed(),
          Picked: ({ value }) => PickerMessage.Picked({ value: firstOf(value) }),
          Settled: () => undefined
        },
        view: (select) =>
          h.div.children(
            SelectLabel(h, select).children("Ward"),
            SelectTrigger(h, select).children(SelectValue(h, select), SelectIcon(h, select)),
            SelectPositioner(h, select).children(
              SelectPopup(h, select).children(
                ...wards.map(({ label, value }) =>
                  SelectItem(h, select, { value }).children(
                    SelectItemText(h, select).children(label),
                    SelectItemIndicator(h, select, { value })
                  )
                )
              )
            )
          )
      }),
      said(h, model.value === null ? "No ward chosen yet." : `Ward: ${labelOf(model.value) ?? model.value}.`)
    )
})

// Combobox ----------------------------------------------------------------

const ComboboxDemo = Html.component({
  name: "EcComboboxDemo",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String), text: Schema.String }),
  message: PickerMessage
}).make({
  init: () => ({ open: false, value: null, text: "" }),
  update: {
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false }),
    Picked: ($, { value }) => $.evolve({ value }),
    Typed: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      Combobox(h, {
        props: { open: model.open, value: model.value, inputValue: model.text, items: wards },
        onEmit: {
          RequestedOpen: () => PickerMessage.Opened(),
          RequestedClose: () => PickerMessage.Closed(),
          Picked: ({ value }) => PickerMessage.Picked({ value: firstOf(value) }),
          RequestedInputValue: ({ inputValue }) => PickerMessage.Typed({ text: inputValue }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (combobox) =>
          h.div.children(
            ComboboxLabel(h, combobox).children("Ward"),
            ComboboxInputGroup(h, combobox).children(
              ComboboxInput(h, combobox).attr("placeholder", "Type to filter"),
              ComboboxClear(h, combobox)?.attr("aria-label", "Clear the ward"),
              ComboboxTrigger(h, combobox).attr("aria-label", "Show all wards")
            ),
            ComboboxPositioner(h, combobox).children(
              ComboboxPopup(h, combobox).children(
                ComboboxEmpty(h, combobox).children("No ward matches."),
                ComboboxList(h, combobox).children(
                  ...combobox.items.map(({ label, value }) =>
                    ComboboxItem(h, combobox, { value }).children(
                      label,
                      ComboboxItemIndicator(h, combobox, { value })
                    )
                  )
                )
              )
            )
          )
      }),
      said(h, model.value === null ? "No ward chosen yet." : `Ward: ${labelOf(model.value) ?? model.value}.`)
    )
})

// Autocomplete ------------------------------------------------------------

const medicines = ["Amoxicillin", "Aspirin", "Atorvastatin", "Ibuprofen", "Insulin", "Metformin", "Omeprazole", "Paracetamol"]
  .map((name) => ({ value: name.toLowerCase(), label: name }))

const AutocompleteDemo = Html.component({
  name: "EcAutocompleteDemo",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: PickerMessage
}).make({
  init: () => ({ open: false, query: "" }),
  update: {
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false }),
    Picked: ($) => $.model,
    Typed: ($, { text }) => $.evolve({ query: text })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      Autocomplete(h, {
        props: { open: model.open, value: model.query, items: medicines },
        onEmit: {
          RequestedOpen: () => PickerMessage.Opened(),
          RequestedClose: () => PickerMessage.Closed(),
          Updated: ({ value }) => PickerMessage.Typed({ text: value }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (autocomplete) =>
          h.div.children(
            AutocompleteLabel(h, autocomplete).children("Medicine"),
            AutocompleteInputGroup(h, autocomplete).children(
              AutocompleteSearchIcon(h),
              AutocompleteInput(h, autocomplete).attr("placeholder", "Start typing a name"),
              AutocompleteClear(h, autocomplete)?.attr("aria-label", "Clear the search")
            ),
            AutocompletePositioner(h, autocomplete).children(
              AutocompletePopup(h, autocomplete).children(
                AutocompleteEmpty(h, autocomplete).children("No medicine matches."),
                AutocompleteList(h, autocomplete).children(
                  ...autocomplete.items.map(({ label, value }) =>
                    AutocompleteItem(h, autocomplete, { value }).children(label)
                  )
                )
              )
            )
          )
      }),
      said(h, model.query === "" ? "Nothing typed yet." : `Searching for “${model.query}”.`)
    )
})

// Number field ------------------------------------------------------------

const NumberMessage = UiSchema.TaggedEnum({ Updated: { value: Schema.NullOr(Schema.Number) } })

const NumberFieldDemo = Html.component({
  name: "EcNumberFieldDemo",
  model: Schema.Struct({ value: Schema.NullOr(Schema.Number) }),
  message: NumberMessage
}).make({
  init: () => ({ value: 6 }),
  update: { Updated: ($, { value }) => $.evolve({ value }) },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      Field(h, {
        view: (field) =>
          NumberField(h, {
            props: { value: model.value, min: 0, max: 40, locale },
            onEmit: {
              Updated: ({ value }) => NumberMessage.Updated({ value }),
              Committed: () => undefined
            },
            view: (numberField) =>
              NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
                FieldLabel(h, field).children("Nurses on the night shift"),
                NumberFieldGroup(h, numberField).children(
                  NumberFieldDecrement(h, numberField),
                  NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                  NumberFieldIncrement(h, numberField)
                )
              )
          })
      }),
      said(
        h,
        model.value === null ? "No number entered." : `${model.value} ${model.value === 1 ? "nurse" : "nurses"}, from 0 to 40.`
      )
    )
})

// OTP field ---------------------------------------------------------------

const otpLength = 6

const OtpMessage = UiSchema.TaggedEnum({
  Updated: { value: Schema.Redacted(Schema.String) },
  Completed: {}
})

const OtpFieldDemo = Html.component({
  name: "EcOtpFieldDemo",
  model: Schema.Struct({ code: Schema.Redacted(Schema.String), complete: Schema.Boolean }),
  message: OtpMessage
}).make({
  init: () => ({ code: Redacted.make(""), complete: false }),
  update: {
    Updated: ($, { value }) => ({ code: value, complete: Redacted.value(value).length === otpLength }),
    Completed: ($) => $.evolve({ complete: true })
  },
  view: (h, model) => {
    const typed = Redacted.value(model.code).length
    return h.div.class("grid justify-items-start gap-3").children(
      h.label.class("text-[13px] font-medium").attr("for", "ec-otp-field-code").children("Verification code"),
      OTPField(h, {
        props: { value: model.code, length: otpLength, id: "ec-otp-field-code", autoComplete: "one-time-code" },
        onEmit: {
          Updated: ({ value }) => OtpMessage.Updated({ value }),
          Completed: () => OtpMessage.Completed(),
          Rejected: () => undefined
        },
        view: (otpField) =>
          OTPFieldRoot(h, otpField).children(
            OTPFieldGroup(h).children(...[0, 1, 2].map((index) => OTPFieldInput(h, otpField, { index }))),
            OTPFieldSeparator(h),
            OTPFieldGroup(h).children(...[3, 4, 5].map((index) => OTPFieldInput(h, otpField, { index })))
          )
      }),
      said(h, model.complete ? "Code complete." : `${typed} of ${otpLength} digits entered.`)
    )
  }
})

// Date field --------------------------------------------------------------

const DateMessage = UiSchema.TaggedEnum({ Committed: { date: Schema.NullOr(Schema.DateTimeUtc) } })

const DateFieldDemo = Html.component({
  name: "EcDateFieldDemo",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc) }),
  message: DateMessage
}).make({
  init: () => ({ date: null }),
  update: { Committed: ($, { date }) => $.evolve({ date }) },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      Field(h, {
        view: (field) =>
          DateField(h, {
            props: { value: model.date, locale },
            onEmit: { Committed: ({ date }) => DateMessage.Committed({ date }) },
            view: (dateField) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Date of birth"),
                DateFieldInput(h, dateField, { element: field.control(h.input) })
              )
          })
      }),
      said(h, model.date === null ? "No date entered. Type it, then leave the field." : `Born ${longDate(model.date)}.`)
    )
})

// Time field --------------------------------------------------------------

const TimeMessage = UiSchema.TaggedEnum({ Committed: { time: Schema.NullOr(TimeOfDay) } })

const TimeFieldDemo = Html.component({
  name: "EcTimeFieldDemo",
  model: Schema.Struct({ time: Schema.NullOr(TimeOfDay) }),
  message: TimeMessage
}).make({
  init: () => ({ time: TimeOfDay.make("07:30") }),
  update: { Committed: ($, { time }) => $.evolve({ time }) },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      Field(h, {
        view: (field) =>
          TimeField(h, {
            props: { value: model.time, locale },
            onEmit: { Committed: ({ time }) => TimeMessage.Committed({ time }) },
            view: (timeField) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Shift starts"),
                TimeFieldInput(h, timeField, { element: field.control(h.input) })
              )
          })
      }),
      said(h, model.time === null ? "No time entered." : `The shift starts at ${formatTimeOfDay(model.time, { locale })}.`)
    )
})

// Date picker -------------------------------------------------------------

const DayMessage = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Opened: {},
  Closed: {},
  Moved: { month: Schema.DateTimeUtc }
})

const DatePickerDemo = Html.component({
  name: "EcDatePickerDemo",
  model: Schema.Struct({
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.DateTimeUtc,
    today: Schema.DateTimeUtc,
    open: Schema.Boolean
  }),
  message: DayMessage
}).make({
  init: () => ({ date: null, month: DateTime.startOf(today(), "month"), today: today(), open: false }),
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false }),
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      h.label.class("text-[13px] font-medium").attr("for", "ec-date-picker-input").children("Appointment"),
      DatePicker(h, {
        props: { value: model.date, open: model.open, month: model.month, today: model.today, locale },
        onEmit: {
          Picked: ({ date }) => DayMessage.Picked({ date }),
          RequestedOpen: () => DayMessage.Opened(),
          RequestedClose: () => DayMessage.Closed(),
          RequestedMonth: ({ month }) => DayMessage.Moved({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, { element: h.input.attr("id", "ec-date-picker-input") }),
            DatePickerTrigger(h, datePicker).attr("aria-label", "Choose the appointment date"),
            DatePickerPopup(h, datePicker).attr("aria-label", "Appointment").children(DatePickerCalendar(h, datePicker))
          )
      }),
      said(h, model.date === null ? "No appointment chosen yet." : `Appointment on ${longDate(model.date)}.`)
    )
})

// Calendar ----------------------------------------------------------------

const CalendarDemo = Html.component({
  name: "EcCalendarDemo",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc, today: Schema.DateTimeUtc }),
  message: DayMessage
}).make({
  init: () => ({ date: null, month: DateTime.startOf(today(), "month"), today: today() }),
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Opened: ($) => $.model,
    Closed: ($) => $.model,
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      Calendar(h, {
        props: { value: model.date, month: model.month, today: model.today, locale },
        onEmit: {
          Picked: ({ date }) => DayMessage.Picked({ date }),
          RequestedMonth: ({ month }) => DayMessage.Moved({ month })
        },
        view: (calendar) => CalendarRoot(h, calendar).children(CalendarHeader(h, calendar), CalendarGrid(h, calendar))
      }),
      said(h, model.date === null ? "No day chosen yet." : `Chosen: ${longDate(model.date)}.`)
    )
})

// Range calendar ----------------------------------------------------------

const RangeMessage = UiSchema.TaggedEnum({
  Picked: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  Moved: { month: Schema.DateTimeUtc }
})

const Range = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const RangeCalendarDemo = Html.component({
  name: "EcRangeCalendarDemo",
  model: Schema.Struct({ range: Schema.NullOr(Range), month: Schema.DateTimeUtc, today: Schema.DateTimeUtc }),
  message: RangeMessage
}).make({
  init: () => ({ range: null, month: DateTime.startOf(today(), "month"), today: today() }),
  update: {
    Picked: ($, { end, start }) => $.evolve({ range: { start, end } }),
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      RangeCalendar(h, {
        props: { value: model.range, month: model.month, today: model.today, locale },
        onEmit: {
          Picked: ({ end, start }) => RangeMessage.Picked({ start, end }),
          RequestedMonth: ({ month }) => RangeMessage.Moved({ month })
        },
        view: (rangeCalendar) =>
          RangeCalendarRoot(h, rangeCalendar).children(
            RangeCalendarHeader(h, rangeCalendar),
            RangeCalendarGrid(h, rangeCalendar)
          )
      }),
      said(
        h,
        model.range === null
          ? "No leave booked yet. Choose the first day, then the last."
          : `Leave from ${longDate(model.range.start)} to ${longDate(model.range.end)}.`
      )
    )
})

// File drop ---------------------------------------------------------------

const FileMessage = UiSchema.TaggedEnum({
  Picked: { files: Schema.Array(Schema.Struct({ name: Schema.String, size: Schema.Number })) },
  Rejected: { reason: Schema.String }
})

const rejections: Record<string, string> = {
  "too-many-files": "Too many files at once.",
  "invalid-type": "Only images and PDFs are accepted.",
  "file-too-large": "Each file must be 5 MiB or smaller."
}

const FileDropDemo = Html.component({
  name: "EcFileDropDemo",
  model: Schema.Struct({
    files: Schema.Array(Schema.Struct({ name: Schema.String, size: Schema.Number })),
    error: Schema.NullOr(Schema.String)
  }),
  message: FileMessage
}).make({
  init: () => ({ files: [], error: null }),
  update: {
    Picked: ($, { files }) => ({ files: [...$.model.files, ...files], error: null }),
    Rejected: ($, { reason }) => $.evolve({ error: rejections[reason] ?? "Those files can't be added." })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md gap-3").children(
      FileDrop(h, {
        props: { accept: ["image/*", "application/pdf"], multiple: true, maxSize: ByteSize.mebibytes(5) },
        onEmit: {
          Picked: ({ files }) => FileMessage.Picked({ files: files.map(({ name, size }) => ({ name, size })) }),
          Rejected: ({ reason }) => FileMessage.Rejected({ reason })
        },
        view: (fileDrop) =>
          FileDropZone(h, fileDrop).children(
            FileDropIcon(h).children(
              h.svg.attrs({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "aria-hidden": "true" })
                .children(h.path.attr("d", "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"))
            ),
            FileDropTitle(h).children("Drop files here, or ", FileDropTrigger(h, fileDrop).children("choose files")),
            FileDropHint(h).children("Images or PDFs, up to 5 MiB each.")
          )
      }),
      model.error === null ? "" : h.p.class("m-0 text-[13px] text-destructive").attr("role", "alert").children(model.error),
      model.files.length === 0
        ? said(h, "No files added yet.")
        : h.ul.class("m-0 grid list-none gap-1 p-0 text-[13px]").attr("aria-label", "Added files").children(
          ...model.files.map(({ name, size }, index) =>
            h.li.key(`${index}-${name}`).class("flex justify-between gap-3 rounded-md border bg-card px-3 py-1.5").children(
              h.span.class("truncate").children(name),
              h.span.class("shrink-0 text-muted-foreground tabular-nums").children(`${Math.max(1, Math.round(size / 1024))} KiB`)
            )
          )
        )
    )
})

// Virtual keyboard --------------------------------------------------------

const KeyboardMessage = UiSchema.TaggedEnum({ Changed: { band: Schema.NullOr(VirtualKeyboard.Band) } })

const VirtualKeyboardDemo = Html.component({
  name: "EcVirtualKeyboardDemo",
  model: Schema.Struct({ band: Schema.NullOr(VirtualKeyboard.Band) }),
  message: KeyboardMessage
}).make({
  init: () => ({ band: null }),
  update: { Changed: ($, { band }) => $.evolve({ band }) },
  view: (h, model) =>
    KeyboardInset(h, { onBand: (band) => KeyboardMessage.Changed({ band }), class: "grid w-full max-w-sm gap-3" }).children(
      h.label.class("grid gap-1.5 text-[13px] font-medium").children(
        "Handover note",
        h.input.class(
          "h-8.5 rounded-md border border-input bg-background px-3 text-[13px] font-normal shadow-sm outline-none " +
            "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
        ).attrs({ type: "text", placeholder: "Tap here on a phone" })
      ),
      said(
        h,
        model.band === null
          ? "No software keyboard is up. On a phone, focus the field to see the inset change."
          : `A keyboard covers ${Math.round(model.band.inset)} pixels at the bottom of the screen.`
      )
    )
})

// Entries -----------------------------------------------------------------

export const pickerEntries = <Msg>(h: Html.H<Msg>): ReadonlyArray<Entry<Msg>> => [
  {
    name: "select",
    title: "Select",
    about: "A button that opens a list of options; the arrow keys move through them, typing jumps to a match, and Escape closes it.",
    group: "editing",
    source: "effectcn",
    children: [SelectDemo(h, { key: "ec-select-demo" })]
  },
  {
    name: "combobox",
    title: "Combobox",
    about: "A text input that filters a list as you type; the arrow keys move through the matches and screen readers hear the one highlighted.",
    group: "editing",
    source: "effectcn",
    children: [ComboboxDemo(h, { key: "ec-combobox-demo" })]
  },
  {
    name: "autocomplete",
    title: "Autocomplete",
    about: "A text input that suggests what to type; the arrow keys move through the suggestions and Enter puts one in the input.",
    group: "editing",
    source: "effectcn",
    children: [AutocompleteDemo(h, { key: "ec-autocomplete-demo" })]
  },
  {
    name: "number-field",
    title: "Number field",
    about: "A number input with minus and plus buttons; the arrow keys step it, and it stays within its range.",
    group: "editing",
    source: "effectcn",
    children: [NumberFieldDemo(h, { key: "ec-number-field-demo" })]
  },
  {
    name: "otp-field",
    title: "OTP field",
    about: "A one-time code split into slots; typing moves to the next slot, a paste fills them all, and each slot says its place.",
    group: "editing",
    source: "effectcn",
    children: [OtpFieldDemo(h, { key: "ec-otp-field-demo" })]
  },
  {
    name: "date-field",
    title: "Date field",
    about: "A text input for a date in the locale's order, such as dd/mm/yyyy, which it reads when you leave the field.",
    group: "editing",
    source: "effectcn",
    children: [DateFieldDemo(h, { key: "ec-date-field-demo" })]
  },
  {
    name: "time-field",
    title: "Time field",
    about: "A text input for a time of day in the locale's clock, which it reads when you leave the field.",
    group: "editing",
    source: "effectcn",
    children: [TimeFieldDemo(h, { key: "ec-time-field-demo" })]
  },
  {
    name: "date-picker",
    title: "Date picker",
    about: "A date field with a button that opens a calendar; focus moves into the calendar, and Escape brings it back.",
    group: "editing",
    source: "effectcn",
    children: [DatePickerDemo(h, { key: "ec-date-picker-demo" })]
  },
  {
    name: "calendar",
    title: "Calendar",
    about: "A month of days as a grid; the arrow keys move by day and week, Page Up and Page Down by month.",
    group: "editing",
    source: "effectcn",
    children: [CalendarDemo(h, { key: "ec-calendar-demo" })]
  },
  {
    name: "range-calendar",
    title: "Range calendar",
    about: "A calendar that picks a first and a last day; it moves by keyboard like a calendar and shows the range as you go.",
    group: "editing",
    source: "effectcn",
    children: [RangeCalendarDemo(h, { key: "ec-range-calendar-demo" })]
  },
  {
    name: "file-drop",
    title: "File drop",
    about: "A zone to drop files on, with a button that opens the file picker, so it works without a mouse too.",
    group: "editing",
    source: "effectcn",
    children: [FileDropDemo(h, { key: "ec-file-drop-demo" })]
  },
  {
    name: "virtual-keyboard",
    title: "Virtual keyboard",
    about: "Keeps a bar or a panel clear of a phone's on-screen keyboard; it changes only the layout, so nothing is announced.",
    group: "editing",
    source: "effectcn",
    children: [VirtualKeyboardDemo(h, { key: "ec-virtual-keyboard-demo" })]
  }
]
