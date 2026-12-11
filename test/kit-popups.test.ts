// Fibre's popups over the kit: popover, tooltip, preview card, select,
// combobox and autocomplete. Each is mounted with Effect UI's test host and
// checked for its roles, names, states and keys.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Autocomplete, Combobox, Popover, PreviewCard, Select, Tooltip } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import {
  AutocompleteClear,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePositioner
} from "../ui/autocomplete.ts"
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
} from "../ui/combobox.ts"
import { PopoverArrow, PopoverDescription, PopoverFooter, PopoverPopup, PopoverPositioner, PopoverTitle } from "../ui/popover.ts"
import { PreviewCardLink, PreviewCardMeta, PreviewCardPopup, PreviewCardPositioner } from "../ui/preview-card.ts"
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
} from "../ui/select.ts"
import { TooltipArrow, TooltipPopup, TooltipPositioner, TooltipShortcut } from "../ui/tooltip.ts"

const wards = [
  { value: "cardiology", label: "Cardiology" },
  { value: "maternity", label: "Maternity" },
  { value: "oncology", label: "Oncology" }
]

const Msg = UiSchema.TaggedEnum({
  Popover: { open: Schema.Boolean },
  Tip: { open: Schema.Boolean },
  Card: { open: Schema.Boolean },
  SelectOpen: { open: Schema.Boolean },
  SelectPicked: { value: Schema.NullOr(Schema.String) },
  ComboOpen: { open: Schema.Boolean },
  ComboPicked: { value: Schema.NullOr(Schema.String) },
  ComboText: { text: Schema.String },
  AutoOpen: { open: Schema.Boolean },
  AutoText: { text: Schema.String }
})

const firstOf = (value: string | ReadonlyArray<string> | null) => typeof value === "string" ? value : value?.[0] ?? null

const Page = Html.component({
  name: "PopupsPage",
  props: Schema.Struct({ tip: Schema.Boolean, card: Schema.Boolean }),
  model: Schema.Struct({
    popover: Schema.Boolean,
    select: Schema.Boolean,
    ward: Schema.NullOr(Schema.String),
    combo: Schema.Boolean,
    comboWard: Schema.NullOr(Schema.String),
    comboText: Schema.String,
    auto: Schema.Boolean,
    query: Schema.String
  }),
  message: Msg
}).make({
  init: () => ({
    popover: false,
    select: false,
    ward: null,
    combo: false,
    comboWard: null,
    comboText: "",
    auto: false,
    query: ""
  }),
  update: {
    Popover: ($, { open }) => $.evolve({ popover: open }),
    Tip: ($) => $.model,
    Card: ($) => $.model,
    SelectOpen: ($, { open }) => $.evolve({ select: open }),
    SelectPicked: ($, { value }) => $.evolve({ ward: value }),
    ComboOpen: ($, { open }) => $.evolve({ combo: open }),
    ComboPicked: ($, { value }) => $.evolve({ comboWard: value }),
    ComboText: ($, { text }) => $.evolve({ comboText: text }),
    AutoOpen: ($, { open }) => $.evolve({ auto: open }),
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
                PopoverPopup(h, popover, { size: "sm" }).children(
                  PopoverArrow(h, popover),
                  PopoverTitle(h, popover).children("Inbox"),
                  PopoverDescription(h, popover).children("You're all caught up."),
                  PopoverFooter(h).children(popover.close(h.button).children("Close"))
                )
              )
            )
          )
      }),
      Tooltip(h, {
        key: "bold",
        props: { open: h.props.tip, describesTrigger: true, sideOffset: 8 },
        onEmit: { RequestedOpen: () => Msg.Tip({ open: true }), RequestedClose: () => Msg.Tip({ open: false }) },
        view: (tooltip) =>
          h.div.children(
            tooltip.trigger(h.button.attrs({ type: "button", "aria-label": "Bold" })).children("B"),
            TooltipPositioner(h, tooltip).children(
              TooltipPopup(h, tooltip).children(TooltipArrow(h, tooltip), "Bold", TooltipShortcut(h).children("⌘B"))
            )
          )
      }),
      PreviewCard(h, {
        key: "card",
        props: { open: h.props.card, sideOffset: 10 },
        onEmit: {
          RequestedOpen: () => Msg.Card({ open: true }),
          RequestedClose: () => Msg.Card({ open: false }),
          Settled: () => undefined
        },
        view: (card) =>
          h.p.children(
            "Built on ",
            PreviewCardLink(h, card, { href: "/effect-ui", id: "effect-ui-link" }).children("Effect UI"),
            card.portal(h.div)?.children(
              PreviewCardPositioner(h, card).children(
                PreviewCardPopup(h, card).children(h.strong.children("Effect UI"), PreviewCardMeta(h).children("effect/ui/kit"))
              )
            )
          )
      }),
      Select(h, {
        key: "ward",
        props: { open: model.select, value: model.ward, items: wards, placeholder: "Choose a ward" },
        onEmit: {
          RequestedOpen: () => Msg.SelectOpen({ open: true }),
          RequestedClose: () => Msg.SelectOpen({ open: false }),
          Picked: ({ value }) => Msg.SelectPicked({ value: firstOf(value) }),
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
      Combobox(h, {
        key: "combo",
        props: { open: model.combo, value: model.comboWard, inputValue: model.comboText, items: wards },
        onEmit: {
          RequestedOpen: () => Msg.ComboOpen({ open: true }),
          RequestedClose: () => Msg.ComboOpen({ open: false }),
          Picked: ({ value }) => Msg.ComboPicked({ value: firstOf(value) }),
          RequestedInputValue: ({ inputValue }) => Msg.ComboText({ text: inputValue }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (combobox) =>
          h.div.children(
            ComboboxLabel(h, combobox).children("Unit"),
            ComboboxInputGroup(h, combobox).children(
              ComboboxInput(h, combobox),
              ComboboxClear(h, combobox)?.attr("aria-label", "Clear the unit"),
              ComboboxTrigger(h, combobox).attr("aria-label", "Show all units")
            ),
            ComboboxPositioner(h, combobox).children(
              ComboboxPopup(h, combobox).children(
                ComboboxEmpty(h, combobox).children("No unit matches."),
                ComboboxList(h, combobox).children(
                  ...combobox.items.map(({ label, value }) =>
                    ComboboxItem(h, combobox, { value }).children(label, ComboboxItemIndicator(h, combobox, { value }))
                  )
                )
              )
            )
          )
      }),
      Autocomplete(h, {
        key: "medicine",
        props: { open: model.auto, value: model.query, items: [{ value: "aspirin", label: "Aspirin" }, { value: "insulin", label: "Insulin" }] },
        onEmit: {
          RequestedOpen: () => Msg.AutoOpen({ open: true }),
          RequestedClose: () => Msg.AutoOpen({ open: false }),
          Updated: ({ value }) => Msg.AutoText({ text: value }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (autocomplete) =>
          h.div.children(
            AutocompleteLabel(h, autocomplete).children("Medicine"),
            AutocompleteInputGroup(h, autocomplete).children(
              AutocompleteInput(h, autocomplete),
              AutocompleteClear(h, autocomplete)?.attr("aria-label", "Clear the search")
            ),
            AutocompletePositioner(h, autocomplete).children(
              AutocompletePopup(h, autocomplete).children(
                AutocompleteEmpty(h, autocomplete).children("No medicine matches."),
                AutocompleteList(h, autocomplete).children(
                  ...autocomplete.items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
                )
              )
            )
          )
      }),
      h.output.attrs({ "data-ward": model.ward ?? "", "data-unit": model.comboWard ?? "", "data-query": model.query })
    )
})

const mount = (props: { readonly tip: boolean; readonly card: boolean }) => HtmlPlay.make(Page, props)
const play = (props: { readonly tip: boolean; readonly card: boolean }) =>
(steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount(props).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const closed = play({ tip: false, card: false })
const output = Locator.tag("output")

describe("popover", () => {
  test("opens a dialog named by its title, and its close button closes it", () =>
    closed((p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("button", { name: "Notifications" })
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
        yield* p.expect(HtmlLocator.role("dialog")).toHaveCount(0)
        yield* p.click(trigger)
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(HtmlLocator.role("dialog", { name: "Inbox" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("dialog", { name: "Inbox" })).toHaveAttribute("aria-describedby")
        yield* p.click(HtmlLocator.role("button", { name: "Close" }))
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
      })
    ))

  test("the arrow is hidden from screen readers", () =>
    closed((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Notifications" }))
        yield* p.expect(Locator.and(Locator.tag("div"), Locator.attr("aria-hidden", "true"), Locator.attr("data-side", "bottom")))
          .toHaveCount(1)
      })
    ))
})

describe("tooltip", () => {
  test("describes its trigger, which keeps its own name", () =>
    play({ tip: true, card: false })((p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("button", { name: "Bold" })
        yield* p.expect(trigger).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("tooltip")).toHaveText(/Bold/)
        yield* p.expect(Locator.tag("kbd")).toHaveText("⌘B")
        yield* p.expect(trigger).toHaveAttribute("aria-describedby")
      })
    ))
})

describe("preview card", () => {
  test("the link is a plain link; the open card adds no role", () =>
    play({ tip: false, card: true })((p) =>
      Effect.gen(function*() {
        const link = HtmlLocator.role("link", { name: "Effect UI" })
        yield* p.expect(link).toHaveAttribute("href", "/effect-ui")
        yield* p.expect(link).toHaveAttribute("id", "effect-ui-link")
        yield* p.expect(Locator.tag("strong")).toHaveText("Effect UI")
        yield* p.expect(HtmlLocator.role("dialog")).toHaveCount(0)
      })
    ))
})

describe("select", () => {
  test("a combobox button named by its label opens a listbox and picks an option", () =>
    closed((p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("combobox", { name: "Ward" })
        yield* p.expect(trigger).toHaveAttribute("aria-haspopup", "listbox")
        yield* p.expect(trigger).toHaveText(/Choose a ward/)
        yield* p.click(trigger)
        yield* p.expect(HtmlLocator.role("listbox", { name: "Ward" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("option")).toHaveCount(3)
        yield* p.click(HtmlLocator.role("option", { name: "Maternity" }))
        yield* p.expect(output).toHaveAttribute("data-ward", "maternity")
        yield* p.expect(trigger).toHaveText(/Maternity/)
      })
    ))

  test("ArrowDown on the trigger opens the list on the picked option", () =>
    closed((p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("combobox", { name: "Ward" })
        yield* p.keydown(trigger, "ArrowDown")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(HtmlLocator.role("option", { name: "Cardiology" })).toHaveAttribute("data-highlighted", "")
      })
    ))
})

describe("combobox", () => {
  const input = HtmlLocator.role("combobox", { name: "Unit" })

  test("typing filters the options, and the arrow keys and Enter pick one", () =>
    closed((p) =>
      Effect.gen(function*() {
        yield* p.expect(input).toHaveAttribute("aria-expanded", "false")
        yield* p.type(input, "onc")
        yield* p.expect(input).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(HtmlLocator.role("option")).toHaveCount(1)
        yield* p.keydown(input, "ArrowDown")
        yield* p.expect(input).toHaveAttribute("aria-activedescendant")
        yield* p.keydown(input, "Enter")
        yield* p.expect(output).toHaveAttribute("data-unit", "oncology")
        yield* p.expect(HtmlLocator.role("button", { name: "Clear the unit" })).toHaveCount(1)
      })
    ))

  test("the trigger is named and stays out of the Tab order", () =>
    closed((p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("button", { name: "Show all units" })
        yield* p.expect(trigger).toHaveAttribute("tabindex", "-1")
        yield* p.click(trigger)
        yield* p.expect(HtmlLocator.role("listbox", { name: "Unit" })).toHaveCount(1)
      })
    ))

  test("says so when nothing matches", () =>
    closed((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "zzz")
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.text("No unit matches."))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("option")).toHaveCount(0)
      })
    ))
})

describe("autocomplete", () => {
  test("keeps the text and puts a picked suggestion's label in it", () =>
    closed((p) =>
      Effect.gen(function*() {
        const input = HtmlLocator.role("combobox", { name: "Medicine" })
        yield* p.type(input, "ins")
        yield* p.expect(output).toHaveAttribute("data-query", "ins")
        yield* p.expect(HtmlLocator.role("option")).toHaveCount(1)
        yield* p.keydown(input, "ArrowDown")
        yield* p.expect(HtmlLocator.role("option", { name: "Insulin" })).toHaveAttribute("data-highlighted", "")
        yield* p.keydown(input, "Enter")
        yield* p.expect(output).toHaveAttribute("data-query", "Insulin")
        yield* p.click(HtmlLocator.role("button", { name: "Clear the search" }))
        yield* p.expect(output).toHaveAttribute("data-query", "")
      })
    ))
})
