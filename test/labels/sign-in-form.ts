import { SignInForm } from "../../ui/sign-in-form.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// It takes its words as a plain object of its own, and `title`; these are its English defaults.
export default {
  component: "sign-in-form",
  english: {
    title: "Sign in",
    email: "Email",
    password: "Password",
    submit: "Sign in",
    forgot: "Forgot password?",
    or: "or"
  },
  view: (h, labels) =>
    SignInForm(h, {
      id: "fixture",
      model: { email: "", password: "", passwordVisible: false, sending: false },
      onEmail: () => noop,
      onPassword: () => noop,
      onTogglePassword: () => noop,
      onSubmit: () => noop,
      title: labels.title,
      providers: "GitHub",
      forgotHref: "/reset",
      labels: { email: labels.email, password: labels.password, submit: labels.submit, forgot: labels.forgot, or: labels.or }
    })
} satisfies LabelFixture
