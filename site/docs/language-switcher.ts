import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Letting people pick the language the app is shown in, from a button in the header.",
    "A language field in a form, such as the language step of onboarding.",
    "Any list of interface languages where each should be named in itself, so people find their own."
  ],
  whenNotToUse: [
    { text: "Picking the language of some content, such as a course's subtitles, where names in the reader's own language are clearer.", instead: "select" },
    { text: "Picking several languages at once.", instead: "checkbox-group" },
    { text: "A long list of options that people search by typing.", instead: "combobox" }
  ],
  usage: `
import { LanguageSwitcher } from "#ui/language-switcher"

// In the model: \`language: Schema.String\`, a BCP 47 tag such as "pt-BR".
// In the messages: \`ChangedLanguage: { tag: Schema.String }\`. Its update sets
// the model, \`document.documentElement.lang\` and the labels you pass around.
LanguageSwitcher(h, {
  key: "header-language",
  value: model.language,
  languages: [{ tag: "en" }, { tag: "pt-BR" }],
  onChange: (tag) => Msg.ChangedLanguage({ tag }),
  variant: "menu"
})`,
  keyboard: [
    { keys: ["Enter", "Space"], action: "On the button or field, opens the list. In the list, picks the focused language and closes it." },
    { keys: ["ArrowDown", "ArrowUp"], action: "Opens the list, or moves to the next or previous language in it." },
    { keys: ["Home"], action: "In the list, moves to the first language. `End` moves to the last." },
    { keys: ["A–Z"], action: "In the list, moves to the next language whose name starts with what's typed." },
    { keys: ["Escape"], action: "Closes the list without a change, and returns focus to the button or field." }
  ],
  accessibility: [
    "Each language is named in itself by `Intl.DisplayNames`, such as \"English\" and \"Português (Brasil)\", so people find their own language whatever the page is in.",
    "Each option, and the name of the language in use, has a `lang` attribute with its tag, so a screen reader reads it in the right voice.",
    "As a select, the field is a combobox named by `labels.label` (\"Language\"), and the list a listbox of options with the picked one marked by a tick and `aria-selected`.",
    "As a menu, the button is named by `labels.current`, such as \"Language: English\", which holds the name it shows. The languages are radio items in a group named by `labels.label`; the one in use is checked and has a dot.",
    "The switcher doesn't change the page's language. Set `lang` on `<html>` when `onChange` arrives, so the whole page is read in the new language."
  ],
  motion: "The list fades and grows from its button over 150ms, and the menu's chevron turns over. With `prefers-reduced-motion: reduce`, they appear at once.",
  responsive: "The menu's button is compact, for a header; a long name truncates. The select is at least 160px wide and its list as wide as the field. Both open on a tap, and their rows are at least 28px tall.",
  aiNotes: [
    "Pass `languages` as tags only. Never pass names: they come from `Intl.DisplayNames` in each language.",
    "Handle `onChange` by setting the app's language, the `lang` on `<html>` and the labels of every component. The switcher changes none of them.",
    "Use `variant: \"menu\"` in a header and the default `\"select\"` in a form. Give the select a `name` to send the tag with a native form.",
    "Give each switcher on a page its own `key`.",
    "Translate the switcher's own words with `labels`: `label`, `current` and `dismiss`."
  ],
  related: ["select", "menu", "field"]
} satisfies Doc
