import { AppShell } from "../../ui/app-shell.ts"
import type { LabelFixture } from "./fixture.ts"

// The shell's only text of its own is the skip link, taken as `skipLabel`.
export default {
  component: "app-shell",
  english: { skip: "Skip to content" },
  view: (h, labels) =>
    AppShell(h, {
      mainElement: "div",
      skipLabel: labels.skip,
      sidebar: h.nav.children("Menu"),
      header: h.span.children("Início"),
      children: h.p.children("Página")
    })
} satisfies LabelFixture
