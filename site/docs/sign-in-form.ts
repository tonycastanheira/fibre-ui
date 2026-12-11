import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A sign-in page with email and password, and other ways in, such as \"Continue with GitHub\".",
    "A sign-up page with the same layout, with `mode: \"sign-up\"`.",
    "A page that needs password managers to fill and save the right fields."
  ],
  whenNotToUse: [
    { text: "Entering a one-time code sent by email or text.", instead: "otp-field" },
    { text: "A form with more fields than email and password.", instead: "form" },
    { text: "Only a password field, such as to confirm an action.", instead: "password-input" },
    { text: "Signing up for a newsletter.", instead: "newsletter-form" }
  ],
  usage: `
import { SignInForm, type SignInModel } from "#ui/sign-in-form"

// In the model: \`signIn: SignInModel\`, starting as
// \`{ email: "", password: "", passwordVisible: false, sending: false }\`.
// In the messages: \`EmailChanged: { value }\`, \`PasswordChanged: { value }\`,
// \`PasswordToggled: {}\`, \`SignInSubmitted: {}\`. On submit, set \`sending\`,
// clear \`error\`, then set \`error\` if the server refuses.
SignInForm(h, {
  id: "sign-in",
  model: model.signIn,
  forgotHref: "/forgot-password",
  footer: ["No account? ", h.a.class("text-brand underline underline-offset-4").attr("href", "/sign-up").children("Sign up")],
  onEmail: (value) => Msg.EmailChanged({ value }),
  onPassword: (value) => Msg.PasswordChanged({ value }),
  onTogglePassword: () => Msg.PasswordToggled(),
  onSubmit: () => Msg.SignInSubmitted()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the other ways in, the email field, \"Forgot password?\", the password field, the show password button and the submit button, in that order." },
    { keys: ["Enter"], action: "In either field, submits the form, as the browser does. While `sending`, a second submit is ignored." },
    { keys: ["Space"], action: "On the show password button, shows or hides the password." }
  ],
  accessibility: [
    "The card is a `section` named by its heading, an `h1` by default, so a screen reader can find it as a region and by heading.",
    "Each field has a visible `label` tied to it. The email field has `type=\"email\"` and `autocomplete=\"username\"`, and the password `autocomplete=\"current-password\"`, so password managers fill them. With `mode: \"sign-up\"` they are `email` and `new-password`, so they offer a new password.",
    "When `error` is set, it shows above the fields as an `alert`, so a screen reader reads it at once. Both fields get `aria-invalid` and point to it with `aria-describedby`. The message is in words in a bordered box, not only in red.",
    "Write `error` so it doesn't say which field was wrong, such as \"That email and password don't match\", so it doesn't tell anyone which emails have accounts.",
    "While `sending`, the form has `aria-busy=\"true\"`, the button says \"Signing in…\", and it has `aria-disabled` rather than `disabled`, so it keeps focus.",
    "The show password button is a toggle, named \"Show password\" with `aria-pressed`, so a screen reader says whether the password is shown.",
    "The form has `novalidate`: the browser doesn't check the fields. Check them in the app and set `error`."
  ],
  motion: "Nothing moves of its own. The fields' borders and the buttons' backgrounds change colour over 150ms, from `input`'s and `button`'s classes, with or without reduced motion.",
  responsive: "The card is at most 24rem wide and centred, and fills a narrow screen. The fields and the submit button are full width and 34px tall. The email field turns off autocapitalise and spellcheck, so a phone doesn't change what is typed, and `type=\"email\"` brings up the email keyboard.",
  aiNotes: [
    "For another language pass `labels` (`email`, `password`, `submit`, `sending`, `forgot`, `or`) and `title`. Words left out stay English.",
    "`id`, `model`, `onEmail`, `onPassword`, `onTogglePassword` and `onSubmit` are all required. `id` must be unique on the page.",
    "Keep the whole `SignInModel` in the app's model: `email`, `password`, `passwordVisible`, `sending` and, when it fails, `error`.",
    "Set `sending` on submit and clear it when the reply comes, or the button stays on \"Signing in…\".",
    "Clear `error` when the person submits again, so the alert is new each time it shows.",
    "Use `level: 2` when the page already has an `h1`.",
    "`providers` is shown as given: make each a full-width link or button with words, such as \"Continue with GitHub\", not only a logo.",
    "Underline links in `footer`: they sit in a sentence of muted text."
  ],
  related: ["password-input", "input", "field", "form", "otp-field", "alert"]
} satisfies Doc
