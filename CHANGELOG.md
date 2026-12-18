# Changelog

What changed in each release. The release workflow copies a version's section
into its GitHub release, so write the section before tagging.

While the version starts with 0, a minor release (0.1 → 0.2) can break what
you built on the last one, and its section says how to move over. A patch
release (0.1.0 → 0.1.1) never does. A new minor of `effect` is always a minor
release of Fibre UI, because Effect UI's APIs are still marked unstable.

## Unreleased

- **`command-palette`: `filter` and `description`.** `filter: "none"` shows the commands as given, for results the app finds itself, such as from a search index; a command's `description` is a second line under its label, read out with it. Both are optional, so nothing you built changes.
- **The docs can be searched.** A Search the docs button in the sidebar, or ⌘K, Ctrl+K or /, opens the command palette over a Pagefind index of the docs, made from their Markdown when the site is built. A link to a docs section now opens at that section.
- **Changes from reviewing every component.** Where an option or label changed shape, the new one is shown here.
  - `attachments`: `labels.remove` and `labels.uploading` take `{ name }` instead of a bare string.
  - `sortable-list`: `labels.handle` takes `{ label }` instead of a bare string (also `block-editor`'s `labels.reorder.handle` and `quiz-question`'s `labels.sortable.handle`).
  - `sources`: `Citation`'s default key is now `citation-<source id>-<index>`, and an external citation's name ends "(opens in a new tab)".
  - `sidebar`: the `nav` id keeps non-Latin letters and loses leading and trailing dashes.
  - `video-player`: caption tracks are identified by their position, not their language, so two tracks in one language work; `VideoPlayerParts.Playback`'s `captions` arg is now a track index (-1 for off).
  - `tabs`: `TabsLink` with `follow: false` renders the link without its `href`, so clicking it no longer navigates.
  - `stepper`: `StepperItem` takes `current`, so a current step whose status is `"error"` keeps `aria-current="step"`.
  - `video-player`: K, J, L, M, C and F work while focus is on the sliders and the Captions and Speed menu buttons.
  - `comparison-table`: `labels.recommended` is now `({ plan }) => string` and words the highlighted plan's whole header ("Team, Recommended").
  - `flashcard`: new `locale`; `labels.position`, `labels.card` and `labels.remove` get their numbers as text written for it.
  - `course-outline`: new label `section({ title, progress })` names each section's toggle; the outline no longer scrolls the page on load.
  - `color-picker`: three-digit hex is written out in full (`onPick` sends `#ffffff` for `#fff`), and a repeated swatch value is offered once.
  - `date-range-picker`: presets that reach past `min` or `max` are disabled.
  - `data-table`: a click or key on a link or button in a cell no longer opens or selects the row; the selection count is read out.
  - `course-player`: no "Exit course" button without `onExit` or `exitHref`.
  - `pagination`: `paginationRange` takes one object: `paginationRange({ page, total, siblings })`.
  - `kbd`: `KbdGroup` takes its keys as an option: `KbdGroup(h, { keys, size })`.
  - `plan`: the `progress` option takes one object: `progress: ({ done, total }) => …`.
  - `pdf-viewer`: labels `of`, `matches` and `loading` take one object with numbers written for `locale`; `PdfPageField` reads the new `ofCount` part; going to a match scrolls it into view.
  - `members-list`: new `membersListLabels`; `labels.role` is replaced by `roleFor({ name })`, and `removeMember({ name })` names the Remove button.
  - `number-field`: stacked steppers are 24×24px, so a stacked group is 50px tall (was 34px).
  - `quiz`: new `labels.empty`, shown when there are no questions.
  - `chart` and the charts built on it: text stays 12px on screen at any width, with axis labels in gutters outside the drawing; new `ChartFigure` options `above`, `gutters` and `minWidth`, and the `growText` helper is gone.
  - `relative-time`: counts round to the nearest unit, stepping up when they reach the next one (59.6 minutes reads "in 1 hour").
  - `calendar` and `range-calendar`: disabled days outside the month fade; in dark mode the days inside a range are a tint, so its first and last days stand out.
  - `tutor-panel`: Escape inside the side panel closes it; new `dir` option, so the resize bar works on right-to-left pages.
  - `billing`: an unknown currency code is written after the amount instead of breaking the block.
  - `course-card`, `log-viewer`, `changelog`: an unreadable date is left out or shown as given instead of breaking the view.
  - `funnel-chart`, `color-picker`, `pricing-table`, `stacked-bar-chart`, `video-player`: repeated labels, values or languages no longer blank the view.
- **`cardForeground` and `popoverForeground` roles.** shadcn's `--card-foreground` and `--popover-foreground` are now theme roles and Tailwind colours, so `text-card-foreground` and `text-popover-foreground` (used by `dialog`, `drawer`, `toast`, `autocomplete`, `sidebar`, and the popups of `popover`, `menu`, `select`, `tooltip` and the rest) make CSS. `Theme.audit` checks each for 4.5:1 on its surface. A theme made with `Theme.make` takes them from the theme it starts from; a theme written out whole needs both, usually the same colour as `foreground`.
- **Every component speaks your language.** Each component takes all its text through a `labels` option, with the English defaults exported beside it (`sortableListLabels`, `toastLabels`…), and those that show numbers or dates take a `locale` and format them with `Intl`. Text with values in it is a function, so a translation can reorder the words. `test/labels.test.ts` draws every component with every label replaced and fails if any English is left.
- **Learning components.** `file-list` (files and how far each has got, with retry and remove), `quiz-question` (one multiple-choice question, and its editor), `quiz` (several questions, then the score), `flashcard` (a deck to flip and swipe through, and its editor), `block-editor` (a lesson's blocks to add, move, delete and rewrite, with the block types registered by the app), `video-player` (an MP4 or HLS video with Fibre's own controls, captions and a transcript, reporting how much was really watched; `hls.js` loads only where the browser can't play HLS), `course-outline`, `tutor-panel` (the course's AI tutor beside the lesson, or in a drawer), `course-player` (outline, lesson and tutor as one page), `review-bar`, `course-card` and `onboarding`.
- **Admin components.** `data-table` (search, filters, sorting, paging and bulk actions, with the server doing the work), `multi-select` (people and groups as chips), `assign-dialog`, `invite-form` (typed emails or a CSV, read by its own small parser), `date-range-picker`, `stacked-bar-chart`, `billing`, `language-switcher` (each language named in itself) and `relative-time`.
- **Citation previews.** A source can carry its `page` and the quoted `passage`; its citation then opens a preview on hover and focus, and `onOpen` lets the app open the document there. The PDF viewer takes a `highlight` to mark the passage on the page.
- **AG-UI bridge.** `Bridge.fromStreamParts` passes `effect/ai`'s tool-approval requests through as AG-UI interrupts, and `Bridge.toPrompt` turns the answers back. `Run.apply` restores a conversation from `MESSAGES_SNAPSHOT`, and `Run.toMessages` sends it back to a server. The site's agent page talks to a real model.
- **Themes and tokens.** `Theme`, a Schema for a whole theme: every colour role, agent state colours, chart colours, shape, density and motion. `Theme.toCss` writes one as CSS variables, and `Theme.audit` and `Theme.contrast` check a theme's WCAG contrast, and the starter themes, `fibre` and `effect`, pass it in light and dark.
- **Run.** An agent's run as a Schema value, folded from the AG-UI events `effect/ai` streams by `Run.apply`: messages, reasoning, tool calls, steps, approvals and the run's state.
- **138 components** in a shadcn registry, with no dependency on any other registry: Fibre's own styled version of all 63 Effect UI kit components (buttons, fields, pickers, calendars, menus, dialogs, toasts, tables and the rest), plus `@fibre/utils` for `cn`, and 75 blocks built from them: forms and pickers (password, search, segmented control, choice cards, colour picker), data display (description list, status dot, progress ring, sparkline, stat cards, leaderboard, bullet chart, user card, activity feed, JSON, diff and log viewers), charts (bar, line, area, donut, scatter, radar, funnel, heatmap, calendar heatmap, gauge), navigation, layout (app shell, page header, banner), page blocks (hero, logo cloud, stats band, testimonials, FAQ, newsletter form, pricing and comparison tables, feature and team grids, changelog, CTA band, error page), app blocks (sign-in form, members list, settings section, notification settings), and the agent and chat blocks.
- **Fibre's look.** A point of view on top of the kit's unstyled parts: technical and calm, with 6px corners, hairline borders, a teal brand, monospaced labels and tabular figures. It lives in the components themselves, the `fibre` theme and `fibre-ui/tailwind.css`.
- **Icons.** `@fibre/icon` draws any Lucide icon in the theme's colour and stroke (`--icon-stroke`), hidden from screen readers unless it's labelled. Components that use it install `lucide` with them.
- **A showcase site** with a mock agent to try, the theme's colours, and a page for every component, each with a live demo, its install command, when to use it and when not to, usage, an API table read from the code, keyboard, accessibility, motion and responsive notes, notes for AI assistants, and related components. A design page sets out the principles and every token, with each theme's contrast measured. An icons page lists all 2,181 Lucide icons in the theme, searchable by name or meaning, with the code for each.
