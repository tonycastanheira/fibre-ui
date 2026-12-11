import type { Html } from "effect/ui/html"
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"

export const meta = { title: "A sticky header", about: "With a `max-h-*` class and a `label` on the container, and `sticky` on the header, the rows scroll under the column names. The header takes the card's colour, since it sits in one." }

const readings = Array.from({ length: 24 }, (_, hour) => ({
  time: `${String(hour).padStart(2, "0")}:00`,
  temperature: (36.4 + ((hour * 7) % 10) / 10).toFixed(1),
  pulse: 62 + ((hour * 13) % 24)
}))

export default <Msg>(h: Html.H<Msg>) =>
  TableContainer(h, { label: "Hourly observations", class: "max-h-64 w-full max-w-md rounded-lg border bg-card" }).children(
    Table(h, { size: "sm" }).children(
      TableHeader(h, { sticky: true, class: "bg-card" }).children(
        TableRow(h).children(
          TableHead(h).children("Time"),
          TableHead(h, { class: "text-end" }).children("Temperature (°C)"),
          TableHead(h, { class: "text-end" }).children("Pulse (bpm)")
        )
      ),
      TableBody(h).children(
        readings.map((reading) =>
          TableRow(h).key(reading.time).children(
            TableHead(h, { scope: "row", class: "font-mono text-foreground" }).children(reading.time),
            TableCell(h, { class: "text-end" }).children(reading.temperature),
            TableCell(h, { class: "text-end" }).children(String(reading.pulse))
          )
        )
      )
    )
  )
