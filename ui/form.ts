import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Form } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** The parts the kit's `Form` hands its `view`: what `FormRoot` takes after `h`. */
export type FormParts = Component.Headless.Parts<typeof Form>

/**
 * A native `<form>` with `novalidate`: one column of fields, 16px apart and up
 * to 360px wide. After a submit it moves focus to the first invalid control.
 */
export const FormRoot = <Msg>(
  h: Html.H<Msg>,
  form: FormParts,
  options: { readonly class?: string | undefined } = {}
) => form.root(h.form.class(cn("m-0 grid w-full max-w-90 gap-4", options.class)))

/** The row under the fields that holds the submit button and a `FormStatus`, wrapping on a narrow screen. */
export const FormActions = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.div.class(cn("flex flex-wrap items-center gap-3 pt-1", options.class))

/**
 * The outcome of a submit, such as "Saved", in a polite live region
 * (`role="status"`), so it's read out without moving focus. Keep it in the
 * view at all times, empty when there's nothing to say.
 */
export const FormStatus = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.p.attr("role", "status").class(cn("m-0 text-[13px] text-muted-foreground", options.class))
