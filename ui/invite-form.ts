import { Effect, Schema } from "effect"
import { Command, Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlFiles } from "effect/ui/html"
import { FileDrop, Select, Tabs } from "effect/ui/kit"
import { CircleAlert, FileSpreadsheet } from "lucide"
import { cn } from "#lib/cn"
import { Badge } from "#ui/badge"
import { Button } from "#ui/button"
import { FileDropHint, FileDropIcon, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"
import { Icon } from "#ui/icon"
import { MultiSelect, multiSelectLabels, type MultiSelectLabels, type MultiSelectOption } from "#ui/multi-select"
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
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"
import { Textarea } from "#ui/textarea"

/** The role every invited person gets. */
export type InviteRole = "admin" | "learner"

/** One person to invite. `name` is there only when the CSV had one for them. */
export type Invitee = { readonly email: string; readonly name?: string }

/** What `onSubmit` sends: the people to invite, their role and the values of the groups they join. */
export type InviteSubmission = {
  readonly emails: ReadonlyArray<Invitee>
  readonly role: InviteRole
  readonly groups: ReadonlyArray<string>
}

/** Why a CSV row was left out. */
export type InviteSkipReason = "no-email" | "invalid-email" | "duplicate"

/** A CSV row left out: its row number in the spreadsheet, where the header is row 1, and why. */
export type InviteSkippedRow = { readonly row: number; readonly reason: InviteSkipReason }

/** Every piece of text the form shows or says to a screen reader. */
export type InviteFormLabels = {
  /** Names the row of tabs. */
  readonly ways: string
  /** The first tab. */
  readonly typeTab: string
  /** The second tab. */
  readonly csvTab: string
  /** The label of the field for typed emails. */
  readonly emails: string
  /** The hint under that label. */
  readonly emailsHint: string
  /** Names the list of emails read from the field. */
  readonly found: string
  /** Marks an entry that isn't an email. */
  readonly notEmail: string
  /** The role select's label. */
  readonly role: string
  /** The admin role. */
  readonly admin: string
  /** The learner role. */
  readonly learner: string
  /** The groups field's label. */
  readonly groups: string
  /** The words of the groups field. See `MultiSelectLabels`. */
  readonly groupSearch: MultiSelectLabels
  /** The drop zone's line, before the button that opens the file picker. */
  readonly dropTitle: string
  /** The button in the drop zone that opens the file picker. */
  readonly choose: string
  /** The drop zone's hint. */
  readonly dropHint: string
  /** Shown when a file that isn't a CSV is dropped. */
  readonly notCsv: string
  /** Shown when more than one file is dropped. */
  readonly oneFile: string
  /** Shown when the file couldn't be read. */
  readonly unreadable: string
  /** Names the file in use. */
  readonly chosenFile: (options: { readonly name: string }) => string
  /** The button that puts the file away. */
  readonly removeFile: (options: { readonly name: string }) => string
  /** The label of the select for the email column. */
  readonly emailColumn: string
  /** The label of the select for the name column. */
  readonly nameColumn: string
  /** The name column's option for a file without names. */
  readonly noNameColumn: string
  /** Shown in the email column's select until one is chosen. */
  readonly chooseColumn: string
  /** Names a column whose header is empty. */
  readonly column: (options: { readonly number: number }) => string
  /** Names the preview table. */
  readonly preview: (options: { readonly name: string }) => string
  /** Shown when the file has nothing under its header. */
  readonly emptyFile: string
  /** How many people will be invited. `formatted` is `count` written for the `locale`. */
  readonly summary: (options: { readonly count: number; readonly formatted: string }) => string
  /** Heads the list of rows left out. */
  readonly skipped: (options: { readonly count: number; readonly formatted: string }) => string
  /** One row left out, with its number and the reason, already in words. */
  readonly skippedRow: (options: { readonly row: string; readonly reason: string }) => string
  /** The reason for a row without an email. */
  readonly noEmail: string
  /** The reason for a row whose email isn't one. */
  readonly invalidEmail: string
  /** The reason for a row whose email came earlier. */
  readonly duplicate: string
  /** The send button. */
  readonly submit: string
  /** Names the hidden button that closes an open select, for screen readers. */
  readonly dismiss: string
}

/** The English defaults. */
export const inviteFormLabels: InviteFormLabels = {
  ways: "How to add people",
  typeTab: "Type emails",
  csvTab: "Upload a CSV",
  emails: "Emails",
  emailsHint: "Separate them with commas, spaces or new lines.",
  found: "Emails found",
  notEmail: "not an email",
  role: "Role",
  admin: "Admin",
  learner: "Learner",
  groups: "Groups to join",
  groupSearch: multiSelectLabels,
  dropTitle: "Drop a CSV file here, or",
  choose: "choose one",
  dropHint: "The first row should name the columns.",
  notCsv: "That isn't a CSV file.",
  oneFile: "Choose one file at a time.",
  unreadable: "That file couldn't be read.",
  chosenFile: ({ name }) => `Using ${name}`,
  removeFile: ({ name }) => `Remove ${name}`,
  emailColumn: "Email column",
  nameColumn: "Name column",
  noNameColumn: "No names",
  chooseColumn: "Choose a column",
  column: ({ number }) => `Column ${number}`,
  preview: ({ name }) => `First rows of ${name}`,
  emptyFile: "The file has no rows under its header.",
  summary: ({ count, formatted }) => (count === 1 ? "1 person will be invited." : `${formatted} people will be invited.`),
  skipped: ({ count, formatted }) => (count === 1 ? "1 row skipped:" : `${formatted} rows skipped:`),
  skippedRow: ({ reason, row }) => `Row ${row}: ${reason}`,
  noEmail: "no email",
  invalidEmail: "invalid email",
  duplicate: "duplicate",
  submit: "Send invites",
  dismiss: "Close the list"
}

// ---------------------------------------------------------------------------
// Reading emails and CSV files. Plain functions, exported so an app can check
// a list the same way on its server.

/** Whether `text` looks like an email: something, `@`, a domain with a dot, and no spaces. */
export const isEmail = (text: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)

/**
 * Splits typed text into emails at commas, semicolons, spaces and new lines.
 * The same email twice, in any case, is kept once.
 */
export const splitEmails = (text: string): ReadonlyArray<{ readonly email: string; readonly valid: boolean }> => {
  const entries = text.split(/[\s,;]+/).filter((entry) => entry !== "")
  return entries
    .filter((entry, index) => entries.findIndex((other) => other.toLowerCase() === entry.toLowerCase()) === index)
    .map((email) => ({ email, valid: isEmail(email) }))
}

// The separator a CSV file uses: a semicolon when its first line has more of
// them than commas, as spreadsheets in Portuguese and other languages that
// write decimals with a comma save them.
const separatorOf = (text: string): "," | ";" => {
  const first = text.replace(/"(?:[^"]|"")*"/g, "").split(/\r\n|\n|\r/)[0] ?? ""
  const count = (character: string) => first.split(character).length - 1
  return count(";") > count(",") ? ";" : ","
}

/**
 * Reads CSV text into rows of cells. It finds the separator itself (`,` or
 * `;`), drops a byte-order mark, and reads quoted cells, in which `""` is a
 * quote and separators and new lines are part of the cell. A blank last line
 * is left out.
 */
export const parseCsv = (text: string): ReadonlyArray<ReadonlyArray<string>> => {
  const body = text.startsWith("﻿") ? text.slice(1) : text
  if (body === "") return []
  const separator = separatorOf(body)
  // One cell and what ends it: a separator, a line break or the end. A quote
  // that isn't closed before one of those is read as plain text.
  const cell = new RegExp(`(?:"((?:[^"]|"")*)"|([^${separator}\\r\\n]*))(${separator}|\\r\\n|\\n|\\r|$)`, "g")
  const matches = [...body.matchAll(cell)]
  // The end of the text matches once more, empty: stop at the first end.
  const last = matches.findIndex((match) => match[3] === "")
  const cells = matches.slice(0, last + 1).map((match) => ({
    value: match[1] === undefined ? match[2] ?? "" : match[1].replaceAll("\"\"", "\""),
    endsRow: match[3] !== separator
  }))
  const ends = cells.flatMap((each, index) => (each.endsRow ? [index] : []))
  const rows = ends.map((end, index) => cells.slice((ends[index - 1] ?? -1) + 1, end + 1).map((each) => each.value))
  const final = rows.at(-1)
  return final !== undefined && final.length === 1 && final[0] === "" ? rows.slice(0, -1) : rows
}

/**
 * Guesses which columns hold the email and the name from the header row:
 * "email" or "e-mail", and "name" or "nome", in any case.
 */
export const guessColumns = (
  headers: ReadonlyArray<string>
): { readonly email: number | undefined; readonly name: number | undefined } => {
  const find = (words: ReadonlyArray<string>) => {
    const index = headers.findIndex((header) => words.includes(header.trim().toLowerCase()))
    return index === -1 ? undefined : index
  }
  return { email: find(["email", "e-mail"]), name: find(["name", "nome"]) }
}

/**
 * The people a CSV's rows invite, and the rows left out with why. `rows`
 * starts with the header; `email` and `name` are column indexes. Blank rows
 * are passed over without a word. A row whose email came earlier, in any
 * case, is a duplicate.
 */
export const csvInvites = (options: {
  /** Every row from `parseCsv`, header first. */
  readonly rows: ReadonlyArray<ReadonlyArray<string>>
  /** The email column's index. */
  readonly email: number
  /** The name column's index. No names when left out. */
  readonly name?: number | undefined
}): { readonly people: ReadonlyArray<Invitee>; readonly skipped: ReadonlyArray<InviteSkippedRow> } => {
  const read = options.rows
    .map((cells, index) => ({
      row: index + 1,
      email: (cells[options.email] ?? "").trim(),
      name: options.name === undefined ? "" : (cells[options.name] ?? "").trim(),
      blank: cells.every((cell) => cell.trim() === "")
    }))
    .slice(1)
    .filter((each) => !each.blank)
  const keys = read.map((each) => each.email.toLowerCase())
  // Reversed, so the earliest row with each email is the one the map keeps.
  const firstWith = new Map(keys.map((key, index) => [key, index] as const).reverse())
  const judged = read.map((each, index) => ({
    ...each,
    reason: each.email === ""
      ? "no-email" as const
      : !isEmail(each.email)
      ? "invalid-email" as const
      : firstWith.get(keys[index] ?? "") === index
      ? undefined
      : "duplicate" as const
  }))
  return {
    people: judged.flatMap((each) =>
      each.reason === undefined ? [each.name === "" ? { email: each.email } : { email: each.email, name: each.name }] : []
    ),
    skipped: judged.flatMap((each) => (each.reason === undefined ? [] : [{ row: each.row, reason: each.reason }]))
  }
}

// ---------------------------------------------------------------------------
// The component.

const Role = Schema.Literals(["admin", "learner"])
const Tab = Schema.Literals(["emails", "csv"])
const CsvFile = Schema.Struct({ name: Schema.String, text: Schema.String })

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Submission = Schema.Struct({
  emails: Schema.Array(Schema.Struct({ email: Schema.String, name: Schema.optionalKey(Schema.String) })),
  role: Role,
  groups: Schema.Array(Schema.String)
})

// Labels hold functions, which a Schema can't describe: this checks only that
// an object came in.
const Labels = Schema.declare((input: unknown): input is InviteFormLabels => typeof input === "object" && input !== null)

const Message = UiSchema.TaggedEnum({
  ChoseTab: { tab: Schema.String },
  Typed: { text: Schema.String },
  Dropped: { file: Schema.instanceOf(File) },
  Refused: { reason: Schema.Literals(["not-csv", "one-file"]) },
  Read: { name: Schema.String, text: Schema.String },
  ReadFailed: {},
  RemovedFile: {},
  Opened: { select: Schema.Literals(["role", "email", "name"]), open: Schema.Boolean },
  PickedRole: { role: Role },
  PickedEmailColumn: { index: Schema.Number },
  PickedNameColumn: { index: Schema.NullOr(Schema.Number) },
  QueriedGroups: { query: Schema.String },
  ChangedGroups: { selected: Schema.Array(Option) },
  Submitted: {}
})

const Events = UiSchema.TaggedEnum({
  Submitted: { submission: Submission },
  QueriedGroups: { query: Schema.String }
})

// Reads the dropped file in a command, as `HtmlFiles` asks. A new file
// cancels the read of the one before.
const ReadCsv = Command.make("fibre/InviteFormReadCsv", { args: { file: Schema.instanceOf(File) }, mode: "switch" }, ({ file }) =>
  HtmlFiles.readAsText(file).pipe(
    Effect.match({
      onSuccess: (text) => Message.Read({ name: file.name, text }),
      onFailure: () => Message.ReadFailed()
    })
  ))

const Model = Schema.Struct({
  tab: Tab,
  text: Schema.String,
  file: Schema.NullOr(CsvFile),
  problem: Schema.Literals(["", "not-csv", "one-file", "unreadable"]),
  emailColumn: Schema.NullOr(Schema.Number),
  nameColumn: Schema.NullOr(Schema.Number),
  role: Role,
  groups: Schema.Array(Option),
  groupQuery: Schema.String,
  open: Schema.Literals(["", "role", "email", "name"])
})
type Model = typeof Model.Type

// A file's columns, guessed from its header.
// The "choose one" button, which takes focus when the file is removed.
const ChooseRef = Html.ref("InviteFormChoose", "button")

const withFile = (model: Model, file: typeof CsvFile.Type | null): Model => {
  const guess = guessColumns(file === null ? [] : parseCsv(file.text)[0] ?? [])
  return { ...model, file, problem: "", emailColumn: guess.email ?? null, nameColumn: guess.name ?? null }
}

// Who the form would invite now, from the tab in use.
const csvResult = (model: Model) => {
  const rows = model.file === null ? [] : parseCsv(model.file.text)
  return model.emailColumn === null
    ? { rows, people: [], skipped: [] }
    : { rows, ...csvInvites({ rows, email: model.emailColumn, name: model.nameColumn ?? undefined }) }
}

const inviteesOf = (model: Model): ReadonlyArray<Invitee> =>
  model.tab === "emails"
    ? splitEmails(model.text).flatMap(({ email, valid }) => (valid ? [{ email }] : []))
    : csvResult(model).people

// The rows the preview shows.
const previewRows = 5

const Internal = Html.component({
  name: "InviteForm",
  props: Schema.Struct({
    id: Schema.String,
    labels: Labels,
    locale: Schema.optionalKey(Schema.String),
    hasGroups: Schema.Boolean,
    groupResults: Schema.Array(Option),
    groupsLoading: Schema.Boolean,
    submitting: Schema.Boolean,
    error: Schema.optionalKey(Schema.String),
    initial: Schema.Struct({ tab: Tab, text: Schema.String, file: Schema.NullOr(CsvFile), role: Role }),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Model,
  message: Message,
  events: Events
}).make({
  init: ($) =>
    withFile({
      tab: $.props.initial.tab,
      text: $.props.initial.text,
      file: null,
      problem: "",
      emailColumn: null,
      nameColumn: null,
      role: $.props.initial.role,
      groups: [],
      groupQuery: "",
      open: ""
    }, $.props.initial.file),
  update: {
    ChoseTab: ($, { tab }) => ({ ...$.model, tab: tab === "csv" ? "csv" : "emails" }),
    Typed: ($, { text }) => ({ ...$.model, text }),
    Dropped: ($, { file }) => $.set({ ...$.model, problem: "" }).run(ReadCsv.make({ file })),
    Refused: ($, { reason }) => ({ ...$.model, problem: reason }),
    Read: ($, { name, text }) => withFile($.model, { name, text }),
    ReadFailed: ($) => ({ ...$.model, problem: "unreadable" }),
    // The Remove button goes with the file: focus goes to "choose one".
    RemovedFile: ($) =>
      $.set(withFile($.model, null)).run(HtmlCommand.Focus.make({ ref: ChooseRef.at($.props.id) }).pipe(Command.asNoop)),
    Opened: ($, { open, select }) => ({ ...$.model, open: open ? select : "" }),
    PickedRole: ($, { role }) => ({ ...$.model, role, open: "" }),
    PickedEmailColumn: ($, { index }) => ({ ...$.model, emailColumn: index, open: "" }),
    PickedNameColumn: ($, { index }) => ({ ...$.model, nameColumn: index, open: "" }),
    QueriedGroups: ($, { query }) => $.set({ ...$.model, groupQuery: query }).emit(Events.QueriedGroups({ query })),
    ChangedGroups: ($, { selected }) => ({ ...$.model, groups: selected }),
    Submitted: ($) => {
      const emails = inviteesOf($.model)
      return $.props.submitting || emails.length === 0
        ? $.model
        : $.emit(Events.Submitted({
          submission: { emails, role: $.model.role, groups: $.model.groups.map((group) => group.value) }
        }))
    }
  },
  view: (h, model) => {
    const { id, labels } = h.props
    const number = new Intl.NumberFormat(h.props.locale)
    const count = (value: number) => ({ count: value, formatted: number.format(value) })
    const invitees = inviteesOf(model)
    const typed = splitEmails(model.text)
    const ids = { emails: `${id}-emails`, hint: `${id}-emails-hint`, error: `${id}-error` }

    const select = <Value extends string>(options: {
      readonly name: "role" | "email" | "name"
      readonly label: string
      readonly value: Value | null
      readonly placeholder?: string | undefined
      readonly items: ReadonlyArray<{ readonly value: Value; readonly label: string }>
      readonly onPick: (value: Value) => typeof Message.Type
    }) =>
      Select(h, {
        key: `${id}-${options.name}`,
        props: {
          open: model.open === options.name,
          value: options.value,
          items: options.items.map((item) => ({ value: item.value, label: item.label })),
          dismissLabel: labels.dismiss,
          ...(options.placeholder === undefined ? {} : { placeholder: options.placeholder })
        },
        onEmit: {
          RequestedOpen: () => Message.Opened({ select: options.name, open: true }),
          RequestedClose: () => Message.Opened({ select: options.name, open: false }),
          Picked: ({ value }) => {
            const item = options.items.find((each) => each.value === value)
            return item === undefined ? undefined : options.onPick(item.value)
          },
          Settled: () => undefined
        },
        view: (parts) =>
          h.div.class("grid min-w-0 justify-items-stretch").attr("data-invite-select", options.name).children(
            SelectLabel(h, parts).children(options.label),
            SelectTrigger(h, parts, { class: "w-full" }).children(SelectValue(h, parts), SelectIcon(h, parts)),
            SelectPositioner(h, parts).children(
              SelectPopup(h, parts).children(
                ...options.items.map((item) =>
                  SelectItem(h, parts, { value: item.value }).children(
                    SelectItemText(h, parts).children(item.label),
                    SelectItemIndicator(h, parts, { value: item.value })
                  )
                )
              )
            )
          )
      })

    const typePanel = h.div.class("grid gap-3").children(
      h.div.class("grid gap-1.5").children(
        h.label.class("text-[13px] font-medium").attr("for", ids.emails).children(labels.emails),
        h.p.class("m-0 text-xs text-muted-foreground").attr("id", ids.hint).children(labels.emailsHint),
        Textarea(h, { class: "min-h-24" })
          .attrs({ id: ids.emails, "aria-describedby": ids.hint, spellcheck: "false", autocapitalize: "off" })
          .value(model.text)
          .on("input", ({ value }) => Message.Typed({ text: value }))
      ),
      typed.length === 0
        ? ""
        : h.ul.class("m-0 flex list-none flex-wrap gap-1 p-0").attrs({ "aria-label": labels.found, "data-invite-emails": "" }).children(
          ...typed.map(({ email, valid }) =>
            h.li.key(email.toLowerCase()).class("max-w-full min-w-0").attr("data-valid", valid ? "true" : "false").children(
              Badge(h, { variant: valid ? "secondary" : "destructive", size: "lg", class: "max-w-full font-normal" }).children(
                valid ? "" : Icon(h, { icon: CircleAlert, class: "size-3.5 shrink-0" }),
                h.span.class("min-w-0 truncate").children(email),
                valid ? "" : h.span.class("shrink-0 text-muted-foreground").children(`(${labels.notEmail})`)
              )
            )
          )
        ),
      typed.length === 0 ? "" : h.p.class("m-0 text-[13px]").attr("data-invite-summary", "").children(labels.summary(count(invitees.length)))
    )

    const csv = csvResult(model)
    const headers = csv.rows[0] ?? []
    const body = csv.rows.slice(1).filter((cells) => cells.some((cell) => cell.trim() !== ""))
    const columns = headers.map((header, index) => ({
      value: String(index),
      label: header.trim() === "" ? labels.column({ number: index + 1 }) : header.trim()
    }))
    const problem = model.problem === "not-csv"
      ? labels.notCsv
      : model.problem === "one-file"
      ? labels.oneFile
      : model.problem === "unreadable"
      ? labels.unreadable
      : ""
    const reasons = { "no-email": labels.noEmail, "invalid-email": labels.invalidEmail, duplicate: labels.duplicate }
    const file = model.file

    const csvPanel = h.div.class("grid gap-4").children(
      FileDrop(h, {
        key: `${id}-file`,
        props: { accept: [".csv"] },
        onEmit: {
          Picked: ({ files }) => {
            const first = files[0]
            return first === undefined ? undefined : Message.Dropped({ file: first })
          },
          Rejected: ({ reason }) => Message.Refused({ reason: reason === "too-many-files" ? "one-file" : "not-csv" })
        },
        view: (fileDrop) =>
          FileDropZone(h, fileDrop, { class: "py-6" }).children(
            FileDropIcon(h).children(Icon(h, { icon: FileSpreadsheet })),
            FileDropTitle(h).children(labels.dropTitle, " ", FileDropTrigger(h, fileDrop).ref(ChooseRef.at(id)).children(labels.choose)),
            FileDropHint(h).children(labels.dropHint)
          )
      }),
      problem === ""
        ? ""
        : h.p.class("m-0 flex items-center gap-1.5 text-[13px] text-foreground").attr("role", "alert").children(
          Icon(h, { icon: CircleAlert, class: "size-4 shrink-0 text-destructive" }),
          problem
        ),
      file === null
        ? ""
        : h.div.class("grid gap-4").children(
          h.div.class("flex min-w-0 flex-wrap items-center justify-between gap-2").children(
            h.p.class("m-0 min-w-0 truncate text-[13px] font-medium").children(labels.chosenFile({ name: file.name })),
            Button(h, { variant: "ghost", size: "sm", onPress: Message.RemovedFile() }).children(labels.removeFile({ name: file.name }))
          ),
          headers.length === 0
            ? h.p.class("m-0 text-[13px] text-muted-foreground").children(labels.emptyFile)
            : h.div.class("grid gap-3 sm:grid-cols-2").children(
              select({
                name: "email",
                label: labels.emailColumn,
                value: model.emailColumn === null ? null : String(model.emailColumn),
                placeholder: labels.chooseColumn,
                items: columns,
                onPick: (value) => Message.PickedEmailColumn({ index: Number(value) })
              }),
              select({
                name: "name",
                label: labels.nameColumn,
                value: model.nameColumn === null ? "none" : String(model.nameColumn),
                items: [{ value: "none", label: labels.noNameColumn }, ...columns],
                onPick: (value) => Message.PickedNameColumn({ index: value === "none" ? null : Number(value) })
              })
            ),
          body.length === 0 || headers.length === 0
            ? headers.length === 0 ? "" : h.p.class("m-0 text-[13px] text-muted-foreground").children(labels.emptyFile)
            : TableContainer(h, { label: labels.preview({ name: file.name }), class: "rounded-md border" }).children(
              Table(h, { size: "sm" }).children(
                TableHeader(h).children(
                  TableRow(h).children(...columns.map((column) => TableHead(h).children(column.label)))
                ),
                TableBody(h).children(
                  ...body.slice(0, previewRows).map((cells, index) =>
                    TableRow(h).key(String(index)).children(...columns.map((_, column) => TableCell(h).children(cells[column] ?? "")))
                  )
                )
              )
            ),
          // Said once when a file is read or a column changes.
          h.div.class("grid gap-1 text-[13px]").attrs({ role: "status", "data-invite-summary": "" }).children(
            model.emailColumn === null || body.length === 0 ? "" : h.p.class("m-0 font-medium").children(labels.summary(count(csv.people.length))),
            csv.skipped.length === 0 ? "" : h.p.class("m-0").children(labels.skipped(count(csv.skipped.length))),
            csv.skipped.length === 0
              ? ""
              : h.ul.class("m-0 grid list-disc gap-0.5 ps-5 text-muted-foreground").attr("data-invite-skipped", "").children(
                ...csv.skipped.map((skip) =>
                  h.li.key(String(skip.row)).children(labels.skippedRow({ row: number.format(skip.row), reason: reasons[skip.reason] }))
                )
              )
          )
        )
    )

    const roles: ReadonlyArray<{ readonly value: InviteRole; readonly label: string }> = [
      { value: "learner", label: labels.learner },
      { value: "admin", label: labels.admin }
    ]

    return h.form
      .class(cn("grid w-full max-w-2xl gap-5 text-[13px]", h.props.class))
      .attrs({ novalidate: "", "aria-busy": h.props.submitting ? "true" : "false", "data-invite-form": id })
      .on("submit", () => Message.Submitted())
      .onMount(KeepFocus())
      .children(
        Tabs(h, {
          key: `${id}-tabs`,
          props: { value: model.tab, tabs: [{ value: "emails" }, { value: "csv" }] },
          onEmit: { Selected: ({ value }) => Message.ChoseTab({ tab: value }) },
          view: (tabs) =>
            TabsRoot(h, tabs).children(
              TabsList(h, tabs).attr("aria-label", labels.ways).children(
                TabsTab(h, tabs, { value: "emails" }).children(labels.typeTab),
                TabsTab(h, tabs, { value: "csv" }).children(labels.csvTab),
                TabsIndicator(h, tabs)
              ),
              TabsPanel(h, tabs, { value: "emails", class: "pt-1" })?.children(typePanel),
              TabsPanel(h, tabs, { value: "csv", class: "pt-1" })?.children(csvPanel)
            )
        }),
        h.div.class("grid items-start gap-3 sm:grid-cols-[minmax(10rem,auto)_1fr]").children(
          select({
            name: "role",
            label: labels.role,
            value: model.role,
            items: roles,
            onPick: (role) => Message.PickedRole({ role })
          }),
          h.props.hasGroups
            ? MultiSelect(h, {
              id: `${id}-groups`,
              label: labels.groups,
              selected: model.groups,
              query: model.groupQuery,
              results: h.props.groupResults,
              loading: h.props.groupsLoading,
              onQuery: (query) => Message.QueriedGroups({ query }),
              onChange: (selected) => Message.ChangedGroups({ selected }),
              labels: labels.groupSearch,
              class: "max-w-none"
            })
            : ""
        ),
        // Always there, so the error coming and going never moves the
        // button: a moved button loses focus.
        h.div.class("contents").children(
          h.props.error === undefined
            ? ""
            : h.p
              .class("m-0 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-foreground")
              .attrs({ id: ids.error, role: "alert" })
              .children(h.props.error)
        ),
        h.div.class("flex justify-end").children(
          Button(h, {
            loading: h.props.submitting,
            props: { type: "submit", disabled: invitees.length === 0, focusableWhenDisabled: true }
          }).attr("data-invite-submit", "").children(labels.submit)
        )
      )
  }
})

// After a send the app gives the form a new `id`, so the pressed button goes
// with the old form and focus would go to the page. It goes to the new
// form's tab instead, ready for the next invites.
const KeepFocus = Mount.make("fibre/InviteFormKeepFocus", {}, (form: HTMLElement) =>
  Effect.acquireRelease(
    Effect.sync(() => form.parentElement),
    (parent) =>
      Effect.sync(() => {
        const focused = document.activeElement
        if (parent === null || (focused !== null && focused !== document.body && !form.contains(focused))) return
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const now = document.activeElement
            if (now !== null && now !== document.body) return
            parent.querySelector<HTMLElement>("[data-invite-form] [role=tab][aria-selected=true]")?.focus()
          })
        )
      })
  ).pipe(Effect.andThen(Effect.never), Effect.as(Component.noop)))

/**
 * A form to invite people to the workspace, two ways, as tabs. **Type
 * emails** takes a list separated by commas, spaces or new lines, and shows
 * each as a chip, marking any that isn't an email. **Upload a CSV** takes one
 * `.csv` file, guesses the email and name columns from the header ("email",
 * "e-mail", "name", "nome"), shows the first five rows, and says how many
 * people will be invited and which rows are skipped and why. Under both, a
 * role and the groups to join.
 *
 * It keeps the form's own state: the text, the file and the columns. The app
 * searches for groups as `onGroupQuery` reports the text and passes
 * `groupResults`, and gets one `onSubmit` with every unique, valid email.
 * Give it a new `id` to start it empty again after a send.
 */
export const InviteForm = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the ids of the fields start with it, and the form keeps its state under it. */
    readonly id: string
    /** The message to send with the people to invite, their role and the groups' values. Not sent while `submitting` or with nobody to invite. */
    readonly onSubmit: (submission: InviteSubmission) => Msg
    /** The message to send as the text in the groups field changes. Search and pass `groupResults`. Without it, there is no groups field. */
    readonly onGroupQuery?: ((query: string) => Msg) | undefined
    /** The groups found for the last query, as `MultiSelect`'s `results`. */
    readonly groupResults?: ReadonlyArray<MultiSelectOption> | undefined
    /** The app is still searching for groups. */
    readonly groupsLoading?: boolean | undefined
    /** The invites are being sent: the button shows a spinner and ignores presses. */
    readonly submitting?: boolean | undefined
    /** A message for the whole form, such as "Those invites couldn't be sent", shown in an alert above the button. */
    readonly error?: string | undefined
    /** What the form starts with: the tab, typed text, a CSV file already read, and the role (`learner` when left out). */
    readonly initial?: {
      readonly tab?: "emails" | "csv" | undefined
      readonly text?: string | undefined
      readonly file?: { readonly name: string; readonly text: string } | undefined
      readonly role?: InviteRole | undefined
    } | undefined
    /** A BCP 47 tag such as `"pt-BR"`, for the numbers in the summary. The browser's when left out. */
    readonly locale?: string | undefined
    /** Words, for another language. See `InviteFormLabels`. */
    readonly labels?: Partial<InviteFormLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels: InviteFormLabels = { ...inviteFormLabels, ...options.labels }
  const initial = options.initial ?? {}
  return Internal(h, {
    key: options.id,
    props: {
      id: options.id,
      labels,
      hasGroups: options.onGroupQuery !== undefined,
      groupResults: options.groupResults ?? [],
      groupsLoading: options.groupsLoading === true,
      submitting: options.submitting === true,
      initial: { tab: initial.tab ?? "emails", text: initial.text ?? "", file: initial.file ?? null, role: initial.role ?? "learner" },
      ...(options.error === undefined ? {} : { error: options.error }),
      ...(options.locale === undefined ? {} : { locale: options.locale }),
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: {
      Submitted: ({ submission }) => options.onSubmit(submission),
      QueriedGroups: ({ query }) => options.onGroupQuery?.(query)
    }
  })
}
