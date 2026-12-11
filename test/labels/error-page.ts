import { ErrorPage } from "../../ui/error-page.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "error-page",
  english: {},
  view: (h) =>
    ErrorPage(h, {
      code: "404",
      title: "Página não encontrada",
      description: "Verifique o endereço.",
      actions: h.a.attr("href", "/").children("Início"),
      details: "Ref. 9f2c"
    })
} satisfies LabelFixture
