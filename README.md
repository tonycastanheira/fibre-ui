# Fibre UI

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-%E2%98%95-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/tonycast)

The design system for [Effect UI](https://effect.website) apps.

Fibre UI is where a design system for Effect UI starts: a theme as a Schema,
written out as CSS variables, and a growing library of components you install
as source: every control the Effect UI kit provides, styled with Fibre's look,
and the data display, navigation, layout, page blocks and agent pieces built
from them, on `effect/ai`. It covers a whole product, not just a chat box.

See them all live on the [showcase site](https://tonycastanheira.github.io/fibre-ui/),
or run it yourself with `bun run dev` (port 5200).

It is a community project, not part of Effect. It is early: nothing is
published yet.

## A theme of your own

Start from a theme that is close, change what differs, and add the tokens only
your product needs:

```ts
import { Theme } from "fibre-ui"

export const acme = Theme.make({
  name: "acme",
  from: Theme.fibre,
  light: { brand: "#7c3aed", ring: "#7c3aed" },
  dark: { brand: "#a78bfa", ring: "#a78bfa" },
  shape: { radius: "6px" },
  custom: { "highlight": { light: "#7c3aed", dark: "#a78bfa" } }
})

const css = Theme.toCss({ theme: acme, isDefault: true })
```

`make` checks the whole theme. A missing role, an empty colour, a misspelt
role or a token name that can't be a CSS variable fails when the theme is
made.

The page picks a theme with `data-theme="acme"` on the root element and dark
mode with the `dark` class.

### Check its contrast

`Theme.audit` measures every pair a component relies on, in light and dark:
text on the fill it sits on needs 4.5:1, and the focus ring, status and chart
colours need 3:1 against the background. Put it in a test, so a colour change
that breaks contrast fails the build:

```ts
expect(Theme.audit(acme).filter((check) => !check.passes)).toEqual([])
```

It measures hex colours. A pair with another kind of CSS colour, such as
`oklch(…)`, has no ratio and doesn't pass: check those in a browser.
`Theme.contrast({ foreground, background })` gives one ratio.

## Density and motion

`shape.spacing` is the unit Tailwind works every padding, gap and height out
from, so one value makes the whole interface tighter or roomier. `Theme.density` has `compact`, `comfortable` (Tailwind's
own) and `spacious`:

```ts
const dense = Theme.make({ name: "dense", from: Theme.fibre, shape: { spacing: Theme.density.compact } })
```

`durationFast`, `durationSlow` and `easing` set the motion. A Tailwind
transition with no duration class (`transition-colors`) takes `durationFast`
and the theme's curve; `ease-standard` and `duration-(--duration-slow)` use
them by name. A class with a fixed time, such as `duration-150`, keeps it.
People who ask for reduced motion get none.

## Agent states

Four roles show where an agent's run, a tool call or a step stands:
`agentWorking`, `agentWaiting` (paused for you, such as an approval),
`agentDone` and `agentFailed`. Each has a `…Wash` to put behind it. In
Tailwind they are `text-agent-waiting`, `bg-agent-waiting-wash` and so on.

The starter themes keep each one readable as text, on the background and on
its wash. Pair a state's colour with an icon or a word: colour alone doesn't
tell everyone.

## Chart colours

`chart1` to `chart5` colour a chart's series in order, as `--chart-1` to
`--chart-5` (shadcn's names) and `bg-chart-1` and so on in Tailwind. The starter
themes keep each at 3:1 or more against the background, the minimum for a mark
in a chart.

## With Tailwind CSS

`fibre-ui/tailwind.css` names every role as a Tailwind colour, with the radii,
the shadows and a `dark:` variant for the `dark` class:

```css
@import "tailwindcss";
@import "fibre-ui/tailwind.css";
@import "./themes.css";
```

`themes.css` is what `Theme.toCss` writes. Then `bg-brand`,
`text-muted-foreground`, `rounded-lg` and `shadow-float` follow whichever theme
the page picks.

It also sets a few defaults every component relies on: tabular figures in tables, meters and number fields; a
monospaced face for code and keys; a 2 pixel focus outline in the ring colour;
balanced headings; and, for people who ask for reduced motion, no motion at
all. Each rule has the lowest specificity, so a class on a component still
wins. The [design page](https://tonycastanheira.github.io/fibre-ui/design.html)
shows the whole system.

Custom tokens need naming too. `Theme.toTailwindCss({ themes })` writes the
`@theme` block for them, so `highlight` gives `bg-highlight`. Add its output to the
same stylesheet.

## An agent's run

`Run` holds a run as one value: messages and reasoning as they stream, tool
calls and their results, the step under way, and whether the run is working,
waiting for you, done or failed. `Run.apply` folds each AG-UI event from
`effect/ai` into it, so a component keeps a `Run` in its model:

```ts
import { Run } from "fibre-ui"

// In `update`, for each event from the server:
const next = Run.apply(model.run, event)
```

## Components

Fibre UI's components are added as source with the shadcn CLI. Each is
written on the Effect UI kit (`effect/ui/kit`), which gives the behaviour,
keyboard and ARIA; Fibre gives the look. Name the registry in your
`components.json`:

```json
{
  "registries": {
    "@fibre": "https://tonycastanheira.github.io/fibre-ui/r/{name}.json"
  }
}
```

That address follows the latest release. To stay on one release, name its tag
instead, such as
`https://raw.githubusercontent.com/tonycastanheira/fibre-ui/v0.1.0/public/r/{name}.json`:
a component then only changes when you move the tag.

Then add a component; the Fibre components it builds on come with it:

```bash
bunx shadcn@latest add @fibre/code-block
```

| Component | What it is |
| --- | --- |
| `agent-status` | Where an agent's run, a tool call or a step stands, as an icon and a word |
| `copy-button` | Copies text, shows a tick, and says so to a screen reader |
| `code-block` | Code with a title and a copy button |
| `icon` | Any Lucide icon in the theme's colour and stroke, hidden from screen readers unless labelled |
| `message-list` | A conversation that follows a streaming reply, stops when the reader scrolls up, and offers a jump back |
| `chat-announcer` | Says a finished reply, and when a run waits, fails or stops, to a screen reader |
| `chat-message` | One message, with a caret while it streams and a copy button once done |
| `chat-composer` | Enter sends, Shift+Enter breaks the line; send becomes stop while the agent works |
| `tool-call` | A tool call's name and state, opening to its arguments and result |
| `approval-request` | A run paused for you: the question, the arguments, approve or deny |
| `reasoning` | The agent's reasoning, folded away |
| `activity-log` | What a run did, as a timeline |
| `markdown` | A reply's Markdown with Effect UI's parser: no raw HTML, safe links, images as links, `[n]` citations |
| `sources` | The sources an answer used, as numbered cards, and `Citation` for the marker in the text |
| `suggestions` | Prompts to start from or follow a reply with |
| `message-actions` | Copy, ask again, and thumbs up or down for a reply |
| `shimmer` | "Thinking…" before the first word, still text with reduced motion |
| `plan` | The agent's plan as a checklist that fills in as it works |
| `run-notice` | A failed or stopped run in the conversation, with a retry |
| `attachments` | Files on a message with upload progress; the composer gets an attach button and file paste |
| `sortable-list` | Rows to put in order by dragging or with the keyboard, with a landing line |
| `tag-input` | A field that collects tags |
| `inline-edit` | Text that turns into a field when pressed |
| `stat-card` | A number, its name and how it changed |
| `shortcut-list` | Keyboard shortcuts in groups, ⌘ on a Mac and Ctrl elsewhere |
| `command-palette` | A searchable list of commands in a dialog, for ⌘K |
| `sidebar` | An app's navigation down the side, collapsing to icons |
| `tree-view` | Nested nodes such as files, with the tree keyboard |
| `resizable-panels` | Two panels with a bar to drag or move with the arrow keys |
| `carousel` | Slides one at a time; never moves by itself |
| `chart` | A bar or line chart with a legend and its numbers as a table |
| `password-input` | A password field with a show/hide toggle and the right autocomplete |
| `search-input` | A search field with a clear button and an optional shortcut hint |
| `segmented-control` | One option on at a time, such as a view switcher |
| `choice-cards` | Radio buttons as cards with a description and a price |
| `color-picker` | Swatches named in words, and any colour from the browser's picker |
| `description-list` | Facts about one thing, terms beside their details |
| `status-dot` | A coloured dot that always comes with its word |
| `banner` | A page or section message in four tones, dismissible |
| `page-header` | Breadcrumbs, title, description, facts and actions at the top of a page |
| `app-shell` | Sidebar, top bar and a scrolling page, responsive to its own width |
| `progress-ring` | Progress as a ring, read out as a number |
| `sparkline` | A tiny line or bar chart, named with a summary in words |
| `table-of-contents` | Links to a page's headings, the current one marked |
| `pricing-table` | Plans side by side, one featured |
| `feature-grid` | What a product does, as short cards |
| `area-chart` | Filled lines, side by side or stacked to a total |
| `donut-chart` | Parts of a whole as a ring or pie, each share written out |
| `scatter-chart` | Points on two axes, a colour and shape per group |
| `radar-chart` | Profiles compared on the same measures |
| `funnel-chart` | Each step's number and the conversion from the step before |
| `heatmap` | A table of numbers shaded by size |
| `gauge` | One number on a scale with named bands |
| `calendar-heatmap` | A day per square, shaded by count, with month totals |
| `bullet-chart` | A number against its target |
| `leaderboard` | A ranked list with bars against the top entry |
| `json-viewer` | A JSON value as a tree that opens and closes |
| `diff-viewer` | Added and removed lines between two texts, plus `diffLines` |
| `log-viewer` | Log lines with levels in words, filterable |
| `activity-feed` | What people have done, newest first |
| `user-card` | A person at a glance, with facts and actions |
| `hero` | The top of a landing page: heading, sentence, actions, picture |
| `logo-cloud` | Customers' logos, each named |
| `stats-band` | Headline numbers, each read with what it counts |
| `testimonials` | Quotes with who said them |
| `faq` | Questions that open to answers, on native details |
| `newsletter-form` | An email sign-up that announces the result |
| `comparison-table` | Plans compared feature by feature |
| `team-grid` | The people behind a product |
| `changelog` | Releases on a timeline, changes tagged in words |
| `cta-band` | A closing call to action |
| `error-page` | A 404 or 500 page that says what to do next |
| `sign-in-form` | Sign in or sign up, ready for password managers |
| `members-list` | A team's members, roles and removal |
| `settings-section` | One part of a settings page with its own footer |
| `notification-settings` | Topics by channels, a named checkbox in each cell |

## Icons

`@fibre/icon` draws any of [Lucide](https://lucide.dev)'s icons in the theme:
it takes the text colour and the theme's `--icon-stroke` (1.75 in
`fibre-ui/tailwind.css`), so every icon on a page changes together. Import
icons by name from the `lucide` package, which the CLI installs with it:

```ts
import { Download } from "lucide"
import { Icon } from "#ui/icon"

h.button.attr("type", "button").children(Icon(h, { icon: Download }), "Download")
```

An icon is hidden from screen readers unless it has a `label`, because the
button or link around it carries the name. The
[icons page](https://tonycastanheira.github.io/fibre-ui/icons.html) lists all of
them, with search by name or meaning.

## Coming from shadcn

The roles use shadcn's CSS variable names (`--background`, `--primary`,
`--muted-foreground`, `--radius`, …), so a component written for a shadcn-style
theme takes a Fibre UI theme as it is. `Theme.effect` is plain black on white,
for a project that wants a neutral start.

## Versions

Fibre UI is at 0.x. Until 1.0, a minor release (0.1 → 0.2) can break what
you built on the last one, and [the changelog](CHANGELOG.md) says how to move
over; a patch release never does. Effect UI's APIs are still marked unstable,
so Fibre UI follows one minor of `effect` at a time (`~4.2.1` today), and a new
minor of `effect` is always a minor release here.

The registry on the site is the latest release's. A component you add is your
code from then on: a new release changes nothing in your project until you add
the component again.

## Contributing

Issues and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).
Report a security problem privately, as [SECURITY.md](SECURITY.md) says, not in
an issue.

## Support

Fibre UI is built in spare evenings, one component at a time. If it saved you
an afternoon, or you'd just like to see it reach 1.0 sooner, you can
[☕ buy me a coffee](https://buymeacoffee.com/tonycast). Every cup turns into
more code, and is hugely appreciated.

<a href="https://buymeacoffee.com/tonycast"><img src="https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=%E2%98%95&slug=tonycast&button_colour=FFDD00&font_colour=000000&font_family=Inter&outline_colour=000000&coffee_colour=ffffff" alt="Buy me a coffee" height="44"></a>

## Licence

MIT. The components build on the Effect UI kit, part of
[Effect](https://github.com/Effect-TS/effect), also MIT. Icons are
[Lucide](https://lucide.dev)'s, ISC licensed, installed from its own package.
