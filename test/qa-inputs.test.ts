// Regression tests for the input blocks' QA pass: colour picker, tag input,
// inline edit, members list, notification settings and the logical (RTL)
// classes of choice cards, tag input, sortable list and notification settings.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { ChoiceCards } from "../ui/choice-cards.ts"
import { ColorPicker } from "../ui/color-picker.ts"
import { InlineEdit } from "../ui/inline-edit.ts"
import { MembersList } from "../ui/members-list.ts"
import { NotificationSettings } from "../ui/notification-settings.ts"
import { SortableList } from "../ui/sortable-list.ts"
import { TagInput } from "../ui/tag-input.ts"

const Msg = UiSchema.TaggedEnum({
  Colour: { value: Schema.String },
  Edit: {},
  Drafted: { value: Schema.String },
  Save: {},
  Leave: {},
  Cancel: {},
  Noop: {}
})

const Page = Html.component({
  name: "QaInputsPage",
  model: Schema.Struct({ colour: Schema.String, editing: Schema.Boolean, draft: Schema.String, title: Schema.String, last: Schema.String }),
  message: Msg
}).make({
  init: () => ({ colour: "#123456", editing: false, draft: "", title: "", last: "" }),
  update: {
    Colour: ($, { value }) => ({ ...$.model, colour: value }),
    Edit: ($) => ({ ...$.model, editing: true, draft: $.model.title, last: "edit" }),
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Save: ($) => ({ ...$.model, editing: false, title: $.model.draft, last: "save" }),
    Leave: ($) => ({ ...$.model, editing: false, title: $.model.draft, last: "leave" }),
    Cancel: ($) => ({ ...$.model, editing: false, last: "cancel" }),
    Noop: ($) => $.model
  },
  view: (h, model) =>
    h.main.children(
      ColorPicker(h, {
        key: "qa-colour",
        label: "Accent colour",
        value: model.colour,
        swatches: [{ value: "#7c3aed", name: "Violet" }, { value: "#2563eb", name: "Blue" }],
        onPick: (value) => Msg.Colour({ value })
      }),
      TagInput(h, {
        key: "qa-tags",
        label: "Tags",
        tags: ["alpha"],
        draft: "",
        disabled: true,
        onDraft: () => Msg.Noop(),
        onAdd: () => Msg.Noop(),
        onRemove: () => Msg.Noop()
      }),
      InlineEdit(h, {
        key: "qa-title",
        label: "Description",
        placeholder: "Add a description",
        value: model.title,
        editing: model.editing,
        draft: model.draft,
        onEdit: Msg.Edit(),
        onDraft: (value) => Msg.Drafted({ value }),
        onSave: Msg.Save(),
        onLeave: Msg.Leave(),
        onCancel: Msg.Cancel()
      }),
      MembersList(h, {
        label: "Membros",
        labels: { remove: "Remover", removeMember: ({ name }) => `Remover ${name}`, roleFor: ({ name }) => `Função de ${name}` },
        members: [{ id: "p1", name: "Tiago", email: "tiago@example.com", role: "member" }],
        roles: [{ value: "member", label: "Membro" }],
        onRole: () => Msg.Noop(),
        onRemove: () => Msg.Noop()
      }),
      NotificationSettings(h, {
        caption: "Notifications by channel",
        topics: [{ id: "comments", label: "Comments" }],
        channels: [{ id: "email", label: "Email", by: "by email" }],
        value: {},
        onToggle: () => Msg.Noop()
      }),
      ChoiceCards(h, {
        key: "qa-plan",
        label: "Plan",
        value: null,
        items: [{ value: "team", title: "Team" }],
        onPick: () => Msg.Noop()
      }),
      SortableList(h, { key: "qa-sort", label: "Order", rows: [{ id: "a", label: "A" }], onReorder: () => Msg.Noop() }),
      h.output.attrs({ "data-colour": model.colour, "data-last": model.last, "data-title": model.title })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const output = Locator.tag("output")
const colourInput = Locator.attr("type", "color")

describe("color picker", () => {
  test("the custom input's value follows the model, as a property, after a swatch is picked", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(colourInput).toHaveValue("#123456")
        yield* p.click(HtmlLocator.role("radio", { name: "Blue" }))
        yield* p.expect(output).toHaveAttribute("data-colour", "#2563eb")
        yield* p.expect(colourInput).toHaveValue("#2563eb")
      })
    ))

  test("the swatch border is a token, and the hex sits at the reading end", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("radio", { name: "Violet" })).toHaveAttribute("class", /border-foreground\/15/)
        yield* p.expect(HtmlLocator.role("radio", { name: "Violet" })).toHaveAttribute("class", /^(?!.*border-black)/)
        yield* p.expect(Locator.tag("code")).toHaveAttribute("class", /\bms-auto\b/)
      })
    ))
})

describe("tag input", () => {
  test("disabled remove buttons look disabled, and tags pad logically", () =>
    play((p) =>
      Effect.gen(function*() {
        const remove = HtmlLocator.role("button", { name: "Remove alpha" })
        yield* p.expect(remove).toBeDisabled()
        yield* p.expect(remove).toHaveAttribute("class", /disabled:opacity-50/)
        yield* p.expect(Locator.inside(HtmlLocator.role("list", { name: "Tags" }), Locator.tag("li"))).toHaveAttribute("class", /(?=.*\bps-2\b)(?=.*\bpe-0\.5\b)/)
      })
    ))
})

describe("inline edit", () => {
  test("empty, its name ends with the placeholder it shows", () =>
    play((p) =>
      p.expect(HtmlLocator.role("button", { name: "Edit Description: Add a description" })).toHaveText("Add a description")))

  test("leaving the field sends onLeave; Enter still sends onSave; the field shows the placeholder and a full-strength ring", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: /Edit Description/ }))
        const field = HtmlLocator.role("textbox", { name: "Description" })
        yield* p.expect(field).toHaveAttribute("placeholder", "Add a description")
        yield* p.expect(field).toHaveAttribute("class", /\bring-ring\b(?!\/)/)
        yield* p.focus(field)
        yield* p.type(field, "Night ward")
        yield* p.blur(field)
        yield* p.expect(output).toHaveAttribute("data-last", "leave")
        yield* p.expect(output).toHaveAttribute("data-title", "Night ward")
        yield* p.click(HtmlLocator.role("button", { name: "Edit Description: Night ward" }))
        yield* p.keydown(field, "Enter")
        yield* p.expect(output).toHaveAttribute("data-last", "save")
      })
    ))
})

describe("members list", () => {
  test("labels.role translates the role picker's name", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("combobox", { name: "Função de Tiago" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: "Remover Tiago" })).toHaveCount(1)
      })
    ))
})

describe("notification settings", () => {
  test("the scroll box is a named region and a Tab stop; headers align to the start", () =>
    play((p) =>
      Effect.gen(function*() {
        const region = HtmlLocator.role("region", { name: "Notifications by channel" })
        yield* p.expect(region).toHaveAttribute("tabindex", "0")
        yield* p.expect(Locator.inside(region, HtmlLocator.role("table"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("th"), Locator.attr("scope", "row"))).toHaveAttribute("class", /\btext-start\b/)
      })
    ))
})

describe("right to left", () => {
  test("choice cards and sortable rows use logical padding and position", () =>
    play((p) =>
      Effect.gen(function*() {
        const card = HtmlLocator.role("radio", { name: "Team" })
        yield* p.expect(card).toHaveAttribute("class", /\bpe-10\b/)
        yield* p.expect(card).toHaveAttribute("class", /\btext-start\b/)
        yield* p.expect(card).toHaveAttribute("class", /^(?!.*\b(pr-10|text-left)\b)/)
        yield* p.expect(Locator.attr("data-row", "a")).toHaveAttribute("class", /\bps-1\b/)
      })
    ))
})
