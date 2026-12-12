import type { Html } from "effect/ui/html"
import { RelativeTime } from "#ui/relative-time"

export const meta = {
  title: "In Portuguese",
  about: "Pass `locale` and `Intl` writes the words: \"há 3 dias\", \"em 2 horas\". The short style uses the locale's short words. There are no labels to translate."
}

export default <Msg>(h: Html.H<Msg>) => {
  // Every date counts from this one moment, so "em 2 horas" isn't cut to 1 by the time it draws.
  const now = Date.now()
  return h.dl.class("grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm").attr("lang", "pt-BR").children(
    h.dt.class("text-muted-foreground").children("Salvo"),
    h.dd.children(RelativeTime(h, { key: "example-pt-saved", date: new Date(now - 2 * 60_000), now: new Date(now), locale: "pt-BR", refresh: true })),
    h.dt.class("text-muted-foreground").children("Enviado"),
    h.dd.children(RelativeTime(h, { date: new Date(now - 3 * 86_400_000), now: new Date(now), locale: "pt-BR" })),
    h.dt.class("text-muted-foreground").children("Prazo"),
    h.dd.children(RelativeTime(h, { date: new Date(now + 2 * 3_600_000), now: new Date(now), locale: "pt-BR", style: "short" }))
  )
}
