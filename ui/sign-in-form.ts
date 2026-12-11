import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { Input } from "#ui/input"
import { PasswordInput } from "#ui/password-input"
import { cn } from "#lib/cn"

/** The form's values, and what the app keeps about it. */
export interface SignInModel {
  readonly email: string
  readonly password: string
  readonly passwordVisible: boolean
  readonly sending: boolean
  /** A message for the whole form, such as "That email and password don't match". */
  readonly error?: string | undefined
}

/**
 * A sign-in card: email and password with the autocomplete password managers
 * look for, a "Forgot password?" link, other ways in (such as "Continue with
 * GitHub") above a divider, and a line under it to sign up. A failure shows
 * as an alert above the fields and marks both invalid; the app decides what
 * it says, and should never say which of the two was wrong. `mode: "sign-up"`
 * asks for a new password instead.
 */
export const SignInForm = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the ids of the heading, the fields and the error start with it. */
    readonly id: string
    /** The form's values and state, kept in the app's model. */
    readonly model: SignInModel
    /** Sent with the email field's text as it changes. */
    readonly onEmail: (value: string) => Msg
    /** Sent with the password field's text as it changes. */
    readonly onPassword: (value: string) => Msg
    /** Sent when the show password button is pressed. Flip `passwordVisible` in the model. */
    readonly onTogglePassword: () => Msg
    /** Sent when the form is submitted, unless `model.sending` is true. */
    readonly onSubmit: () => Msg
    /** `sign-in` by default. `sign-up` changes the words and asks for a new password. */
    readonly mode?: "sign-in" | "sign-up" | undefined
    /** The heading. "Sign in", or "Create your account" for a sign-up, by default. */
    readonly title?: string | undefined
    /** A line under the heading, such as "Welcome back." */
    readonly description?: View.Input<Msg> | undefined
    /** Other ways in, such as a "Continue with GitHub" link, shown above the form with an "or" divider. */
    readonly providers?: View.Input<Msg> | undefined
    /** Where "Forgot password?" goes. The link is left out without it, and in `sign-up` mode. */
    readonly forgotHref?: string | undefined
    /** A line under the card, such as a link to sign up. Underline its links. */
    readonly footer?: View.Input<Msg> | undefined
    /** `h1` by default, as the page's only heading; `h2` inside a bigger page. */
    readonly level?: 1 | 2 | undefined
    /** Words to replace the field labels, the button's text while idle and sending, "Forgot password?" and "or". */
    readonly labels?: {
      readonly email?: string
      readonly password?: string
      readonly submit?: string
      readonly sending?: string
      readonly forgot?: string
      readonly or?: string
    } | undefined
    readonly class?: string | undefined
  }
) => {
  const signUp = options.mode === "sign-up"
  const { model } = options
  const ids = { email: `${options.id}-email`, password: `${options.id}-password`, error: `${options.id}-error`, title: `${options.id}-title` }
  const invalid = model.error !== undefined
  const labels = options.labels ?? {}
  return h.section.class(cn("mx-auto grid w-full max-w-sm gap-6 rounded-xl border bg-card p-6 text-[13px] shadow-sm", options.class)).attr("aria-labelledby", ids.title).children(
    h.div.class("grid gap-1.5 text-center").children(
      (options.level === 2 ? h.h2 : h.h1).class("m-0 text-xl font-semibold tracking-tight").attr("id", ids.title).children(options.title ?? (signUp ? "Create your account" : "Sign in")),
      options.description === undefined ? "" : h.p.class("m-0 text-muted-foreground").children(options.description)
    ),
    options.providers === undefined
      ? ""
      : h.div.class("grid gap-4").children(
        h.div.class("grid gap-2").children(options.providers),
        h.div.class("flex items-center gap-3 text-xs text-muted-foreground").children(
          h.span.class("h-px flex-1 bg-border"),
          labels.or ?? "or",
          h.span.class("h-px flex-1 bg-border")
        )
      ),
    h.form
      .class("grid gap-4")
      .attrs({ novalidate: "", "aria-busy": model.sending ? "true" : "false" })
      .on("submit", () => (model.sending ? undefined : options.onSubmit()))
      .children(
        invalid
          ? h.p.class("m-0 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-foreground").attrs({ id: ids.error, role: "alert" }).children(model.error ?? "")
          : "",
        h.div.class("grid gap-1.5").children(
          h.label.class("font-medium").attr("for", ids.email).children(labels.email ?? "Email"),
          Input(h, { props: { value: model.email }, onUpdate: ({ value }) => options.onEmail(value) }).attrs({
            id: ids.email,
            name: "email",
            type: "email",
            autocomplete: signUp ? "email" : "username",
            required: "",
            spellcheck: "false",
            autocapitalize: "off",
            ...(invalid ? { "aria-invalid": "true", "aria-describedby": ids.error } : {})
          })
        ),
        h.div.class("grid gap-1.5").children(
          h.div.class("flex items-baseline justify-between gap-3").children(
            h.label.class("font-medium").attr("for", ids.password).children(labels.password ?? "Password"),
            signUp || options.forgotHref === undefined
              ? ""
              : h.a.class("text-brand underline-offset-4 hover:underline").attr("href", options.forgotHref).children(labels.forgot ?? "Forgot password?")
          ),
          PasswordInput(h, {
            id: ids.password,
            name: "password",
            value: model.password,
            visible: model.passwordVisible,
            onUpdate: options.onPassword,
            onToggle: options.onTogglePassword,
            autocomplete: signUp ? "new-password" : "current-password",
            invalid,
            ...(invalid ? { describedBy: ids.error } : {})
          })
        ),
        h.button.class(buttonVariants({ class: "w-full" })).attrs({ type: "submit", ...(model.sending ? { "aria-disabled": "true" } : {}) }).children(
          model.sending ? labels.sending ?? (signUp ? "Creating your account…" : "Signing in…") : labels.submit ?? (signUp ? "Create account" : "Sign in")
        )
      ),
    // Links in the footer sit in a sentence, so underline them (`underline`) to tell them from the text.
    options.footer === undefined ? "" : h.p.class("m-0 text-center text-muted-foreground").children(options.footer)
  )
}
