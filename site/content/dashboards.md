---
description: Build a dashboard page from the shell, the page header, stat cards, charts and a data table.
---

# Building a dashboard

A dashboard is a frame, a heading, a row of numbers, a chart or two and a table. This page builds one for a training team, piece by piece. Each piece is a function you call in a `view`, and keeps its state in your model, if it has any.

```bash
bunx shadcn@latest add @fibre/app-shell @fibre/sidebar @fibre/page-header @fibre/stat-card @fibre/chart @fibre/area-chart @fibre/donut-chart @fibre/data-table @fibre/sparkline
```

## The frame

`AppShell` lays out an app: a sidebar down the start side, a bar across the top, and the page in the rest, which scrolls on its own so the bar and the sidebar stay put. It responds to its own width, not the window's: narrower than 42rem, the sidebar goes above the page. It starts with a "Skip to content" link, and the page is a `<main>`.

`Sidebar` is the navigation. It holds no state: you pass `collapsed` and `current`, and flip `collapsed` when `onToggle` arrives. Give every link an icon, since a collapsed sidebar shows only the icons:

```ts
import { ChartLine, GraduationCap, Users } from "lucide"
import { AppShell } from "#ui/app-shell"
import { Icon } from "#ui/icon"
import { Sidebar } from "#ui/sidebar"

AppShell(h, {
  sidebar: Sidebar(h, {
    label: "Main",
    collapsed: model.collapsed,
    onToggle: Msg.Toggled(),
    current: "overview",
    header: h.span.children("Training"),
    groups: [{
      items: [
        { id: "overview", label: "Overview", href: "/", icon: Icon(h, { icon: ChartLine }) },
        { id: "courses", label: "Courses", href: "/courses", icon: Icon(h, { icon: GraduationCap }) },
        { id: "learners", label: "Learners", href: "/learners", icon: Icon(h, { icon: Users }), badge: "3" }
      ]
    }]
  }),
  header: h.span.class("text-[13px] font-medium").children("Overview"),
  children: page
})
```

Collapsed, each link keeps its name for screen readers and shows it as a tooltip. The sidebar is a `nav` landmark named by `label`. On a phone, put it in a `drawer` instead.

## The heading

`PageHeader` is the top of the page: breadcrumbs, the `<h1>`, a line about the page, facts such as a status in `meta`, and the main actions, which move under the title when there isn't room.

```ts
import { buttonVariants } from "#ui/button"
import { PageHeader } from "#ui/page-header"

PageHeader(h, {
  title: "Overview",
  description: "Courses and learners across every ward, this term.",
  actions: h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "/report").children("Download report")
})
```

## The numbers

`StatCard` shows a number, its name and how it changed. Format the numbers yourself, for the reader's language. The change has an arrow and a word read out before it, so it never rests on colour alone. When a fall is good news, say so with `good: "down"`:

```ts
import { StatCard } from "#ui/stat-card"

h.div.class("grid gap-3 sm:grid-cols-3").children(
  StatCard(h, { label: "Learners", value: "1,284", change: "+6%", trend: "up", period: "vs last term" }),
  StatCard(h, { label: "Completion", value: "72%", change: "+4 pts", trend: "up", period: "vs last term" }),
  StatCard(h, { label: "Overdue", value: "38", change: "−12", trend: "down", good: "down", period: "vs last term" })
)
```

Each card is a group named by its `label`, so a screen reader hears what the number is.

## The charts

Every Fibre chart is a figure with the same frame: a `title` and a one-sentence `summary` that name it, a legend, the drawing as one image to a screen reader, and "Show data", which opens the same numbers as a table. The table serves everyone who can't read the picture, so write the summary as the point the chart makes, not a description of it.

`Chart` draws bars for amounts side by side, or lines for change over time:

```ts
import { Chart } from "#ui/chart"

Chart(h, {
  title: "Courses completed",
  summary: "Completions rose every month but February.",
  kind: "line",
  series: [{ key: "completed", label: "Completed" }],
  data: [
    { label: "Jan", values: { completed: 182 } },
    { label: "Feb", values: { completed: 169 } },
    { label: "Mar", values: { completed: 214 } },
    { label: "Apr", values: { completed: 248 } }
  ]
})
```

`format` writes a value for the axis and the table, such as a currency, and `locale` writes the numbers for a language. Lines mark their points with different shapes, so series never differ by colour alone.

`AreaChart` draws filled lines from the same `series` and `data`. Leave them overlapping to compare two amounts directly, or pass `stacked: true` so the top edge is the total, which adds a Total column to the table:

```ts
import { AreaChart } from "#ui/area-chart"

AreaChart(h, {
  title: "Enrolments by route",
  summary: "Online enrolments overtook classroom ones in March.",
  stacked: true,
  series: [{ key: "classroom", label: "Classroom" }, { key: "online", label: "Online" }],
  data: [
    { label: "Jan", values: { classroom: 120, online: 90 } },
    { label: "Feb", values: { classroom: 115, online: 108 } },
    { label: "Mar", values: { classroom: 104, online: 131 } }
  ]
})
```

`DonutChart` shows parts of a whole, the total in the middle. The legend beside it gives each part's number and share in words. Past five slices, the smallest are grouped, under `otherLabel`. Pass `hole: 0` for a pie:

```ts
import { DonutChart } from "#ui/donut-chart"

DonutChart(h, {
  title: "Learners by ward",
  summary: "Cardiology has almost a third of the learners.",
  totalLabel: "Learners",
  slices: [
    { label: "Cardiology", value: 402 },
    { label: "Maternity", value: 311 },
    { label: "Oncology", value: 270 },
    { label: "Renal", value: 301 }
  ]
})
```

`stacked-bar-chart`, `scatter-chart`, `radar-chart` and `calendar-heatmap` share the same frame. `funnel-chart`, `heatmap`, `gauge`, `bullet-chart` and `leaderboard` show numbers in other shapes. For a chart of your own, `ChartFigure` in `chart` gives you the frame, the legend and the table, and you draw the SVG.

### Chart colours

`chart1` to `chart5` colour a chart's series in order, as `--chart-1` to `--chart-5` (shadcn's names) and `bg-chart-1` and so on in Tailwind. A chart draws up to five series; any more are left out. The starter themes keep each colour at 3:1 or more against the background, the minimum for a mark in a chart, and `Theme.audit` checks yours. See [Themes](themes.html).

## The table

`DataTable` is a table of records the server sorts, filters, searches and pages. It draws the current page and asks for changes with `onQuery`, so keep the `TableQuery` in your model, fetch a page when it changes, and set `loading` until it is back:

```ts
import { type Column, DataTable, TableQuery } from "#ui/data-table"

const columns: ReadonlyArray<Column<Learner, Msg>> = [
  { id: "name", header: "Name", cell: (learner) => learner.name, sortable: true },
  { id: "ward", header: "Ward", cell: (learner) => learner.ward, hideable: true },
  { id: "score", header: "Score", cell: (learner) => `${learner.score}%`, sortable: true, align: "end" }
]

DataTable(h, {
  id: "learners",
  label: "Learners",
  columns,
  rows: model.page.rows,
  rowId: (learner) => learner.id,
  total: model.page.total,
  query: model.query,
  loading: model.loading,
  onQuery: (query) => Msg.Queried({ query })
})
```

A Command with `mode: "switch"` makes the request, so an older one is dropped when the query changes again. `TableQuery` is a Schema, so it goes over HTTP or into the URL as it is. Add `filters`, row selection with `selected` and `onSelect`, `bulkActions`, a Columns menu with `hidden` and `onHidden`, `onExport` and `onRowOpen` as you need them. A destructive bulk action asks to confirm first.

## Trends in a row

`Sparkline` is a tiny line or bar chart to sit beside a number, such as in a table cell. It is an image whose name says the trend in words, worked out from the series: "Signups: from 12 to 30, highest 34". Pass `summary` to say it yourself:

```ts
import { Sparkline } from "#ui/sparkline"

Sparkline(h, { label: `${ward.name} completions`, values: ward.lastSevenDays })
```

It draws in `var(--chart-1)` unless you pass a `color`, and `kind: "bars"` draws bars.

Each component's page in the [gallery](../components.html) has more examples, and [Accessibility](accessibility.html) says what the charts and tables do for screen readers and the keyboard.
