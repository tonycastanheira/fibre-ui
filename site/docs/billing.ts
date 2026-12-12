import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The Plan and billing page in an app's settings: the plan, how much of it is used, and the invoices, in one block.",
    "Warning an organisation before it runs out of room on its plan, and saying so plainly once it has."
  ],
  whenNotToUse: [
    { text: "Showing the plans someone can choose between.", instead: "pricing-table" },
    { text: "One measure on its own, such as storage used.", instead: "meter" },
    { text: "A long list of invoices to sort, filter or page through.", instead: "table" }
  ],
  usage: `
import { Billing } from "#ui/billing"

// In the messages: \`Upgrade: {}\` and \`ManagePayment: {}\`. Their commands
// send the browser to the plans page and to the payment provider.
Billing(h, {
  key: "billing",
  plan: { name: "Team", price: { amount: 4, currency: "USD", per: "learner-month" }, renews: new Date(2027, 0, 5) },
  usage: [
    { label: "Active learners", used: 8, limit: 10 },
    { label: "Courses", used: 1, limit: 1 }
  ],
  invoices: [
    { id: "in_1", date: new Date(2026, 10, 1), amount: 32, currency: "USD", status: "paid", href: "/invoices/in_1.pdf" }
  ],
  onUpgrade: () => Msg.Upgrade(),
  onManage: () => Msg.ManagePayment()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the Upgrade and Manage payment buttons, then each invoice's Download link." },
    { keys: ["Enter", "Space"], action: "Presses the focused button. `Enter` follows a Download link." }
  ],
  accessibility: [
    "The plan's name, Usage and Invoices are headings, `<h3>` by default; set `headingLevel` to fit the page.",
    "Each limited count is a `meter` named by its label, and its value is said in words, such as \"8 of 10\", or \"10 of 10, limit reached\" at the limit. Its colour turns to warning at 80% and destructive at the limit, but the words carry the state.",
    "A count with no limit is plain text, such as \"2, no limit\", not a meter.",
    "At 80% of a limit a warning banner says so, and at the limit a danger banner. Each is a region named by its title. It is not a live region: it is there when the page loads. Only the fullest count gets a banner.",
    "Each invoice's status is a badge with words: Paid, Due or Payment failed. The dot beside them repeats the colour and is hidden.",
    "Every Download link has a full name with the invoice's date, such as \"Download invoice of 1 Nov 2026\", which starts with the words it shows.",
    "The Upgrade button appears in the banner too, when there is one, so it is next to the reason to press it."
  ],
  motion: "A meter's fill eases to its new width when the usage changes, and links thicken their underline on hover. With `prefers-reduced-motion: reduce` both are instant.",
  responsive: "The plan and usage cards sit side by side from 768px and stack below it. The invoices table scrolls sideways inside its card on a narrow screen, and the banner's button wraps under its text. Buttons are at least 34px tall, and each Download link at least 24px.",
  aiNotes: [
    "Pass `onUpgrade` and `onManage` as functions that return a message; the block draws no button for one left out. Redirect to the payment provider in the message's command, not in the view.",
    "Pass prices as an amount and an ISO 4217 currency code. Never write `\"$4\"` yourself: the block formats it with `Intl.NumberFormat` for `locale`.",
    "Pass dates as `Date` values. The block writes them with `Intl.DateTimeFormat` for `locale`.",
    "For another language pass `labels` and `locale` together. Labels with values in them are functions taking an object, so a translation can reorder the words.",
    "Give `key` a value unique on the page: it keys the meters.",
    "Leave out `limit` for a count the plan doesn't cap. Leave out `price` for a free plan."
  ],
  related: ["pricing-table", "meter", "banner", "badge", "table", "card"]
} satisfies Doc
