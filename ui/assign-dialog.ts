import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DatePicker, Dialog } from "effect/ui/kit"
import { CircleAlert } from "lucide"
import { Alert, AlertDescription } from "#ui/alert"
import { Button, buttonVariants } from "#ui/button"
import {
  DatePickerCalendar,
  DatePickerControl,
  DatePickerInput,
  type DatePickerLabels,
  datePickerLabels,
  DatePickerPopup,
  DatePickerTrigger
} from "#ui/date-picker"
import {
  DialogBackdrop,
  DialogBody,
  DialogCloseIcon,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport
} from "#ui/dialog"
import { Icon } from "#ui/icon"
import { MultiSelect, type MultiSelectLabels, multiSelectLabels, type MultiSelectOption } from "#ui/multi-select"
import { Switch, SwitchLabel } from "#ui/switch"

/**
 * Every piece of text the assign dialog shows or says to a screen reader:
 * its own, the people field's (`MultiSelectLabels`) and the due date
 * picker's (`DatePickerLabels`). Month and day names come from `locale`.
 */
export type AssignDialogLabels = MultiSelectLabels & DatePickerLabels & {
  /** The dialog's title, given the course's title. */
  readonly title: (options: { readonly course: string }) => string
  /** The sentence under the title. */
  readonly description: string
  /** The people and groups field's label. */
  readonly people: string
  /** The due date field's label. */
  readonly due: string
  /** Beside the due date's label: the field can be left empty. */
  readonly optional: string
  /** The reminders switch's label. */
  readonly reminders: string
  /** The hint under the reminders switch. */
  readonly remindersHint: string
  /**
   * The line above the buttons. `people` is the count written for the
   * locale, `plural` its plural category from `Intl.PluralRules` ("one",
   * "other"…), and `due` the date written for the locale, or `undefined`
   * with no due date.
   */
  readonly summary: (options: {
    readonly people: string
    readonly plural: Intl.LDMLPluralRule
    readonly due: string | undefined
  }) => string
  /** The button that assigns the course. */
  readonly assign: string
  /** The button that closes the dialog without assigning. */
  readonly cancel: string
  /** Names the close button in the corner. */
  readonly close: string
}

/** The English defaults. */
export const assignDialogLabels: AssignDialogLabels = {
  ...multiSelectLabels,
  ...datePickerLabels,
  placeholder: "Search people or groups",
  choose: "Choose the due date",
  title: ({ course }) => `Assign ${course}`,
  description: "Choose who should take the course, and by when.",
  people: "People and groups",
  due: "Due date",
  optional: "Optional",
  reminders: "Send reminder emails",
  remindersHint: "3 days before and on the due date",
  summary: ({ due, people, plural }) => {
    const who = plural === "one" ? `${people} person` : `${people} people`
    return due === undefined ? `${who}, no due date` : `${who}, due ${due}`
  },
  assign: "Assign",
  cancel: "Cancel",
  close: "Close"
}

// The kit counts days as midnight UTC; the app's `Date`s count the day in the
// browser's time zone. These move a day between the two without shifting it.
const dayOf = (date: Date): DateTime.Utc => DateTime.makeUnsafe(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))

const dateOf = (day: DateTime.Utc): Date => {
  const utc = DateTime.toDateUtc(day)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

// Labels are checked by the type: a Schema only needs to know an object came in.
const Labels = Schema.declare((input: unknown): input is DatePickerLabels => typeof input === "object" && input !== null)

const DueMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Moved: { month: Schema.DateTimeUtc },
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) }
})

const DueEvents = UiSchema.TaggedEnum({ Picked: { date: Schema.NullOr(Schema.DateTimeUtc) } })

// The due date field keeps what is the calendar's business: whether it is
// open and the month in view. The app keeps only the date.
const DueField = Html.component({
  name: "AssignDialogDue",
  props: Schema.Struct({
    id: Schema.String,
    value: Schema.NullOr(Schema.DateTimeUtc),
    today: Schema.DateTimeUtc,
    label: Schema.String,
    optional: Schema.String,
    locale: Schema.optionalKey(Schema.String),
    labels: Labels
  }),
  model: Schema.Struct({ open: Schema.Boolean, month: Schema.DateTimeUtc }),
  message: DueMessage,
  events: DueEvents
}).make({
  init: ($) => ({ open: false, month: DateTime.startOf($.props.value ?? $.props.today, "month") }),
  update: {
    Opened: ($) => ({ ...$.model, open: true }),
    Closed: ($) => ({ ...$.model, open: false }),
    Moved: ($, { month }) => ({ ...$.model, month }),
    // The kit already refuses a typed day before `min`; this refuses any other way in.
    Picked: ($, { date }) =>
      date !== null && DateTime.isLessThan(date, $.props.today) ? $.model : $.emit(DueEvents.Picked({ date }))
  },
  view: (h, model) => {
    const { id, label, labels, locale, optional, today, value } = h.props
    const input = `${id}-due`
    return h.div.class("grid justify-items-start gap-1.5").children(
      h.label.class("flex items-baseline gap-2 text-[13px] font-medium").attr("for", input).children(
        h.span.children(label),
        h.span.class("text-xs font-normal text-muted-foreground").children(optional)
      ),
      DatePicker(h, {
        props: {
          value,
          open: model.open,
          month: model.month,
          today,
          min: today,
          ...(locale === undefined ? {} : { locale })
        },
        onEmit: {
          Picked: ({ date }) => DueMessage.Picked({ date }),
          RequestedOpen: () => DueMessage.Opened(),
          RequestedClose: () => DueMessage.Closed(),
          RequestedMonth: ({ month }) => DueMessage.Moved({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, { element: h.input.attr("id", input), labels }),
            DatePickerTrigger(h, datePicker, { labels }),
            DatePickerPopup(h, datePicker).attr("aria-label", label).children(DatePickerCalendar(h, datePicker, { labels }))
          )
      })
    )
  }
})

/**
 * Assigns a course to people and groups in one dialog: who, by when, and
 * whether to send reminders, then Assign. The title is "Assign" and the
 * course's title. Under it are the people and groups field (`MultiSelect`),
 * an optional due date that refuses past days, and a "Send reminder emails"
 * switch with its hint. A line above the buttons sums it up, such as
 * "42 people, due 20 January 2027", with the plural from `Intl.PluralRules`
 * and the date from `Intl.DateTimeFormat`. Assign stays disabled until
 * someone is chosen, shows a spinner while `submitting`, and an `error`
 * shows in an alert above the buttons.
 *
 * It holds no data: the app keeps `open`, the people field's state, `due`
 * and `reminders`, and the count of people in `summary`, and sends the
 * assignment on `onSubmit`. Open it from a button of your own: when the
 * dialog closes, focus goes back to that button.
 */
export const AssignDialog = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the dialog's id, for a kit `DialogTrigger`'s `popupId`, and the start of its fields' ids. */
    readonly id: string
    /** Whether the dialog shows. Keep it in your model: set it on your opener's press, and clear it on `onClose`. */
    readonly open: boolean
    /** The course being assigned. Its title goes in the dialog's title. */
    readonly course: { readonly title: string }
    /**
     * The people and groups field, as `MultiSelect` takes it: what is chosen,
     * the search text and its results, and the messages to send as they
     * change.
     */
    readonly people: {
      /** What is chosen now, in order. */
      readonly selected: ReadonlyArray<MultiSelectOption>
      /** The text in the field. */
      readonly query: string
      /** What the app found for `query`. Give each a `group`, such as "People" or "Groups". */
      readonly results: ReadonlyArray<MultiSelectOption>
      /** The app is still searching. */
      readonly loading?: boolean | undefined
      /** The message to send as the text changes. */
      readonly onQuery: (query: string) => Msg
      /** The message to send with the whole new choice. */
      readonly onChange: (selected: ReadonlyArray<MultiSelectOption>) => Msg
      /** Pasted text with commas or new lines, such as a list of emails, for the app to resolve. */
      readonly onPaste?: ((text: string) => Msg) | undefined
      /** The most that can be chosen. No limit when left out. */
      readonly max?: number | undefined
    }
    /** The due date, a day in the browser's time zone. None when left out. */
    readonly due?: Date | undefined
    /** The message to send when the due date changes, with `undefined` when it is cleared. Days before today are never sent. */
    readonly onDue: (due: Date | undefined) => Msg
    /** Whether reminder emails are sent. Start it at `true`: reminders are on by default. */
    readonly reminders: boolean
    /** The message to send when the reminders switch is pressed. */
    readonly onReminders: (reminders: boolean) => Msg
    /**
     * How many people the choice reaches, counting the members of the chosen
     * groups, which only the app knows. The summary line shows when it is
     * given and someone is chosen.
     */
    readonly summary?: { readonly people: number } | undefined
    /** The assignment is being sent: Assign shows a spinner and ignores presses. */
    readonly submitting?: boolean | undefined
    /** Why the last attempt failed, shown in an alert above the buttons and announced. */
    readonly error?: string | undefined
    /** The message Assign sends. Only sent once someone is chosen. */
    readonly onSubmit: () => Msg
    /** The message to send when the dialog asks to close: Cancel, the close button, Escape or a press outside. */
    readonly onClose: () => Msg
    /** Today, for refusing past days. The browser's clock when left out; pass one in tests. */
    readonly now?: Date | undefined
    /** A BCP 47 tag, such as `"pt-BR"`, for the calendar, the summary's number and date, and its plural. The browser's when left out. */
    readonly locale?: string | undefined
    /** Words, for another language. See `AssignDialogLabels`. */
    readonly labels?: Partial<AssignDialogLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels: AssignDialogLabels = { ...assignDialogLabels, ...options.labels }
  const { id, locale, people } = options
  const chosen = people.selected.length > 0
  const today = dayOf(options.now ?? new Date())
  const summary = options.summary === undefined || !chosen
    ? undefined
    : labels.summary({
      people: new Intl.NumberFormat(locale).format(options.summary.people),
      plural: new Intl.PluralRules(locale).select(options.summary.people),
      due: options.due === undefined ? undefined : new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(options.due)
    })
  const hint = `${id}-reminders-hint`
  return Dialog(h, {
    key: id,
    props: { id, open: options.open },
    onEmit: {
      RequestedOpen: () => undefined,
      RequestedClose: () => options.onClose(),
      Settled: () => undefined
    },
    view: (dialog) =>
      // The portal is undefined while closed; the wrapper keeps the view an element.
      h.div.attr("data-assign-dialog", id).children(dialog.portal(h.div)?.children(
        DialogBackdrop(h, dialog),
        DialogViewport(h, dialog).children(
          DialogPopup(h, dialog, { class: options.class }).children(
            DialogHeader(h).children(
              DialogTitle(h, dialog, { class: "break-words" }).children(labels.title({ course: options.course.title })),
              DialogDescription(h, dialog).children(labels.description)
            ),
            DialogBody(h, { class: "gap-5" }).children(
              MultiSelect(h, {
                id: `${id}-people`,
                label: labels.people,
                selected: people.selected,
                query: people.query,
                results: people.results,
                loading: people.loading,
                onQuery: people.onQuery,
                onChange: people.onChange,
                onPaste: people.onPaste,
                max: people.max,
                labels,
                class: "max-w-none"
              }),
              DueField(h, {
                key: `${id}-due`,
                props: {
                  id,
                  value: options.due === undefined ? null : dayOf(options.due),
                  today,
                  label: labels.due,
                  optional: labels.optional,
                  labels,
                  ...(locale === undefined ? {} : { locale })
                },
                onEmit: { Picked: ({ date }) => options.onDue(date === null ? undefined : dateOf(date)) }
              }),
              h.div.class("grid gap-1").children(
                SwitchLabel(h).children(
                  Switch(h, {
                    props: { checked: options.reminders },
                    onToggle: ({ checked }) => options.onReminders(checked)
                  }).attr("aria-describedby", hint),
                  labels.reminders
                ),
                // Lined up with the label's text, past the 32px switch and its 10px gap.
                h.p.class("m-0 ps-[42px] text-xs text-muted-foreground").attr("id", hint).children(labels.remindersHint)
              )
            ),
            // Always there, so the summary and the error coming and going
            // never move the buttons: a moved button loses focus.
            h.div.class("contents").children(
              summary === undefined
                ? ""
                : h.p.class("m-0 font-medium").attr("data-assign-summary", "").children(summary),
              options.error === undefined
                ? ""
                : Alert(h, { variant: "destructive" }).attr("role", "alert").children(
                  Icon(h, { icon: CircleAlert }),
                  AlertDescription(h).children(options.error)
                )
            ),
            DialogFooter(h).children(
              dialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children(labels.cancel),
              Button(h, {
                loading: options.submitting === true,
                props: { disabled: !chosen },
                onPress: options.onSubmit()
              }).children(labels.assign)
            ),
            // Last in the page's order, so focus starts in the people field;
            // it still shows in the top corner.
            DialogCloseIcon(h, dialog, { label: labels.close })
          )
        )
      ))
  })
}
