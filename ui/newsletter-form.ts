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
 * assertively, tied to the field with `aria-describedby`. The app does the
 * sending: `onSubmit` fires on Enter or the button.
 */
export const NewsletterForm = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly id: string
    readonly label: string
    readonly value: string
    readonly state: NewsletterState
    readonly onUpdate: (value: string) => Msg
    readonly onSubmit: () => Msg
    readonly submitLabel?: string | undefined
    readonly subscribedLabel?: string | undefined
    readonly placeholder?: string | undefined
    readonly hideLabel?: boolean | undefined
    readonly note?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const input = `${options.id}-email`
  const status = `${options.id}-status`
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
          "aria-describedby": [options.note === undefined ? "" : note, status].filter((each) => each !== "").join(" "),
          ...(options.state._tag === "Failed" ? { "aria-invalid": "true" } : {})
        }).class("sm:flex-1"),
        h.button.class(buttonVariants({})).attrs({ type: "submit", ...(sending ? { "aria-disabled": "true" } : {}) }).children(
          sending ? "Sending…" : options.submitLabel ?? "Subscribe"
        )
      ),
      options.note === undefined ? "" : h.p.class("m-0 text-xs text-muted-foreground").attr("id", note).children(options.note),
      h.p.class(cn("m-0 text-xs", options.state._tag === "Failed" ? "text-destructive" : "text-foreground"))
        .attrs({ id: status, role: options.state._tag === "Failed" ? "alert" : "status" })
        .children(
          options.state._tag === "Subscribed"
            ? options.subscribedLabel ?? "Subscribed. Check your inbox to confirm."
            : options.state._tag === "Failed"
            ? options.state.message
            : ""
        )
    )
}
