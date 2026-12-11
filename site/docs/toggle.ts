import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A button that stays pressed until pressed again, such as Bold or Italic in a text toolbar.",
    "Turning a view option on or off with an icon, such as showing a grid or pinning a panel.",
    "A single on or off choice that sits among other buttons, where a switch would look out of place."
  ],
  whenNotToUse: [
    { text: "Several related toggles, or picking one of a few, such as text alignment.", instead: "toggle-group" },
    { text: "A setting with an on and off state that reads as a setting, such as notifications.", instead: "switch" },
    { text: "An action that happens once, such as Save.", instead: "button" },
    { text: "A yes or no in a form.", instead: "checkbox" }
  ],
  usage: `
import { Toggle } from "#ui/toggle"

// In the model: \`bold: Schema.Boolean\`.
// In the messages: \`BoldToggled: { pressed: Schema.Boolean }\`.
Toggle(h, {
  props: { pressed: model.bold },
  onToggle: ({ pressed }) => Msg.BoldToggled({ pressed })
})
  .attr("aria-label", "Bold")
  .children(boldIcon)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the toggle. A disabled toggle is skipped." },
    { keys: ["Space"], action: "Presses or releases it. `Enter` does the same. The toggle is a native button, so these come from the browser." }
  ],
  accessibility: [
    "It's a `<button>` with `aria-pressed`, so a screen reader says \"Bold, toggle button, not pressed\" and then \"pressed\".",
    "Name it with text inside or an `aria-label`. An icon alone has no name.",
    "Keep the name the same in both states, such as \"Bold\", not \"Make bold\" and \"Remove bold\": `aria-pressed` already says which state it's in.",
    "Pressed is shown by a soft brand background and text colour. An SVG inside with a `data-fill` attribute also fills in when pressed, which adds a cue that isn't colour.",
    "Keyboard focus shows the theme's 2px focus outline.",
    "A disabled toggle is dimmed to 50% and leaves the Tab order."
  ],
  motion: "The background and text colour change over 150ms on hover and when pressed. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes the change instant.",
  responsive: "It's 34px tall and at least 34px wide by default, 28px at `size: \"sm\"` and 40px at `lg`. On touch screens, prefer the default or `lg`. Its text doesn't wrap.",
  aiNotes: [
    "`props.pressed` is required and lives in your model. Store what `onToggle` reports.",
    "An icon-only toggle needs an `aria-label`.",
    "Don't change the label between states.",
    "To share the button with another part, such as a tooltip's trigger, pass it as `element`.",
    "For a kit part that sets `data-pressed`, use `toggleVariants()` as its class instead.",
    "Use `toggle-group` for several toggles that belong together."
  ],
  related: ["toggle-group", "switch", "button", "toolbar", "checkbox"],
  options: {
    Toggle: {
      variant: "`default` has no visible border or background until hovered or pressed. `outline` has a border and a shadow, for a toggle that stands alone.",
      size: "The height and text size: `sm` is 28px with 12px text, `default` 34px with 13px text, `lg` 40px with 14px text.",
      element: "The `<button>` to draw on, to share it with another part such as a tooltip's trigger. `h.button` by default.",
      props: "`pressed`, which lives in your model, and `disabled`.",
      onToggle: "The message to send with the new `pressed` when the toggle is pressed."
    }
  }
} satisfies Doc
