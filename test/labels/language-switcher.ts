import { LanguageSwitcher, languageSwitcherLabels } from "../../ui/language-switcher.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Both looks, closed: the select's label and the menu's button. The list's
// name and the select's hidden close button come from the same labels.
export default {
  component: "language-switcher",
  english: languageSwitcherLabels,
  view: (h, labels) => {
    const languages = [{ tag: "pt-BR" }, { tag: "es" }]
    return h.div.children(
      LanguageSwitcher(h, { key: "fixture-select", value: "pt-BR", languages, onChange: () => noop, labels }),
      LanguageSwitcher(h, { key: "fixture-menu", value: "es", languages, onChange: () => noop, variant: "menu", labels })
    )
  }
} satisfies LabelFixture
