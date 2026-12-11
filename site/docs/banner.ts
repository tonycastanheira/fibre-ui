import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A message about the whole page or account that is true when the page loads, such as planned maintenance or a trial ending.",
    "A problem the person should fix before long, with a link to fix it, such as a declined card.",
    "A notice the person can close once they have read it."
  ],
  whenNotToUse: [
    { text: "Telling someone that something they just did worked or failed.", instead: "toast" },
    { text: "A message about one field or one part of a form.", instead: "alert" },
    { text: "Something the person must answer before going on.", instead: "alert-dialog" },
    { text: "A call to action on a marketing page.", instead: "cta-band" }
  ],
  usage: `
import { Banner } from "#ui/banner"
import { buttonVariants } from "#ui/button"

// In the model: \`trialBannerShown: Schema.Boolean\`.
// In the messages: \`TrialBannerDismissed: {}\`.
model.trialBannerShown
  ? Banner(h, {
    tone: "warning",
    title: "Your trial ends in 3 days",
    children: "Pick a plan to keep your projects.",
    action: h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "/plans").children("See the plans"),
    onDismiss: () => Msg.TrialBannerDismissed()
  })
  : ""`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. The close button and anything in `action` are ordinary buttons and links.",
    "It is a `section` named by `title`, so it is a region landmark: a screen reader lists it with the page's landmarks and says the title when entering it.",
    "It is not a live region, so it is not announced when it appears. Show it when the page loads, not in reply to something the person did.",
    "The tone is shown by colour and by the icon's shape: an i, a tick or a cross in a circle, or a triangle. The icon is hidden from screen readers, so put the meaning in the `title`, such as \"Your card was declined\".",
    "The close button is named \"Dismiss: \" and the title, such as \"Dismiss: Your trial ends in 3 days\". Pass `dismissLabel` to change it.",
    "When the banner is dismissed it leaves the page, and focus with it. Move focus somewhere sensible in the app, such as the page's heading."
  ],
  motion: "The banner doesn't move. The close button's background changes colour over 150ms when hovered, from `button`'s classes.",
  responsive: "It wraps: on a narrow screen the action and the close button move under the text. The close button is 28px square.",
  aiNotes: [
    "Its only text of its own is the close button's name, \"Dismiss: <title>\". Pass `dismissLabel` to translate it.",
    "`title` is required and is the banner's name, so keep it short and make it say the message on its own.",
    "`onDismiss` only sends a message; keep whether the banner shows in the model and leave it out when dismissed.",
    "Don't use it for the result of an action: a banner that appears later is not announced. Use `toast` for that.",
    "Don't put more than one or two on a page; each is a landmark.",
    "`tone` defaults to `info`. Use `danger` only for something that has gone wrong."
  ],
  related: ["alert", "toast", "cta-band", "page-header"]
} satisfies Doc
