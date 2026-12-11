import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { Input } from "#ui/input"
import { cn } from "#lib/cn"

/** Where the form is: typing, sending, done, or failed with a message. */
export type NewsletterState =
  | { readonly _tag: "Idle" }
  | { readonly _tag: "Sending" }
  | { readonly _tag: "Subscribed" }
  | { readonly _tag: "Failed"; readonly message: string }

/**
 * An email field and a button, for a newsletter or a waitlist. The label is
 * visible-to-screen-readers only when `hideLabel` is on, and never just a
 * placeholder. The result is announced: "Subscribed" politely, a failure
 * assertively, tied to the field with `aria-describedby`. Both live regions
 * stay mounted, empty until there is something to say, so screen readers
 * announce the text when it arrives. The app does the sending: `onSubmit`
 * fires on Enter or the button.
 */
export const NewsletterForm = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the field, the note, the status and the error take their ids from it. */
    readonly id: string
    /** The field's label, such as "Get the monthly release notes". */
    readonly label: string
    /** The email address typed so far, kept in the model. */
    readonly value: string
    /** Where the form is. `Sending` blocks a second submit; `Subscribed` and `Failed` are announced. */
    readonly state: NewsletterState
    /** The message to send with the field's new value on each keystroke. */
    readonly onUpdate: (value: string) => Msg
    /** The message to send on Enter or the button. Not sent while `Sending`. The app checks the address. */
    readonly onSubmit: () => Msg
    /** The button's text; "Subscribe" by default. */
    readonly submitLabel?: string | undefined
    /** The button's text while `Sending`; "Sending…" by default. */
    readonly sendingLabel?: string | undefined
    /** What it says once subscribed; "Subscribed. Check your inbox to confirm." by default. */
    readonly subscribedLabel?: string | undefined
    /** Shown in the empty field; "you@example.com" by default. Never a replacement for `label`. */
    readonly placeholder?: string | undefined
    /** Hides the label from sight, keeping it for screen readers. Only when the heading above says the same. */
    readonly hideLabel?: boolean | undefined
    /** A small line under the field, such as how often you send. Read with the field. */
    readonly note?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const input = `${options.id}-email`
  const status = `${options.id}-status`
  const error = `${options.id}-error`
  const failed = options.state._tag === "Failed" ? options.state.message : undefined
  const note = `${options.id}-note`
  const sending = options.state._tag === "Sending"
  return h.form
    .class(cn("grid gap-2 text-[13px]", options.class))
    .attrs({ novalidate: "", "aria-busy": sending ? "true" : "false" })
    .on("submit", () => (sending ? undefined : options.onSubmit()))
    .children(
      h.label.class(options.hideLabel === true ? "sr-only" : "font-medium").attr("for", input).children(options.label),
      h.div.class("flex flex-col gap-2 sm:flex-row").children(
        Input(h, { props: { value: options.value }, onUpdate: ({ value }) => options.onUpdate(value) }).attrs({
          id: input,
          type: "email",
          name: "email",
          autocomplete: "email",
          required: "",
          placeholder: options.placeholder ?? "you@example.com",
          "aria-describedby": [options.note === undefined ? "" : note, status, error].filter((each) => each !== "").join(" "),
          ...(failed === undefined ? {} : { "aria-invalid": "true" })
        }).class("sm:flex-1"),
        h.button.class(buttonVariants({})).attrs({ type: "submit", ...(sending ? { "aria-disabled": "true" } : {}) }).children(
          sending ? options.sendingLabel ?? "Sending…" : options.submitLabel ?? "Subscribe"
        )
      ),
      options.note === undefined ? "" : h.p.class("m-0 text-xs text-muted-foreground").attr("id", note).children(options.note),
      // Two live regions, always mounted so a screen reader is already
      // watching them; only their text changes. Swapping one region's role
      // as the text arrives is announced unreliably.
      h.div.children(
        h.p.class("m-0 text-xs text-foreground").attrs({ id: status, role: "status" }).children(
          options.state._tag === "Subscribed" ? options.subscribedLabel ?? "Subscribed. Check your inbox to confirm." : ""
        ),
        h.p.class("m-0 text-xs text-destructive").attrs({ id: error, role: "alert" }).children(failed ?? "")
      )
    )
}
