import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A single line of text, such as a name, an email address or a URL.",
    "A text field with something fixed beside it, such as `https://` or a currency, with `InputGroup` and `InputAddon`.",
    "A text field with a leading icon or a small button inside it, with `InputIcon` or `InputAction`."
  ],
  whenNotToUse: [
    { text: "Several lines of text.", instead: "textarea" },
    { text: "A number people step up and down.", instead: "number-field" },
    { text: "A password, with a button to show it.", instead: "password-input" },
    { text: "A search box with a clear button.", instead: "search-input" },
    { text: "A date or a time.", instead: "date-field" },
    { text: "Picking from a known list of values.", instead: "select" }
  ],
  usage: `
import { Input } from "#ui/input"

// In the model: \`email: Schema.String\`.
// In the messages: \`EmailTyped: { value: Schema.String }\`.
h.div.class("grid gap-1.5").children(
  h.label.attr("for", "email").children("Email"),
  Input(h, {
    props: { value: model.email },
    onUpdate: ({ value }) => Msg.EmailTyped({ value })
  }).attrs({ id: "email", type: "email", name: "email", autocomplete: "email" })
)`,
  keyboard: [],
  accessibility: [
    "It's a native `<input>`. The browser handles typing, selection and Tab; the component adds no keys of its own.",
    "It has no name of its own. Label it with a `<label for>`, an `aria-label`, or a `Field`, which also adds a hint and an error. A placeholder is not a label.",
    "An input with `aria-invalid=\"true\"`, which a `Field` sets, gets a red border. Show the reason in words too, with `FieldError`, so it doesn't rely on colour.",
    "`InputIcon` is hidden from screen readers. The label must say what the field is for, not the icon.",
    "`InputAddon` text, such as `https://`, sits outside the input and isn't read with it. Put it in the label or point `aria-describedby` at it if it matters.",
    "`InputAction` is a native button with only an icon. Chain an `aria-label`, such as \"Show password\".",
    "A disabled input is dimmed to 50%, skipped by Tab and left out of the form's submission. A `readonly` one gets a muted background and stays focusable.",
    "Focus shows as a ring and a border in the ring colour. In an `InputGroup`, the ring goes round the whole group."
  ],
  motion: "The border and the focus ring change over 150ms. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes the change instant.",
  responsive: "It fills its container's width. It is 34px tall by default, 28px at `size: \"sm\"` and 40px at `lg`; on touch screens, prefer the default or `lg`. The text is 13px, or 12px and 14px at the other sizes, which is under 16px, so iOS Safari zooms the page when it takes focus. Set `type` and `inputmode` so phones show the right keyboard, such as `type: \"email\"`.",
  aiNotes: [
    "`props.value` is required and lives in your model. Store what `onUpdate` reports and pass it back: the input is controlled.",
    "Chain native attributes with `.attrs(...)`: `id`, `name`, `type`, `autocomplete`, `placeholder`.",
    "Inside a `Field`, pass `element: field.control(h.input)`, not a separate `id`.",
    "Use `props.disabled`, not a chained `disabled` attribute, so the styles and the kit agree.",
    "In an `InputGroup`, put the `Input` directly inside the group: the group draws the border and the input drops its own.",
    "For a textarea or a native select that should look the same, use `inputVariants()` as its class."
  ],
  related: ["field", "textarea", "password-input", "search-input", "number-field", "form"],
  options: {
    Input: {
      size: "The height and text size: `sm` is 28px with 12px text, `default` 34px with 13px text, `lg` 40px with 14px text.",
      element: "The `<input>` to draw on, such as `field.control(h.input)` inside a `Field`. `h.input` by default.",
      props: "`value`, the text it shows, and `disabled`. The value lives in your model.",
      onUpdate: "The message to send with the new `value` on each edit. Leave it out only for an input nobody edits, such as a disabled one."
    }
  }
} satisfies Doc
