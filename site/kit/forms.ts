// The Effect UI kit's form controls on the components site: buttons, text fields,
// choices, sliders and keys. Each demo that changes keeps its own state in a
// small component, so the gallery's Model stays out of it.
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup, Field, Fieldset, Form, RadioGroup, Slider, ToggleGroup } from "effect/ui/kit"
import { Button } from "#ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "#ui/button-group"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "#ui/checkbox"
import { CheckboxGroupItem, CheckboxGroupLegend, CheckboxGroupMembers, CheckboxGroupRoot } from "#ui/checkbox-group"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetDescription, FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { FormActions, FormRoot, FormStatus } from "#ui/form"
import { Input, InputAddon, InputGroup, InputIcon } from "#ui/input"
import { Kbd, KbdGroup } from "#ui/kbd"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"
import { RatingDisplay, RatingLabel, RatingRoot, RatingStar, ratingItems } from "#ui/rating"
import { SliderControl, SliderHeader, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "#ui/slider"
import { Switch, SwitchLabel } from "#ui/switch"
import { Textarea } from "#ui/textarea"
import { Toggle } from "#ui/toggle"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import type { Entry } from "../catalogue.ts"

// A 16px line icon, hidden from screen readers: the control beside it carries the name.
const icon = <M>(h: Html.H<M>, d: string) =>
  h.svg
    .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
    .children(
      h.path.attrs({
        d,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "1.5",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      })
    )

const icons = {
  search: "M7 12.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM14.5 14.5l-3.6-3.6",
  chevronDown: "M4 6l4 4 4-4",
  chevronLeft: "M10 3.5L5.5 8l4.5 4.5",
  chevronRight: "M6 3.5L10.5 8 6 12.5",
  pin: "M5.5 2.5h5M6.5 2.5v4l-2.5 3h8l-2.5-3v-4M8 9.5v4",
  alignLeft: "M2.5 3.5h11M2.5 6.5h7M2.5 9.5h11M2.5 12.5h7",
  alignCenter: "M2.5 3.5h11M4.5 6.5h7M2.5 9.5h11M4.5 12.5h7",
  alignRight: "M2.5 3.5h11M6.5 6.5h7M2.5 9.5h11M6.5 12.5h7"
} as const

const muted = "m-0 text-[13px] text-muted-foreground"

// ── Input ──────────────────────────────────────────────────────────────────

const InputMessage = UiSchema.TaggedEnum({
  TypedEmail: { value: Schema.String },
  TypedSearch: { value: Schema.String },
  TypedSite: { value: Schema.String }
})

const InputDemo = Html.component({
  name: "EcInputDemo",
  model: Schema.Struct({ email: Schema.String, search: Schema.String, site: Schema.String }),
  message: InputMessage
}).make({
  init: () => ({ email: "", search: "", site: "fibre-ui.dev" }),
  update: {
    TypedEmail: ($, { value }) => $.evolve({ email: value }),
    TypedSearch: ($, { value }) => $.evolve({ search: value }),
    TypedSite: ($, { value }) => $.evolve({ site: value })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-80 gap-4 text-[13px]").children(
      h.div.class("grid gap-1.5").children(
        h.label.class("font-medium").attr("for", "ec-input-email").children("Email"),
        Input(h, { props: { value: model.email }, onUpdate: ({ value }) => InputMessage.TypedEmail({ value }) })
          .attrs({ id: "ec-input-email", type: "email", name: "email", autocomplete: "email", placeholder: "you@example.com" })
      ),
      h.div.class("grid gap-1.5").children(
        h.label.class("font-medium").attr("for", "ec-input-search").children("Search"),
        InputGroup(h).children(
          InputIcon(h).children(icon(h, icons.search)),
          Input(h, { props: { value: model.search }, onUpdate: ({ value }) => InputMessage.TypedSearch({ value }) })
            .attrs({ id: "ec-input-search", type: "search", placeholder: "Find a component" })
        )
      ),
      h.div.class("grid gap-1.5").children(
        h.label.class("font-medium").attr("for", "ec-input-site").children("Website"),
        InputGroup(h).children(
          InputAddon(h).children("https://"),
          Input(h, { props: { value: model.site }, onUpdate: ({ value }) => InputMessage.TypedSite({ value }) })
            .attrs({ id: "ec-input-site", type: "text", inputmode: "url", spellcheck: "false" })
        )
      ),
      h.div.class("grid gap-1.5").children(
        h.label.class("font-medium").attr("for", "ec-input-workspace").children("Workspace ID"),
        Input(h, { props: { value: "ws_8f2c41", disabled: true } }).attrs({ id: "ec-input-workspace" })
      )
    )
})

// ── Textarea ───────────────────────────────────────────────────────────────

const bioLimit = 160

const TextareaMessage = UiSchema.TaggedEnum({ TypedBio: { value: Schema.String } })

const TextareaDemo = Html.component({
  name: "EcTextareaDemo",
  model: Schema.Struct({ bio: Schema.String }),
  message: TextareaMessage
}).make({
  init: () => ({ bio: "Designer in Lisbon. I draw interfaces for tools people use all day." }),
  update: { TypedBio: ($, { value }) => $.evolve({ bio: value }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-90 gap-1.5 text-[13px]").children(
      h.label.class("font-medium").attr("for", "ec-textarea-bio").children("Bio"),
      Textarea(h)
        .attrs({ id: "ec-textarea-bio", name: "bio", maxlength: String(bioLimit), "aria-describedby": "ec-textarea-bio-count" })
        .value(model.bio)
        .on("input", ({ value }) => TextareaMessage.TypedBio({ value })),
      h.p.class("m-0 flex justify-between gap-3 text-xs text-muted-foreground").attr("id", "ec-textarea-bio-count").children(
        h.span.children("Shown on your public profile."),
        h.span.class("tabular-nums").children(`${model.bio.length} of ${bioLimit} characters`)
      )
    )
})

// ── Field ──────────────────────────────────────────────────────────────────

const FieldMessage = UiSchema.TaggedEnum({
  TypedUsername: { value: Schema.String },
  TypedName: { value: Schema.String }
})

const usernameError = (value: string) =>
  value.length < 3
    ? "Use at least 3 characters."
    : /^[a-z0-9-]+$/.test(value)
    ? undefined
    : "Use lower-case letters, numbers and hyphens only."

const FieldDemo = Html.component({
  name: "EcFieldDemo",
  model: Schema.Struct({ username: Schema.String, name: Schema.String }),
  message: FieldMessage
}).make({
  init: () => ({ username: "Ana B", name: "Ana Bastos" }),
  update: {
    TypedUsername: ($, { value }) => $.evolve({ username: value }),
    TypedName: ($, { value }) => $.evolve({ name: value })
  },
  view: (h, model) => {
    const error = usernameError(model.username)
    return h.div.class("grid w-full max-w-80 gap-5").children(
      Field(h, {
        key: "ec-field-username",
        props: { invalid: error !== undefined, described: true, filled: model.username !== "" },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Username"),
            Input(h, {
              element: field.control(h.input),
              props: { value: model.username },
              onUpdate: ({ value }) => FieldMessage.TypedUsername({ value })
            }).attrs({ name: "username", autocomplete: "username", spellcheck: "false" }),
            FieldDescription(h, field).children("Your profile lives at fibre-ui.dev/@", model.username),
            FieldError(h, field)?.children(error ?? "")
          )
      }),
      Field(h, {
        key: "ec-field-name",
        props: { described: true, filled: model.name !== "" },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Display name"),
            Input(h, {
              element: field.control(h.input),
              props: { value: model.name },
              onUpdate: ({ value }) => FieldMessage.TypedName({ value })
            }).attrs({ name: "name", autocomplete: "name" }),
            FieldDescription(h, field).children("Shown beside your comments.")
          )
      })
    )
  }
})

// ── Fieldset ───────────────────────────────────────────────────────────────

const FieldsetMessage = UiSchema.TaggedEnum({
  ToggledLocked: { checked: Schema.Boolean },
  TypedCompany: { value: Schema.String },
  TypedTaxId: { value: Schema.String }
})

const FieldsetDemo = Html.component({
  name: "EcFieldsetDemo",
  model: Schema.Struct({ locked: Schema.Boolean, company: Schema.String, taxId: Schema.String }),
  message: FieldsetMessage
}).make({
  init: () => ({ locked: false, company: "Northwind Ltd", taxId: "GB 123 4567 89" }),
  update: {
    ToggledLocked: ($, { checked }) => $.evolve({ locked: checked }),
    TypedCompany: ($, { value }) => $.evolve({ company: value }),
    TypedTaxId: ($, { value }) => $.evolve({ taxId: value })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-90 gap-4").children(
      SwitchLabel(h).children(
        Switch(h, {
          props: { checked: model.locked },
          onToggle: ({ checked }) => FieldsetMessage.ToggledLocked({ checked })
        }),
        "Lock billing details"
      ),
      Fieldset(h, {
        props: { disabled: model.locked },
        view: (fieldset) =>
          FieldsetRoot(h, fieldset, { variant: "card" }).attr("aria-describedby", "ec-fieldset-about").children(
            h.div.children(
              FieldsetLegend(h, fieldset).children("Billing details"),
              FieldsetDescription(h).attr("id", "ec-fieldset-about").children("Printed on every invoice.")
            ),
            Field(h, {
              key: "ec-fieldset-company",
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Company"),
                  Input(h, {
                    element: field.control(h.input),
                    props: { value: model.company },
                    onUpdate: ({ value }) => FieldsetMessage.TypedCompany({ value })
                  }).attrs({ name: "company", autocomplete: "organization" })
                )
            }),
            Field(h, {
              key: "ec-fieldset-tax-id",
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("VAT number"),
                  Input(h, {
                    element: field.control(h.input),
                    props: { value: model.taxId },
                    onUpdate: ({ value }) => FieldsetMessage.TypedTaxId({ value })
                  }).attr("name", "vat")
                )
            })
          )
      })
    )
})

// ── Form ───────────────────────────────────────────────────────────────────

const FormMessage = UiSchema.TaggedEnum({
  TypedEmail: { value: Schema.String },
  Submitted: {}
})

const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const FormDemo = Html.component({
  name: "EcFormDemo",
  model: Schema.Struct({ email: Schema.String, tried: Schema.Boolean, sent: Schema.Boolean }),
  message: FormMessage
}).make({
  init: () => ({ email: "", tried: false, sent: false }),
  update: {
    TypedEmail: ($, { value }) => $.evolve({ email: value, sent: false }),
    Submitted: ($) => $.evolve({ tried: true, sent: validEmail($.model.email) })
  },
  view: (h, model) => {
    const invalid = model.tried && !validEmail(model.email)
    return Form(h, {
      onEmit: () => FormMessage.Submitted(),
      view: (form) =>
        FormRoot(h, form).children(
          Field(h, {
            props: { invalid, described: true, filled: model.email !== "" },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Work email"),
                Input(h, {
                  element: field.control(h.input),
                  props: { value: model.email },
                  onUpdate: ({ value }) => FormMessage.TypedEmail({ value })
                }).attrs({ name: "email", type: "email", autocomplete: "email" }),
                FieldDescription(h, field).children("We send one summary a week."),
                FieldError(h, field)?.children(model.email === "" ? "Enter your email." : "Enter an email like name@example.com.")
              )
          }),
          FormActions(h).children(
            Button(h, { props: { type: "submit" } }).children("Subscribe"),
            FormStatus(h).children(model.sent ? `Subscribed ${model.email}.` : "")
          )
        )
    })
  }
})

// ── Checkbox ───────────────────────────────────────────────────────────────

const CheckboxMessage = UiSchema.TaggedEnum({
  ToggledUpdates: { checked: Schema.Boolean },
  ToggledTerms: { checked: Schema.Boolean }
})

const CheckboxDemo = Html.component({
  name: "EcCheckboxDemo",
  model: Schema.Struct({ updates: Schema.Boolean, terms: Schema.Boolean }),
  message: CheckboxMessage
}).make({
  init: () => ({ updates: true, terms: false }),
  update: {
    ToggledUpdates: ($, { checked }) => $.evolve({ updates: checked }),
    ToggledTerms: ($, { checked }) => $.evolve({ terms: checked })
  },
  view: (h, model) =>
    h.div.class("grid gap-3").children(
      Checkbox(h, {
        key: "ec-checkbox-updates",
        props: { checked: model.updates, name: "updates" },
        onEmit: { Toggled: ({ checked }) => CheckboxMessage.ToggledUpdates({ checked }) },
        view: (checkbox) =>
          CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), "Email me about product updates")
      }),
      Checkbox(h, {
        key: "ec-checkbox-terms",
        props: { checked: model.terms, name: "terms" },
        onEmit: { Toggled: ({ checked }) => CheckboxMessage.ToggledTerms({ checked }) },
        view: (checkbox) =>
          CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), "I accept the terms of service")
      }),
      Checkbox(h, {
        key: "ec-checkbox-locked",
        props: { checked: true, disabled: true },
        view: (checkbox) =>
          CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), "Security alerts (always on)")
      })
    )
})

// ── Checkbox group ─────────────────────────────────────────────────────────

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "reviews", label: "Review requests" }
] as const

const CheckboxGroupMessage = UiSchema.TaggedEnum({ UpdatedTopics: { value: Schema.Array(Schema.String) } })

const CheckboxGroupDemo = Html.component({
  name: "EcCheckboxGroupDemo",
  model: Schema.Struct({ topics: Schema.Array(Schema.String) }),
  message: CheckboxGroupMessage
}).make({
  init: () => ({ topics: ["mentions"] }),
  update: { UpdatedTopics: ($, { value }) => $.evolve({ topics: value }) },
  view: (h, model) =>
    h.div.class("grid gap-2.5").children(
      CheckboxGroupLegend(h).attr("id", "ec-checkbox-group-legend").children("Email me about"),
      CheckboxGroup(h, {
        props: { value: model.topics, allValues: topics.map((topic) => topic.value), name: "topics" },
        onEmit: { Updated: ({ value }) => CheckboxGroupMessage.UpdatedTopics({ value }) },
        view: (group) =>
          CheckboxGroupRoot(h, group).attr("aria-labelledby", "ec-checkbox-group-legend").children(
            CheckboxGroupItem(h).children(
              Checkbox(h, {
                key: "ec-checkbox-group-all",
                props: { parent: true },
                view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox))
              }),
              "All activity"
            ),
            CheckboxGroupMembers(h).children(
              topics.map((topic) =>
                CheckboxGroupItem(h).children(
                  Checkbox(h, {
                    key: `ec-checkbox-group-${topic.value}`,
                    props: { value: topic.value },
                    view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox))
                  }),
                  topic.label
                )
              )
            )
          )
      }),
      h.p.class(muted).attr("aria-live", "polite").children(
        model.topics.length === 0 ? "No emails." : `${model.topics.length} of ${topics.length} chosen.`
      )
    )
})

// ── Radio group ────────────────────────────────────────────────────────────

const plans = [
  { value: "starter", label: "Starter", note: "Free, for one person" },
  { value: "team", label: "Team", note: "£8 a person each month" },
  { value: "enterprise", label: "Enterprise", note: "Talk to sales", disabled: true }
] as const

const RadioGroupMessage = UiSchema.TaggedEnum({ PickedPlan: { value: Schema.String } })

const RadioGroupDemo = Html.component({
  name: "EcRadioGroupDemo",
  model: Schema.Struct({ plan: Schema.NullOr(Schema.String) }),
  message: RadioGroupMessage
}).make({
  init: () => ({ plan: "team" }),
  update: { PickedPlan: ($, { value }) => $.evolve({ plan: value }) },
  view: (h, model) =>
    h.div.class("grid gap-2.5").children(
      RadioGroupLegend(h).attr("id", "ec-radio-group-legend").children("Plan"),
      RadioGroup(h, {
        props: {
          value: model.plan,
          name: "plan",
          items: plans.map((plan) => ({ value: plan.value, ...("disabled" in plan ? { disabled: plan.disabled } : {}) }))
        },
        onEmit: { Picked: ({ value }) => RadioGroupMessage.PickedPlan({ value }) },
        view: (group) =>
          RadioGroupRoot(h, group).attr("aria-labelledby", "ec-radio-group-legend").children(
            plans.map((plan) =>
              RadioGroupLabel(h).children(
                RadioGroupRadio(h, group, { value: plan.value }).children(RadioGroupIndicator(h, group, { value: plan.value })),
                h.span.children(plan.label, h.span.class("ml-1.5 text-muted-foreground").children(plan.note))
              )
            )
          )
      })
    )
})

// ── Switch ─────────────────────────────────────────────────────────────────

const SwitchMessage = UiSchema.TaggedEnum({
  ToggledWifi: { checked: Schema.Boolean },
  ToggledBluetooth: { checked: Schema.Boolean }
})

const SwitchDemo = Html.component({
  name: "EcSwitchDemo",
  model: Schema.Struct({ wifi: Schema.Boolean, bluetooth: Schema.Boolean }),
  message: SwitchMessage
}).make({
  init: () => ({ wifi: true, bluetooth: false }),
  update: {
    ToggledWifi: ($, { checked }) => $.evolve({ wifi: checked }),
    ToggledBluetooth: ($, { checked }) => $.evolve({ bluetooth: checked })
  },
  view: (h, model) =>
    h.div.class("grid gap-3.5").children(
      SwitchLabel(h).children(
        Switch(h, { props: { checked: model.wifi, name: "wifi" }, onToggle: ({ checked }) => SwitchMessage.ToggledWifi({ checked }) }),
        "Wi-Fi"
      ),
      SwitchLabel(h).children(
        Switch(h, {
          props: { checked: model.bluetooth, name: "bluetooth" },
          onToggle: ({ checked }) => SwitchMessage.ToggledBluetooth({ checked })
        }),
        "Bluetooth"
      ),
      SwitchLabel(h).children(Switch(h, { size: "sm", props: { checked: false, disabled: true } }), "Hotspot (needs a SIM)")
    )
})

// ── Toggle ─────────────────────────────────────────────────────────────────

const styles = [
  { value: "bold", label: "Bold", glyph: "B", class: "font-bold" },
  { value: "italic", label: "Italic", glyph: "I", class: "font-serif italic" },
  { value: "underline", label: "Underline", glyph: "U", class: "underline underline-offset-2" }
] as const

const ToggleMessage = UiSchema.TaggedEnum({
  ToggledStyle: { value: Schema.String, pressed: Schema.Boolean },
  ToggledPinned: { pressed: Schema.Boolean }
})

const ToggleDemo = Html.component({
  name: "EcToggleDemo",
  model: Schema.Struct({ styles: Schema.Array(Schema.String), pinned: Schema.Boolean }),
  message: ToggleMessage
}).make({
  init: () => ({ styles: ["bold"], pinned: false }),
  update: {
    ToggledStyle: ($, { value, pressed }) =>
      $.evolve({ styles: pressed ? [...$.model.styles, value] : $.model.styles.filter((each) => each !== value) }),
    ToggledPinned: ($, { pressed }) => $.evolve({ pinned: pressed })
  },
  view: (h, model) =>
    h.div.class("flex flex-wrap items-center gap-4").children(
      h.div.class("flex items-center gap-1").children(
        styles.map((style) =>
          Toggle(h, {
            props: { pressed: model.styles.includes(style.value) },
            onToggle: ({ pressed }) => ToggleMessage.ToggledStyle({ value: style.value, pressed })
          })
            .attr("aria-label", style.label)
            .children(h.span.class(style.class).attr("aria-hidden", "true").children(style.glyph))
        )
      ),
      Toggle(h, {
        variant: "outline",
        props: { pressed: model.pinned },
        onToggle: ({ pressed }) => ToggleMessage.ToggledPinned({ pressed })
      }).children(icon(h, icons.pin), "Pin to sidebar")
    )
})

// ── Toggle group ───────────────────────────────────────────────────────────

const alignments = [
  { value: "left", label: "Align left", d: icons.alignLeft },
  { value: "center", label: "Align centre", d: icons.alignCenter },
  { value: "right", label: "Align right", d: icons.alignRight }
] as const

const views = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" }
] as const

const ToggleGroupMessage = UiSchema.TaggedEnum({
  ToggledAlign: { value: Schema.Array(Schema.String) },
  ToggledStyles: { value: Schema.Array(Schema.String) },
  ToggledView: { value: Schema.Array(Schema.String) }
})

const ToggleGroupDemo = Html.component({
  name: "EcToggleGroupDemo",
  model: Schema.Struct({
    align: Schema.Array(Schema.String),
    styles: Schema.Array(Schema.String),
    view: Schema.Array(Schema.String)
  }),
  message: ToggleGroupMessage
}).make({
  init: () => ({ align: ["left"], styles: ["italic"], view: ["week"] }),
  update: {
    ToggledAlign: ($, { value }) => $.evolve({ align: value }),
    ToggledStyles: ($, { value }) => $.evolve({ styles: value }),
    ToggledView: ($, { value }) => $.evolve({ view: value })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-4").children(
      h.div.class("flex flex-wrap items-center gap-3").children(
        ToggleGroup(h, {
          key: "ec-toggle-group-align",
          props: { value: model.align, items: alignments.map(({ value }) => ({ value })) },
          onEmit: ({ value }) => ToggleGroupMessage.ToggledAlign({ value }),
          view: (group) =>
            ToggleGroupRoot(h, group).attr("aria-label", "Text alignment").children(
              alignments.map((alignment) =>
                ToggleGroupItem(h, group, { value: alignment.value })
                  .attr("aria-label", alignment.label)
                  .children(icon(h, alignment.d))
              )
            )
        }),
        ToggleGroup(h, {
          key: "ec-toggle-group-styles",
          props: { value: model.styles, items: styles.map(({ value }) => ({ value })), multiple: true },
          onEmit: ({ value }) => ToggleGroupMessage.ToggledStyles({ value }),
          view: (group) =>
            ToggleGroupRoot(h, group).attr("aria-label", "Text style").children(
              styles.map((style) =>
                ToggleGroupItem(h, group, { value: style.value })
                  .attr("aria-label", style.label)
                  .children(h.span.class(style.class).attr("aria-hidden", "true").children(style.glyph))
              )
            )
        })
      ),
      ToggleGroup(h, {
        key: "ec-toggle-group-view",
        props: { value: model.view, items: views.map(({ value }) => ({ value })) },
        onEmit: ({ value }) => ToggleGroupMessage.ToggledView({ value }),
        view: (group) =>
          ToggleGroupRoot(h, group, { variant: "outline", size: "sm" }).attr("aria-label", "Calendar view").children(
            views.map((view) => ToggleGroupItem(h, group, { variant: "outline", size: "sm", value: view.value, class: "px-3" }).children(view.label))
          )
      })
    )
})

// ── Slider ─────────────────────────────────────────────────────────────────

const SliderMessage = UiSchema.TaggedEnum({
  MovedVolume: { value: Schema.Number },
  MovedPrice: { value: Schema.Array(Schema.Number) }
})

const asNumber = (value: number | ReadonlyArray<number>): number => typeof value === "number" ? value : value[0] ?? 0
const asRange = (value: number | ReadonlyArray<number>): ReadonlyArray<number> => typeof value === "number" ? [value] : value

const SliderDemo = Html.component({
  name: "EcSliderDemo",
  model: Schema.Struct({ volume: Schema.Number, price: Schema.Array(Schema.Number) }),
  message: SliderMessage
}).make({
  init: () => ({ volume: 60, price: [20, 120] }),
  update: {
    MovedVolume: ($, { value }) => $.evolve({ volume: value }),
    MovedPrice: ($, { value }) => $.evolve({ price: value })
  },
  view: (h, model) => {
    const low = model.price[0] ?? 0
    const high = model.price[1] ?? 0
    return h.div.class("grid w-full max-w-80 gap-6").children(
      Slider(h, {
        key: "ec-slider-volume",
        props: { value: model.volume, min: 0, max: 100, step: 1 },
        onEmit: {
          Moved: ({ value }) => SliderMessage.MovedVolume({ value: asNumber(value) }),
          Committed: () => undefined
        },
        view: (slider) =>
          SliderRoot(h, slider).children(
            SliderHeader(h, slider).children(
              SliderLabel(h).attr("for", "ec-slider-volume-input").children("Volume"),
              SliderValue(h, slider).children(`${model.volume}%`)
            ),
            SliderControl(h, slider).children(
              SliderTrack(h, slider).children(
                SliderIndicator(h, slider),
                SliderThumb(h, slider, { input: h.input.attrs({ id: "ec-slider-volume-input", name: "volume" }) })
              )
            )
          )
      }),
      Slider(h, {
        key: "ec-slider-price",
        props: { value: model.price, min: 0, max: 200, step: 5, minStepsBetweenValues: 2 },
        onEmit: {
          Moved: ({ value }) => SliderMessage.MovedPrice({ value: asRange(value) }),
          Committed: () => undefined
        },
        view: (slider) =>
          SliderRoot(h, slider).attr("aria-labelledby", "ec-slider-price-label").children(
            SliderHeader(h, slider).children(
              h.span.class("text-[13px] font-medium").attr("id", "ec-slider-price-label").children("Price per night"),
              SliderValue(h, slider).children(`£${low} to £${high}`)
            ),
            SliderControl(h, slider).children(
              SliderTrack(h, slider).children(
                SliderIndicator(h, slider),
                SliderThumb(h, slider, { index: 0, input: h.input.attrs({ name: "min-price", "aria-label": "Lowest price" }) }),
                SliderThumb(h, slider, { index: 1, input: h.input.attrs({ name: "max-price", "aria-label": "Highest price" }) })
              )
            )
          )
      })
    )
  }
})

// ── Rating ─────────────────────────────────────────────────────────────────

const ratingWords = ["Poor", "Fair", "Good", "Very good", "Excellent"] as const

const RatingMessage = UiSchema.TaggedEnum({ Rated: { value: Schema.String } })

const RatingDemo = Html.component({
  name: "EcRatingDemo",
  model: Schema.Struct({ rating: Schema.NullOr(Schema.Number) }),
  message: RatingMessage
}).make({
  init: () => ({ rating: 4 }),
  update: { Rated: ($, { value }) => $.evolve({ rating: Number(value) }) },
  view: (h, model) =>
    h.div.class("grid gap-5").children(
      h.div.class("grid gap-1.5").children(
        h.div.class("text-[13px] font-medium").attr("id", "ec-rating-label").children("Rate this article"),
        h.div.class("flex items-center").children(
          RadioGroup(h, {
            props: { value: model.rating === null ? null : String(model.rating), items: ratingItems(), name: "rating" },
            onEmit: { Picked: ({ value }) => RatingMessage.Rated({ value }) },
            view: (group) =>
              RatingRoot(h, group).attr("aria-labelledby", "ec-rating-label").children(
                ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: model.rating }))
              )
          }),
          RatingLabel(h).attr("aria-hidden", "true").children(
            model.rating === null ? "Not rated" : ratingWords[model.rating - 1] ?? ""
          )
        )
      ),
      h.div.class("flex items-center").children(
        RatingDisplay(h, { value: 4.5, size: "sm" }),
        RatingLabel(h).children("4.5 from 128 reviews")
      )
    )
})

// ── The entries ────────────────────────────────────────────────────────────

const entry = <Msg>(fields: Omit<Entry<Msg>, "source" | "group">): Entry<Msg> => ({
  ...fields,
  source: "kit",
  group: "editing"
})

export const formEntries = <Msg>(h: Html.H<Msg>): ReadonlyArray<Entry<Msg>> => [
  entry({
    name: "button",
    title: "Button",
    about: "Runs one action when pressed with a click, Enter or Space; a loading button stays focusable so screen readers keep their place.",
    children: [
      h.div.class("flex flex-wrap items-center gap-2").children(
        Button(h).children("Save changes"),
        Button(h, { variant: "outline" }).children("Cancel"),
        Button(h, { variant: "secondary" }).children("Duplicate"),
        Button(h, { variant: "ghost" }).children("Skip"),
        Button(h, { variant: "destructive" }).children("Delete project")
      ),
      h.div.class("flex flex-wrap items-center gap-2").children(
        Button(h, { size: "sm", variant: "brand" }).children("Invite"),
        Button(h, { size: "lg" }).children("Get started"),
        Button(h, { size: "icon", variant: "outline" }).attr("aria-label", "Search").children(icon(h, icons.search)),
        Button(h, { loading: true }).children("Saving…"),
        Button(h, { variant: "link" }).children("Learn more")
      )
    ]
  }),
  entry({
    name: "button-group",
    title: "Button group",
    about: "Two or more buttons joined into one control, which screen readers hear as a named group.",
    children: [
      h.div.class("grid justify-items-start gap-4").children(
        ButtonGroup(h, { label: "Message actions" }).children(
          Button(h, { variant: "outline" }).children("Archive"),
          Button(h, { variant: "outline" }).children("Report"),
          Button(h, { variant: "outline" }).children("Snooze")
        ),
        ButtonGroup(h, { label: "Pages" }).children(
          Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Previous page").children(icon(h, icons.chevronLeft)),
          ButtonGroupText(h).children("Page 2 of 8"),
          Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Next page").children(icon(h, icons.chevronRight))
        ),
        ButtonGroup(h, { label: "Publish" }).children(
          Button(h).children("Publish"),
          ButtonGroupSeparator(h, { class: "bg-primary-foreground/25" }),
          Button(h, { size: "icon" }).attr("aria-label", "More ways to publish").children(icon(h, icons.chevronDown))
        )
      )
    ]
  }),
  entry({
    name: "input",
    title: "Input",
    about: "A one-line text box named by its label, with room for an icon or a fixed part such as a protocol beside it.",
    children: [InputDemo(h, { key: "ec-input-demo" })]
  }),
  entry({
    name: "textarea",
    title: "Textarea",
    about: "A text box for a few lines, whose label and hint are read out when it takes focus.",
    children: [TextareaDemo(h, { key: "ec-textarea-demo" })]
  }),
  entry({
    name: "field",
    title: "Field",
    about: "A control with its label, hint and error tied to it, so screen readers hear all three and the error is announced.",
    children: [FieldDemo(h, { key: "ec-field-demo" })]
  }),
  entry({
    name: "fieldset",
    title: "Fieldset",
    about: "Several fields under one legend that screen readers announce, and that can all be disabled at once.",
    children: [FieldsetDemo(h, { key: "ec-fieldset-demo" })]
  }),
  entry({
    name: "form",
    title: "Form",
    about: "A form that moves focus to the first field with an error after a submit, so keyboard and screen reader users land on it.",
    children: [FormDemo(h, { key: "ec-form-demo" })]
  }),
  entry({
    name: "checkbox",
    title: "Checkbox",
    about: "A box that is ticked or not; Space or a click on its label toggles it.",
    children: [CheckboxDemo(h, { key: "ec-checkbox-demo" })]
  }),
  entry({
    name: "checkbox-group",
    title: "Checkbox group",
    about: "A named set of checkboxes, with a parent box that ticks them all and shows as mixed when only some are.",
    children: [CheckboxGroupDemo(h, { key: "ec-checkbox-group-demo" })]
  }),
  entry({
    name: "radio-group",
    title: "Radio group",
    about: "One choice from a short list; it is one Tab stop, and the arrow keys move and pick.",
    children: [RadioGroupDemo(h, { key: "ec-radio-group-demo" })]
  }),
  entry({
    name: "switch",
    title: "Switch",
    about: "A setting that is on or off and takes effect at once; screen readers hear it as a switch.",
    children: [SwitchDemo(h, { key: "ec-switch-demo" })]
  }),
  entry({
    name: "toggle",
    title: "Toggle",
    about: "A button that stays pressed or not, such as Bold, and tells screen readers which.",
    children: [ToggleDemo(h, { key: "ec-toggle-demo" })]
  }),
  entry({
    name: "toggle-group",
    title: "Toggle group",
    about: "A row of toggles that share one value; it is one Tab stop, and the arrow keys move between them.",
    children: [ToggleGroupDemo(h, { key: "ec-toggle-group-demo" })]
  }),
  entry({
    name: "slider",
    title: "Slider",
    about: "Picks a number, or a range, by dragging or with the arrow keys, Page Up, Page Down, Home and End.",
    children: [SliderDemo(h, { key: "ec-slider-demo" })]
  }),
  entry({
    name: "rating",
    title: "Rating",
    about: "Stars to give a score, built as a radio group so the arrow keys pick one, or to show an average.",
    children: [RatingDemo(h, { key: "ec-rating-demo" })]
  }),
  entry({
    name: "kbd",
    title: "Kbd",
    about: "A key on the keyboard, drawn as a key, for shortcuts in help text and menus.",
    children: [
      h.p.class("m-0 text-[13px]").children("Press ", KbdGroup(h, ["Ctrl", "K"]), " to open the command palette."),
      h.dl.class("m-0 grid w-full max-w-64 grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-[13px]").children(
        [
          { action: "Save", keys: ["Ctrl", "S"] },
          { action: "Find in page", keys: ["Ctrl", "F"] },
          { action: "Close the dialog", keys: ["Esc"] }
        ].flatMap(({ action, keys }) => [
          h.dt.class("text-muted-foreground").children(action),
          h.dd.class("m-0").children(keys.length === 1 ? Kbd(h).children(keys[0] ?? "") : KbdGroup(h, keys))
        ])
      )
    ]
  })
]
