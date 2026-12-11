import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Running one action on the current page when pressed, such as Save, Delete or Invite.",
    "Submitting a form, with `props: { type: \"submit\" }`.",
    "An action that takes a while, where the button should show it is busy and stay where focus is."
  ],
  whenNotToUse: [
    { text: "Going to another page or address. Use a link, styled with `buttonVariants` if it must look like a button." },
    { text: "Turning one thing on or off, where the button stays pressed.", instead: "toggle" },
    { text: "Several related actions shown as one joined control.", instead: "button-group" },
    { text: "A list of actions behind one control.", instead: "menu" },
    { text: "Copying text to the clipboard with feedback.", instead: "copy-button" }
  ],
  usage: `
import { Button } from "#ui/button"

// In the model: \`saving: Schema.Boolean\`.
// In the messages: \`PressedSave: {}\`.
Button(h, {
  variant: "default",
  loading: model.saving,
  onPress: Msg.PressedSave()
}).children(model.saving ? "Saving…" : "Save")`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the button. A disabled button is skipped, unless it is `loading` or has `focusableWhenDisabled`." },
    { keys: ["Enter"], action: "Presses the button, sending `onPress`. A disabled or loading button sends nothing." },
    { keys: ["Space"], action: "Presses the button, as `Enter` does." }
  ],
  accessibility: [
    "It is a native `button` with `type=\"button\"` unless `props.type` says otherwise, so it never submits a form by accident. A screen reader says its text and \"button\".",
    "An icon-only button (`size: \"icon\"` or `\"icon-sm\"`) has no text: give it an `aria-label`, such as \"Search\".",
    "`disabled` sets the native `disabled` attribute, so the button leaves the Tab order. With `focusableWhenDisabled` or `loading`, it sets `aria-disabled=\"true\"` instead, stays focusable and cancels its clicks.",
    "`loading` draws a spinning ring before the label, but adds nothing a screen reader hears. Change the label, as in the example, and announce progress in a `role=\"status\"` element that is on the page before saving starts.",
    "A disabled button dims to 50% opacity. Say why it's disabled in nearby text.",
    "Focus shows the theme's 2px ring outline, offset by 2px, in every variant.",
    "The `link` variant underlines on hover only. Use it for low-weight actions beside other text, not as the only action in a form."
  ],
  motion: "Its background, border and text colour change over 150ms on hover, and it drops by 1px while pressed. While `loading`, the spinner turns continuously. With `prefers-reduced-motion: reduce`, Fibre UI's base styles cut transitions and animations to near zero, so colours change at once and the spinner stops turning.",
  responsive: "It never wraps its label, so keep labels short. It is 34px tall by default, 28px at `size: \"sm\"` and 40px at `\"lg\"`; icon buttons are square at 34px or 28px. On touch screens, prefer the default or `lg` size, and leave space between buttons.",
  aiNotes: [
    "Pass the press as `onPress`, a message value. Don't chain `.on(\"click\", ...)`: with `onPress` or a focusable disabled state, the kit throws at render.",
    "Chain the label with `.children(...)`. Set `type` through `props`, as `props: { type: \"submit\" }`; a `type` attribute chained on the button is overwritten.",
    "Use `loading` for a pending action rather than `props.disabled`, so focus stays on the button. In `update`, still ignore a second submit while saving.",
    "Don't use a button for navigation: use `h.a` with `buttonVariants({ variant })` for a link that looks like a button.",
    "Use one `default` (primary) button per area. Use `destructive` only for the action that deletes or can't be undone."
  ],
  related: ["button-group", "toggle", "copy-button", "menu"],
  options: {
    Button: {
      variant: "Its look: `default` (primary), `secondary`, `outline`, `ghost`, `brand`, `destructive` or `link`. `default` when left out.",
      size: "Its size: `default` (34px tall), `sm` (28px), `lg` (40px), or the square `icon` and `icon-sm`. `default` when left out.",
      loading: "Shows a spinner and disables the button while keeping it focusable, with `aria-disabled`. It sends no `onPress` until it is `false` again.",
      element: "The `<button>` builder to use, from another part such as a tooltip trigger, so both share one element. `h.button` when left out.",
      props: "The kit's button props: `disabled`, `focusableWhenDisabled`, and `type` (`\"button\"` by default, or `\"submit\"` or `\"reset\"`).",
      onPress: "The message a press sends, with a click, `Enter` or `Space`. Nothing is sent while the button is disabled or loading."
    }
  }
} satisfies Doc
