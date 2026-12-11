import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing that something is loading or saving, where you can't say how long it will take.",
    "Inside a button while its action runs, beside text such as \"Saving\".",
    "A short wait in a small space, such as a row or a search field, while results load."
  ],
  whenNotToUse: [
    { text: "A wait where you know how far along it is, such as an upload.", instead: "progress" },
    { text: "Content whose shape you know while it loads, such as a list of cards.", instead: "skeleton" },
    { text: "Waiting for the first words of an AI reply.", instead: "shimmer" },
    { text: "A button that is loading. Use the button's own `loading` option, which keeps it focusable.", instead: "button" }
  ],
  usage: `
import { Spinner } from "#ui/spinner"

// In the model: \`loading: Schema.Boolean\`.
model.loading ? Spinner(h, { label: "Loading invoices" }) : h.ul.children(/* the invoices */)

// Beside text that already says it:
h.span.children(Spinner(h, { size: "xs", decorative: true }), "Saving")`,
  keyboard: [],
  accessibility: [
    "By default it's a `<span>` with `role=\"status\"` and `aria-label` set to `label`, \"Loading\" by default. Name what is loading, such as \"Loading invoices\".",
    "Its name is an `aria-label`, not text inside it, and a live region announces changes to its text. So screen readers may not announce the spinner as it appears. For a wait that matters, also put a sentence in a live region the page already has, or set `aria-busy=\"true\"` on the region that is loading.",
    "With `decorative: true` it is `aria-hidden=\"true\"` and has no role. Use that when text beside it already says what is happening, so it isn't read twice.",
    "It takes no keys and isn't focusable.",
    "The ring is drawn in the current text colour, with its track at 20% of it. Shape and movement say it's busy, not colour alone. `muted` is the faintest; keep it on a plain background."
  ],
  motion: "The ring turns once a second, for as long as it's shown. With `prefers-reduced-motion: reduce`, its own class slows it to one turn every 1.5s, but Fibre's base styles cut every animation to 0.01ms and win, so the ring no longer turns smoothly. Remove it as soon as the wait ends.",
  responsive: "It's an inline box that sits on the text's middle. It is 12px at `size: \"xs\"`, 14px at `sm`, 16px by default, 24px at `lg` and 32px at `xl`. It doesn't change with the screen size.",
  aiNotes: [
    "No option is required. Pass `label` with what is loading, or `decorative: true` when text beside it says so. Never both.",
    "Don't leave a spinner in the page when loading is done: take it out of the view.",
    "Don't put one inside a `Button` by hand. Use `Button`'s `loading` option.",
    "Use `spinnerVariants` only to make another element turn like a spinner. It adds no role or name."
  ],
  related: ["progress", "skeleton", "shimmer", "button"],
  options: {
    Spinner: {
      variant: "The ring's colour: `default` follows the text colour, `brand` uses the brand colour, and `muted` the muted text colour. `default` when left out.",
      size: "The ring's size: `xs` (12px), `sm` (14px), `default` (16px), `lg` (24px) or `xl` (32px). `default` when left out.",
      label: "What is loading, as the status's accessible name, such as \"Loading invoices\". \"Loading\" when left out. Ignored with `decorative`.",
      decorative: "Hides the spinner from assistive technology, for when text beside it already says what is happening."
    }
  }
} satisfies Doc
