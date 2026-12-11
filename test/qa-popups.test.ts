// Regressions found driving the popups in a browser: the arrow sitting on the
// popup's edge, separators a listbox can't hold, read-only fields that look
// read-only, and a list over its trigger that fills its positioner. Layout
// itself was checked in Chromium; these pin the classes and semantics.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Autocomplete, Combobox, Popover, Select, Tooltip } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import {
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompletePanel,
  AutocompleteSeparator
} from "../ui/autocomplete.ts"
import {
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxSeparator
} from "../ui/combobox.ts"
import { PopoverArrow, PopoverPopup, PopoverPositioner, PopoverTitle } from "../ui/popover.ts"
import {
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "../ui/select.ts"
import { TooltipArrow, TooltipPopup, TooltipPositioner } from "../ui/tooltip.ts"

const north = [{ value: "cardiology", label: "Cardiology", group: "north" }]
const south = [{ value: "maternity", label: "Maternity", group: "south" }]
const wards = [...north, ...south]
const commands = [{ value: "find", label: "Find a patient", group: "go" }, { value: "rota", label: "Open the rota", group: "do" }]

const Msg = UiSchema.TaggedEnum({
  Popover: { open: Schema.Boolean },
  Tip: { open: Schema.Boolean },
  SelectOpen: { open: Schema.Boolean },
  SelectPicked: { value: Schema.NullOr(Schema.String) },
  ComboOpen: { open: Schema.Boolean },
  ComboText: { text: Schema.String },
  AutoText: { text: Schema.String }
})

const Page = Html.component({
  name: "QaPopupsPage",
  props: Schema.Struct({ readOnly: Schema.Boolean }),
  model: Schema.Struct({
    popover: Schema.Boolean,
    select: Schema.Boolean,
    ward: Schema.NullOr(Schema.String),
    combo: Schema.Boolean,
    comboText: Schema.String,
    query: Schema.String
  }),
  message: Msg
}).make({
  init: () => ({ popover: false, select: false, ward: null, combo: false, comboText: "", query: "" }),
  update: {
    Popover: ($, { open }) => $.evolve({ popover: open }),
    Tip: ($) => $.model,
    SelectOpen: ($, { open }) => $.evolve({ select: open }),
    SelectPicked: ($, { value }) => $.evolve({ ward: value }),
    ComboOpen: ($, { open }) => $.evolve({ combo: open }),
    ComboText: ($, { text }) => $.evolve({ comboText: text }),
    AutoText: ($, { text }) => $.evolve({ query: text })
  },
  view: (h, model) =>
    h.div.children(
      Popover(h, {
        key: "notifications",
        props: { open: model.popover, sideOffset: 12 },
        onEmit: {
          RequestedOpen: () => Msg.Popover({ open: true }),
          RequestedClose: () => Msg.Popover({ open: false }),
          Settled: () => undefined
        },
        view: (popover) =>
          h.div.children(
            popover.trigger({ element: h.button }).children("Notifications"),
            popover.portal(h.div)?.children(
              PopoverPositioner(h, popover).children(
                PopoverPopup(h, popover).children(PopoverArrow(h, popover), PopoverTitle(h, popover).children("Inbox"))
              )
            )
          )
      }),
      Tooltip(h, {
        key: "bold",
        props: { open: true, sideOffset: 8 },
        onEmit: { RequestedOpen: () => Msg.Tip({ open: true }), RequestedClose: () => Msg.Tip({ open: false }) },
        view: (tooltip) =>
          h.div.children(
            tooltip.trigger(h.button.attrs({ type: "button", "aria-label": "Bold" })).children("B"),
            TooltipPositioner(h, tooltip).children(TooltipPopup(h, tooltip).children(TooltipArrow(h, tooltip), "Bold"))
          )
      }),
      Select(h, {
        key: "ward",
        props: { open: model.select, value: model.ward, items: wards, readOnly: h.props.readOnly },
        onEmit: {
          RequestedOpen: () => Msg.SelectOpen({ open: true }),
          RequestedClose: () => Msg.SelectOpen({ open: false }),
          Picked: ({ value }) => Msg.SelectPicked({ value: typeof value === "string" ? value : null }),
          Settled: () => undefined
        },
        view: (select) =>
          h.div.children(
            SelectLabel(h, select).children("Ward"),
            SelectTrigger(h, select).children(SelectValue(h, select)),
            SelectPositioner(h, select).children(
              SelectPopup(h, select).children(
                ...[["north", north], ["south", south]].flatMap(([group, items], index) => [
                  index === 0 ? null : SelectSeparator(h, select, { key: "line" }),
                  SelectGroup(h, select, { group: String(group) }).children(
                    SelectGroupLabel(h, select, { group: String(group) }).children(String(group)),
                    ...(items as typeof wards).map(({ label, value }) =>
                      SelectItem(h, select, { value }).children(SelectItemText(h, select).children(label))
                    )
                  )
                ])
              )
            )
          )
      }),
      Combobox(h, {
        key: "combo",
        props: { open: model.combo, value: null, inputValue: model.comboText, items: wards, readOnly: h.props.readOnly },
        onEmit: {
          RequestedOpen: () => Msg.ComboOpen({ open: true }),
          RequestedClose: () => Msg.ComboOpen({ open: false }),
          Picked: () => undefined,
          RequestedInputValue: ({ inputValue }) => Msg.ComboText({ text: inputValue }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (combobox) =>
          h.div.children(
            ComboboxLabel(h, combobox).children("Unit"),
            ComboboxInputGroup(h, combobox).children(ComboboxInput(h, combobox)),
            ComboboxPositioner(h, combobox).children(
              ComboboxPopup(h, combobox).children(
                ComboboxList(h, combobox).children(
                  ...combobox.items.flatMap(({ label, value }, index) => [
                    index === 0 ? null : ComboboxSeparator(h, combobox),
                    ComboboxItem(h, combobox, { value }).children(label)
                  ])
                )
              )
            )
          )
      }),
      Autocomplete(h, {
        key: "commands",
        props: { open: true, inline: true, value: model.query, items: commands, readOnly: h.props.readOnly },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () => undefined,
          Updated: ({ value }) => Msg.AutoText({ text: value }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (autocomplete) =>
          AutocompletePanel(h).children(
            AutocompleteLabel(h, autocomplete).children("Commands"),
            AutocompleteInputGroup(h, autocomplete, { variant: "command" }).children(AutocompleteInput(h, autocomplete)),
            AutocompleteList(h, autocomplete).children(
              ...autocomplete.groups.flatMap(({ items, key = "" }, index) => [
                index === 0 ? null : AutocompleteSeparator(h, autocomplete, { key: `line-${key}` }),
                AutocompleteGroup(h, autocomplete, { group: key }).children(
                  AutocompleteGroupLabel(h, autocomplete, { group: key }).children(key),
                  ...items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
                )
              ])
            )
          )
      }),
      h.output.attr("data-ward", model.ward ?? "")
    )
})

const mount = (props: { readonly readOnly: boolean }) => HtmlPlay.make(Page, props)
const play = (props: { readonly readOnly: boolean }) =>
(steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount(props).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const separators = Locator.and(Locator.attr("role", "separator"), Locator.attr("aria-hidden", "true"))

describe("arrows sit on the popup's edge", () => {
  test("the popover's padding is in the variables its arrow pulls itself out by", () =>
    play({ readOnly: false })((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Notifications" }))
        const dialog = HtmlLocator.role("dialog", { name: "Inbox" })
        yield* p.expect(dialog).toHaveAttribute("class", /\[--popup-py:[^\]]+\].*py-\(--popup-py\)/)
        // Opened below the trigger, the arrow is pulled up past the padding.
        yield* p.expect(Locator.and(Locator.attr("aria-hidden", "true"), Locator.attr("data-side", "bottom")))
          .toHaveAttribute("class", /-mt-\[calc\(var\(--popup-py,0px\)_\+_5px\)\]/)
      })
    ))

  test("the tooltip's arrow clears the tooltip's own padding", () =>
    play({ readOnly: false })((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-tooltip-variant", "default"))
          .toHaveAttribute("class", /\[--popup-py:calc\(var\(--spacing\)\*1\)\]/)
        yield* p.expect(Locator.and(Locator.attr("aria-hidden", "true"), Locator.attr("data-side", "top")))
          .toHaveAttribute("class", /-mb-\[calc\(var\(--popup-py,0px\)_\+_5px\)\]/)
      })
    ))
})

describe("separators inside a listbox", () => {
  test("select, combobox and autocomplete hide their separators from screen readers", () =>
    play({ readOnly: false })((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("combobox", { name: "Ward" }))
        yield* p.type(HtmlLocator.role("combobox", { name: "Unit" }), "a")
        // One in each: every separator drawn is aria-hidden.
        yield* p.expect(Locator.attr("role", "separator")).toHaveCount(3)
        yield* p.expect(separators).toHaveCount(3)
      })
    ))
})

describe("select over its trigger", () => {
  test("the popup drops its height cap while the kit sizes the positioner", () =>
    play({ readOnly: false })((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("combobox", { name: "Ward" }))
        yield* p.expect(HtmlLocator.role("listbox", { name: "Ward" })).toHaveAttribute("class", /data-\[side=none\]:max-h-none/)
      })
    ))
})

describe("read-only", () => {
  test("the select's trigger looks read-only, opens to look, and picks nothing", () =>
    play({ readOnly: true })((p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("combobox", { name: "Ward" })
        yield* p.expect(trigger).toHaveAttribute("aria-readonly", "true")
        yield* p.expect(trigger).toHaveAttribute("class", /data-\[readonly\]:bg-muted/)
        yield* p.click(trigger)
        yield* p.click(HtmlLocator.role("option", { name: "Maternity" }))
        yield* p.expect(Locator.tag("output")).toHaveAttribute("data-ward", "")
      })
    ))

  test("the combobox's and autocomplete's fields look read-only", () =>
    play({ readOnly: true })((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.attr("data-readonly", ""), Locator.attr("class", /data-\[readonly\]:bg-muted/)))
          .toHaveCount(3)
      })
    ))
})
