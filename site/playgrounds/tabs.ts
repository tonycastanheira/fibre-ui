import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab, type TabsVariant } from "#ui/tabs"
import { options, playground } from "../playground.ts"

const variants = ["underline", "segmented"] as const satisfies ReadonlyArray<TabsVariant>
const orientations = ["horizontal", "vertical"] as const

const tabs = [
  { value: "summary", label: "Summary", body: "Four admissions today, two discharges planned." },
  { value: "notes", label: "Notes", body: "Handover at 19:30 in the day room." },
  { value: "history", label: "History", body: "No changes in the last seven days." }
] as const

const Message = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const Preview = Html.component({
  name: "PlaygroundTabsPreview",
  props: Schema.Struct({
    variant: Schema.Literals(variants),
    orientation: Schema.Literals(orientations),
    fill: Schema.Boolean,
    disabled: Schema.Boolean,
    activateOnFocus: Schema.Boolean
  }),
  model: Schema.Struct({ tab: Schema.String }),
  message: Message
}).make({
  init: () => ({ tab: "summary" }),
  update: { Selected: (_, { value }) => ({ tab: value }) },
  view: (h, model) =>
    Tabs(h, {
      key: "playground-tabs",
      props: {
        value: model.tab,
        orientation: h.props.orientation,
        activateOnFocus: h.props.activateOnFocus,
        tabs: tabs.map(({ value }) => ({ value, disabled: h.props.disabled && value === "history" }))
      },
      onEmit: { Selected: ({ value }) => Message.Selected({ value }) },
      view: (parts) =>
        TabsRoot(h, parts, { class: "w-md max-w-full" }).children(
          TabsList(h, parts, { variant: h.props.variant, fill: h.props.fill }).attr("aria-label", "Ward").children(
            ...tabs.map((tab) => TabsTab(h, parts, { value: tab.value }).children(tab.label)),
            TabsIndicator(h, parts)
          ),
          ...tabs.map((tab) => TabsPanel(h, parts, { value: tab.value })?.children(h.p.class("m-0 text-muted-foreground").children(tab.body)))
        )
    })
})

export default playground({
  name: "tabs",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "underline" },
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "fill", label: "Fill the width", initial: false },
    { kind: "toggle", name: "activateOnFocus", label: "Activate on focus", initial: false },
    { kind: "toggle", name: "disabled", label: "History disabled", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-tabs-preview",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "underline",
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
        fill: values.on("fill"),
        disabled: values.on("disabled"),
        activateOnFocus: values.on("activateOnFocus")
      }
    }),
  code: (values) => {
    const props = options({ value: "__value__", tabs: "__tabs__", orientation: values.text("orientation"), activateOnFocus: values.on("activateOnFocus") }, { orientation: "horizontal" })
      .replace(`"__value__"`, "model.tab")
      .replace(`"__tabs__"`, values.on("disabled") ? `tabs.map(({ value }) => ({ value, disabled: value === "history" }))` : "tabs")
    const list = options({ variant: values.text("variant"), fill: values.on("fill") }, { variant: "underline" })
    return `Tabs(h, {
  props: ${props},
  onEmit: { Selected: ({ value }) => Msg.Selected({ value }) },
  view: (parts) =>
    TabsRoot(h, parts).children(
      TabsList(h, parts${list === "" ? "" : `, ${list}`}).attr("aria-label", "Ward").children(
        ...tabs.map((tab) => TabsTab(h, parts, { value: tab.value }).children(tab.label)),
        TabsIndicator(h, parts)
      ),
      ...tabs.map((tab) => TabsPanel(h, parts, { value: tab.value })?.children(tab.body))
    )
})`
  }
})
