import type { Doc } from "../doc.ts"

// The parts that take a toast list its fields as their options.
const toastFields = {
  transitionStatus: "Where the toast is in its life: `\"starting\"` until it's first measured, `\"ending\"` while it leaves, and `undefined` in between. Set by the provider.",
  limited: "`true` while the toast is past the provider's `limit`: it's hidden and `inert` until newer ones close. Set by the provider.",
  id: "The toast's id, picked by the sender in `RequestedAdd`, so a later `RequestedUpdate` or `RequestedClose` can name it.",
  title: "The toast's main line, and its accessible name.",
  description: "A line under the title, and the toast's accessible description.",
  type: "Any string, set as `data-type`. `ToastIcon` draws an icon for `\"success\"`, `\"error\"`, `\"warning\"` and `\"info\"`, and a spinner for `\"loading\"`, which never times out.",
  timeout: "Milliseconds before the toast closes on its own. The provider's, 5000 by default, when left out; `0` keeps it until it's closed.",
  priority: "`\"low\"` (the default) is announced when the screen reader is idle. `\"high\"` is announced at once and makes the toast an `alertdialog`."
}

export default {
  whenToUse: [
    "Confirming that something worked when the result isn't otherwise visible, such as \"Draft saved\".",
    "Reporting that background work failed, with a short reason and what to do next.",
    "Showing that slow work is in progress and then its result, as one toast that changes from `\"loading\"` to done.",
    "An undo for an action that has already happened, with `ToastAction`."
  ],
  whenNotToUse: [
    { text: "An error people must fix before going on, such as a form field. Show it next to the field.", instead: "field" },
    { text: "A message that must stay until it's dealt with, about the whole page or account.", instead: "banner" },
    { text: "A message inside a section of the page.", instead: "alert" },
    { text: "A question people must answer.", instead: "alert-dialog" },
    { text: "Feedback next to the control that caused it, such as \"Copied\".", instead: "tooltip" }
  ],
  usage: `
import { ToastProvider } from "effect/ui/kit"
import { Toaster } from "#ui/toast"

// Once, around the app: the provider keeps the list of toasts.
ToastProvider(h, {
  view: (toastProvider) => h.div.children(App(h, { key: "app" }), Toaster(h, toastProvider))
})

// In any update below it: ask the provider for a toast.
// In the messages: \`ClickedSave: {}\`.
ClickedSave: ($) =>
  $.send(ToastProvider, {
    _tag: "RequestedAdd",
    toast: { id: "draft-saved", title: "Draft saved", description: "Nobody else can see it yet.", type: "success" }
  })`,
  keyboard: [
    { keys: ["F6"], action: "Moves focus into the stack of toasts while there is one, and back to the page." },
    { keys: ["Tab"], action: "Inside the stack, moves through each toast and its buttons." },
    { keys: ["Shift+Tab"], action: "Inside the stack, moves back. On the stack itself, returns focus to the page." },
    { keys: ["Escape"], action: "Closes the focused toast. On the stack itself, returns focus to the page." },
    { keys: ["Enter", "Space"], action: "Press the focused toast's action or close button." }
  ],
  accessibility: [
    "The stack is a `region` named \"Notifications\" and a polite live region, so a screen reader reads a new toast when it's idle.",
    "A toast with `priority: \"high\"` is read at once from an assertive live region, and is an `alertdialog`. Keep it for failures people need to know about now.",
    "Each toast is a `dialog` named by its title and described by its description. It's focusable, and when a focused toast closes, focus moves to the next toast or back to the page.",
    "Timers pause while the pointer or keyboard focus is on the stack, while it's tapped, and while the window doesn't have focus, so people get time to read and act.",
    "The icon is hidden from screen readers. Each type has its own shape as well as colour (a tick or a cross in a circle, a triangle, an \"i\", a spinner), and the title says what happened, so the meaning doesn't rest on colour.",
    "Don't put the only way to do something in a toast. A toast may close before people reach it: an undo should also be available elsewhere.",
    "The close button is named \"Close\" and is 24px square, the minimum target size, around a 14px cross. A loading toast has none in `Toaster`: it closes when its work ends."
  ],
  motion: "A new toast slides 24px in from the stack's edge and fades in, and a closing one shrinks to 95% and fades out, over the theme's fast duration (150ms by default). A toast past the provider's `limit` is hidden until newer ones close. The loading spinner turns continuously. With `prefers-reduced-motion: reduce`, the toasts have `motion-reduce:transition-none` and the spinner `motion-reduce:animate-none`, so nothing slides and the spinner stands still.",
  responsive: "The stack is 356px wide, and never more than the screen's width less 2rem, so it fits a phone. The toasts are listed with 8px between them, the newest nearest the edge, and the stack scrolls when they are taller than the screen less 2rem, as at 400% zoom. It sits in the bottom right corner by default; `position` moves it to another corner or the centre of the top or bottom edge. On touch screens a tap on the stack pauses the timers until a tap elsewhere.",
  aiNotes: [
    "Draw one `ToastProvider` around the app and one `Toaster` inside its `view`. Post toasts with `$.send(ToastProvider, { _tag: \"RequestedAdd\", toast })` from any update below it.",
    "Every toast needs an `id`, built from your data, such as `save-${note.id}`. Reusing an `id` replaces the toast that has it.",
    "For slow work, add the toast with `type: \"loading\"`, then send `RequestedUpdate` with the same `id` and the result. A loading toast has no close button and never times out.",
    "Keep titles to a few words and descriptions to one sentence. The toast closes after 5 seconds by default.",
    "Use `priority: \"high\"` only for failures. It interrupts the screen reader.",
    "Code outside the component tree, such as an Effect service, posts toasts through the kit's `Toaster` service, not `$.send`.",
    "Compose `ToastViewport`, `Toast`, `ToastContent` and the other parts yourself only when a toast needs other content, such as a `ToastAction`. `ToastTitle`, `ToastDescription`, `ToastIcon` and `ToastClose` draw their own content from the toast: don't add children to them.",
    "Use `labels` on `Toaster` (or `ToastViewport` and `ToastClose`) to translate the stack's name and the close button's; it replaces `toastLabels` key by key. The toasts' own titles and descriptions are yours to translate."
  ],
  related: ["alert", "banner", "tooltip", "alert-dialog", "run-notice"],
  options: {
    Toast: toastFields,
    ToastContent: toastFields,
    ToastTitle: toastFields,
    ToastDescription: toastFields,
    ToastAction: toastFields,
    ToastClose: toastFields,
    ToastIcon: toastFields
  }
} satisfies Doc
