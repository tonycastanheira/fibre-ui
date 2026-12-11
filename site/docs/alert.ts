import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A message about the page or a section that should stay in view, such as a trial ending or a failed import.",
    "A short warning next to the content it is about, with one or two actions to deal with it.",
    "A result that appears after an action and stays until the user dismisses it or fixes the cause."
  ],
  whenNotToUse: [
    { text: "A brief confirmation that should leave on its own, such as \"Saved\".", instead: "toast" },
    { text: "A question the user must answer before going on.", instead: "alert-dialog" },
    { text: "A notice about the whole site or app, across the top of every page.", instead: "banner" },
    { text: "An error on one form field.", instead: "field" },
    { text: "A page or list with nothing in it yet.", instead: "empty" }
  ],
  usage: `
import { Alert, AlertActions, AlertClose, AlertDescription, AlertTitle } from "#ui/alert"
import { Button } from "#ui/button"
import { Icon } from "#ui/icon"
import { TriangleAlert } from "lucide"

// In the messages: \`AddedCard: {}\` and \`DismissedTrialAlert: {}\`.
Alert(h, { variant: "warning" }).children(
  Icon(h, { icon: TriangleAlert }), // an <svg>, drawn first
  AlertTitle(h).children("Your trial ends in 3 days"),
  AlertDescription(h).children("Add a payment method to keep your projects."),
  AlertActions(h).children(Button(h, { onPress: Msg.AddedCard() }).children("Add a card")),
  AlertClose(h, { label: "Dismiss the trial notice" }).on("click", Msg.DismissedTrialAlert())
)`,
  keyboard: [],
  accessibility: [
    "It's a plain `<div>` with no role, so a screen reader reads it in place, as part of the page, and doesn't announce it.",
    "For an alert that appears in response to something, such as a failed save, chain `.attr(\"role\", \"alert\")` so it's announced as it appears. Don't add the role to an alert that is there when the page loads.",
    "`AlertTitle` is a paragraph, not a heading. If people need to find the alert from a list of headings, put a heading inside it.",
    "Each variant has its own border, background and icon colour. Colour alone doesn't say what kind of message it is, so start with an icon whose shape differs, and say it in the title, such as \"The import failed\".",
    "The icon comes from the app, such as `Icon(h, { icon: TriangleAlert })`, which is hidden from screen readers. Give it a `label` only when the title doesn't already say the same.",
    "`AlertClose` is a native button named by `label`, \"Dismiss\" by default. Name what it dismisses when there is more than one alert on the page. When it removes the alert, move focus somewhere sensible, such as the heading of the section, or it is lost.",
    "Links in `AlertDescription` are underlined, so they don't rely on colour."
  ],
  motion: "Only the close button changes: its background and colour shift over the theme's fast duration (150ms by default) on hover. With `prefers-reduced-motion: reduce`, it has `motion-reduce:transition-none`, so the change is instant. The alert itself appears and leaves with no animation.",
  responsive: "It fills the width it's given. The text wraps, and `AlertActions` wraps its buttons onto more lines when they don't fit. A first child `<svg>` sits in the top start corner and the text keeps 44px of room beside it. The close button is 24px square in the top end corner, and the alert keeps 40px of padding on that side for it.",
  aiNotes: [
    "Its only text of its own is the close button's name, \"Dismiss\". Pass `label` to `AlertClose` to translate it.",
    "No option is required. `variant` is `\"default\"` when left out.",
    "Put the icon first, as a direct child `<svg>`. Only a first child `svg` is placed in the corner beside the text; one put later flows with the text.",
    "Chain the dismiss message on `AlertClose` with `.on(\"click\", ...)`. It does nothing by itself; remove the alert from the model when the message arrives.",
    "Don't add `role=\"alert\"` to alerts that are rendered with the page. Screen readers would read them out as soon as it loads.",
    "Use `alertVariants` only to style another element as an alert. It adds no behaviour.",
    "Don't use `destructive` for warnings: keep it for errors and failed actions."
  ],
  related: ["banner", "toast", "alert-dialog", "empty"]
} satisfies Doc
