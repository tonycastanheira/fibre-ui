import { NewsletterForm } from "../../ui/newsletter-form.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The form takes its fixed text as separate options. Drawn subscribed, so
// the message after subscribing shows; `sendingLabel` replaces the button's
// text only while sending, so it is checked in a second form.
const english = {
  submitLabel: "Subscribe",
  sendingLabel: "Sending…",
  subscribedLabel: "Subscribed. Check your inbox to confirm.",
  placeholder: "you@example.com"
}

export default {
  component: "newsletter-form",
  english,
  view: (h, labels: typeof english) =>
    h.div.children(
      NewsletterForm(h, {
        id: "fixture",
        label: "Lorem",
        value: "",
        state: { _tag: "Subscribed" },
        onUpdate: () => noop,
        onSubmit: () => noop,
        ...labels
      }),
      NewsletterForm(h, {
        id: "fixture-sending",
        label: "Lorem",
        value: "",
        state: { _tag: "Sending" },
        onUpdate: () => noop,
        onSubmit: () => noop,
        ...labels
      })
    )
} satisfies LabelFixture
