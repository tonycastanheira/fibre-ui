// A component's playground: a live preview with controls beside it, and the
// code for what's on screen below. Each page that has one defines it in
// `site/playgrounds/<name>.ts` with `playground(...)`.
import { Schema } from "effect"
import type { View } from "effect/ui"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { CodeBlock } from "#ui/code-block"
import { Input } from "#ui/input"
import { SegmentedControl } from "#ui/segmented-control"
import { Switch } from "#ui/switch"

/**
 * One control: a choice between a few values, an on/off switch, or a line of
 * text. A choice is a segmented control while its options fit side by side,
 * and a select otherwise.
 */
export type Control =
  | {
    readonly kind: "choice"
    readonly name: string
    readonly label: string
    readonly options: ReadonlyArray<string>
    readonly initial: string
  }
  | { readonly kind: "toggle"; readonly name: string; readonly label: string; readonly initial: boolean }
  | { readonly kind: "text"; readonly name: string; readonly label: string; readonly initial: string }

/** What the controls are set to, by name. */
export interface Values {
  /** A choice's or a text control's value. */
  readonly text: (name: string) => string
  /** A toggle's value. */
  readonly on: (name: string) => boolean
}

/**
 * The options object as code, leaving out every option that is at its
 * default, so the code shows only what was changed:
 * `options({ variant: "outline", size: "default" }, { size: "default" })` is
 * `{ variant: "outline" }`. Empty when nothing was changed.
 */
export const options = (
  given: Readonly<Record<string, string | number | boolean | undefined>>,
  defaults: Readonly<Record<string, string | number | boolean>> = {}
): string => {
  const kept = Object.entries(given).filter(([name, value]) => value !== undefined && value !== false && defaults[name] !== value)
  return kept.length === 0
    ? ""
    : `{ ${kept.map(([name, value]) => `${name}: ${typeof value === "string" ? JSON.stringify(value) : String(value)}`).join(", ")} }`
}

const Value = Schema.Union([Schema.String, Schema.Boolean])

const Message = UiSchema.TaggedEnum({ Set: { name: Schema.String, value: Value } })

// Whether a choice's options fit side by side in a segmented control in the
// 16rem controls panel. Measured at 13px: about 6.3px a character and 25px a
// segment, against the panel's 221px, which is 37 characters with 4 for each
// segment. Up to four options; more, or longer ones, get a select.
const fitsInARow = (options: ReadonlyArray<string>) =>
  options.length <= 4 && options.join("").length + 4 * options.length <= 37

const select =
  "h-8.5 rounded-md border bg-background px-2 text-[13px] text-foreground transition-colors motion-reduce:transition-none"

/**
 * A playground for one component: `render` draws it with the values the
 * controls are set to, and `code` writes the same thing as code.
 */
export const playground = (spec: {
  /** The component's page name, such as `"button"`. */
  readonly name: string
  readonly controls: ReadonlyArray<Control>
  readonly render: <Msg>(h: Html.H<Msg>, values: Values) => View.Content<Msg>
  readonly code: (values: Values) => string
}) => {
  const valuesOf = (model: Readonly<Record<string, string | boolean>>): Values => ({
    text: (name) => {
      const value = model[name]
      return typeof value === "string" ? value : ""
    },
    on: (name) => model[name] === true
  })
  const Playground = Html.component({
    name: `Playground-${spec.name}`,
    model: Schema.Record(Schema.String, Value),
    message: Message
  }).make({
    init: () => Object.fromEntries(spec.controls.map((control) => [control.name, control.initial])),
    update: {
      Set: ($, { name, value }) => $.set({ ...$.model, [name]: value })
    },
    view: (h, model) => {
      const values = valuesOf(model)
      const control = (each: Control) => {
        const id = `playground-${spec.name}-${each.name}`
        if (each.kind === "toggle") {
          return h.div.key(each.name).class("flex items-center justify-between gap-3").children(
            h.label.attr("for", id).class("text-[13px] font-medium").children(each.label),
            Switch(h, {
              size: "sm",
              props: { checked: values.on(each.name) },
              onToggle: ({ checked }) => Message.Set({ name: each.name, value: checked })
            }).attr("id", id)
          )
        }
        if (each.kind === "text") {
          return h.div.key(each.name).class("grid gap-1.5").children(
            h.label.attr("for", id).class("text-[13px] font-medium").children(each.label),
            Input(h, {
              size: "sm",
              props: { value: values.text(each.name) },
              onUpdate: ({ value }) => Message.Set({ name: each.name, value })
            }).attr("id", id)
          )
        }
        const segmented = fitsInARow(each.options)
        return h.div.key(each.name).class("grid gap-1.5").children(
          segmented
            ? h.span.class("text-[13px] font-medium").attr("id", `${id}-label`).children(each.label)
            : h.label.attr("for", id).class("text-[13px] font-medium").children(each.label),
          segmented
            ? SegmentedControl(h, {
              key: id,
              label: each.label,
              size: "sm",
              value: values.text(each.name),
              items: each.options.map((option) => ({ value: option, label: option })),
              onPick: (value) => Message.Set({ name: each.name, value }),
              class: "w-full [&>*]:flex-1"
            })
            : h.select.attr("id", id).class(select)
              .on("change", ({ value }) => Message.Set({ name: each.name, value }))
              .children(...each.options.map((option) => h.option.key(option).attrs({ value: option }).selected(values.text(each.name) === option).children(option)))
        )
      }
      return h.div.class("mt-4 grid gap-3").children(
        h.div.class("grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-lg border lg:grid-cols-[minmax(0,1fr)_16rem]").children(
          h.div.attr("id", `playground-${spec.name}`).class(cn(
            "flex min-h-56 items-center justify-center bg-background p-8",
            "bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[16px_16px]"
          )).children(spec.render(h, values)),
          h.div.attr("role", "group").attr("aria-label", "Controls").class("grid content-start gap-4 border-t bg-card p-4 lg:border-t-0 lg:border-s").children(
            h.p.class("m-0 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase").children("Controls"),
            ...spec.controls.map(control)
          )
        ),
        CodeBlock(h, { key: `playground-code-${spec.name}`, code: spec.code(values), title: "Playground code, TypeScript", wrap: true })
      )
    }
  })
  return Playground
}
