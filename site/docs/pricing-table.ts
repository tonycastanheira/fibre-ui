import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A pricing page with two to four plans side by side, each with its price, what it includes and a button to choose it.",
    "Pointing people to one plan, with `featured` and a badge such as \"Most popular\"."
  ],
  whenNotToUse: [
    { text: "Comparing many features across plans, row by row.", instead: "comparison-table" },
    { text: "The plan someone is on now, in their account settings.", instead: "plan" },
    { text: "Picking a plan inside a form that is submitted later.", instead: "choice-cards" }
  ],
  usage: `
import { buttonVariants } from "#ui/button"
import { PricingTable } from "#ui/pricing-table"

PricingTable(h, {
  label: "Plans",
  plans: [
    {
      id: "hobby", name: "Hobby", price: "€0", period: "for ever",
      features: ["One project", "Community support"],
      action: h.a.class(buttonVariants({ variant: "outline" })).attr("href", "/sign-up").children("Start free")
    },
    {
      id: "team", name: "Team", price: "€12", period: "a person a month",
      features: ["Unlimited projects", "Priority support"],
      action: h.a.class(buttonVariants({})).attr("href", "/sign-up?plan=team").children("Start a trial"),
      featured: true, badge: "Most popular"
    }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. Each plan's `action` is an ordinary link or button that Tab reaches.",
    "It is a list named by `label`, each plan a list item named by its heading, so a screen reader says the plan's name on entering it and \"2 of 3\".",
    "Each plan's name is a heading, level 3 unless `headingLevel` says otherwise, so a screen reader can move between plans by heading.",
    "A featured plan has a brand-coloured border and ring. The `badge` is text in the card, so pass one with `featured`: without it, the border is the only sign.",
    "Each feature has a tick drawn before it, hidden from screen readers; the features are a list.",
    "Name each plan's button for what it does, such as \"Start a trial\". If several say the same, such as \"Choose\", a screen reader's list of links can't tell them apart.",
    "The list of plans and each plan's list of features hide their bullets with `list-style: none`, so they also carry `role=\"list\"`: without it, Safari's VoiceOver doesn't announce them as lists.",
    "`label` is not shown. Give the section a visible heading."
  ],
  motion: "Nothing moves.",
  responsive: "One plan per row on a narrow screen, two side by side from 640px wide, and three from 1024px when there are three or more. Cards in a row are the same height. Prices don't shrink, so keep them short.",
  aiNotes: [
    "It has no words of its own, so there is no `labels` option. Give `price` as `{ amount, currency }` and pass `locale` (a BCP 47 tag such as \"pt-BR\") to have the price written for that language; a text `price` is shown as given.",
    "`label` and `plans` are required. Each plan needs a unique `id`, a `name`, a `price` as text, `features` and an `action`.",
    "`price` is shown as given: format it, with its currency, yourself. Put \"a month\" or \"a person a month\" in `period`.",
    "Each feature must be unique within its plan: it is the list item's key.",
    "Plan names are level 3 headings by default. Set `headingLevel` to one below the heading above the table.",
    "Feature only one plan, and give it a `badge`."
  ],
  related: ["comparison-table", "plan", "feature-grid", "cta-band", "faq"]
} satisfies Doc
