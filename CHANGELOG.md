# Changelog

What changed in each release. The release workflow copies a version's section
into its GitHub release, so write the section before tagging.

While the version starts with 0, a minor release (0.1 → 0.2) can break what
you built on the last one, and its section says how to move over. A patch
release (0.1.0 → 0.1.1) never does. A new minor of `effect` is always a minor
release of Fibre UI, because Effect UI's APIs are still marked unstable.

## Unreleased

- **Every component speaks your language.** Each component takes all its text through a `labels` option, with the English defaults exported beside it (`sortableListLabels`, `toastLabels`…), and those that show numbers or dates take a `locale` and format them with `Intl`. Text with values in it is a function, so a translation can reorder the words. `test/labels.test.ts` draws every component with every label replaced and fails if any English is left.
- **Learning components.** `file-list` (files and how far each has got, with retry and remove), `quiz-question` (one multiple-choice question, and its editor), `quiz` (several questions, then the score), `flashcard` (a deck to flip and swipe through, and its editor) and `block-editor` (a lesson's blocks to add, move, delete and rewrite, with the block types registered by the app).
- **Citation previews.** A source can carry its `page` and the quoted `passage`; its citation then opens a preview on hover and focus, and `onOpen` lets the app open the document there. The PDF viewer takes a `highlight` to mark the passage on the page.
- **AG-UI bridge.** `Bridge.fromStreamParts` passes `effect/ai`'s tool-approval requests through as AG-UI interrupts, and `Bridge.toPrompt` turns the answers back. `Run.apply` restores a conversation from `MESSAGES_SNAPSHOT`, and `Run.toMessages` sends it back to a server. The site's agent page talks to a real model.
- **Themes and tokens.** `Theme`, a Schema for a whole theme: every colour role, agent state colours, chart colours, shape, density and motion. `Theme.toCss` writes one as CSS variables, and `Theme.audit` and `Theme.contrast` check a theme's WCAG contrast, and the starter themes, `fibre` and `effect`, pass it in light and dark.
- **Run.** An agent's run as a Schema value, folded from the AG-UI events `effect/ai` streams by `Run.apply`: messages, reasoning, tool calls, steps, approvals and the run's state.
- **138 components** in a shadcn registry, with no dependency on any other registry: Fibre's own styled version of all 63 Effect UI kit components (buttons, fields, pickers, calendars, menus, dialogs, toasts, tables and the rest), plus `@fibre/utils` for `cn`, and 75 blocks built from them: forms and pickers (password, search, segmented control, choice cards, colour picker), data display (description list, status dot, progress ring, sparkline, stat cards, leaderboard, bullet chart, user card, activity feed, JSON, diff and log viewers), charts (bar, line, area, donut, scatter, radar, funnel, heatmap, calendar heatmap, gauge), navigation, layout (app shell, page header, banner), page blocks (hero, logo cloud, stats band, testimonials, FAQ, newsletter form, pricing and comparison tables, feature and team grids, changelog, CTA band, error page), app blocks (sign-in form, members list, settings section, notification settings), and the agent and chat blocks.
- **Fibre's look.** A point of view on top of the kit's unstyled parts: technical and calm, with 6px corners, hairline borders, a teal brand, monospaced labels and tabular figures. It lives in the components themselves, the `fibre` theme and `fibre-ui/tailwind.css`.
- **Icons.** `@fibre/icon` draws any Lucide icon in the theme's colour and stroke (`--icon-stroke`), hidden from screen readers unless it's labelled. Components that use it install `lucide` with them.
- **A showcase site** with a mock agent to try, the theme's colours, and a page for every component, each with a live demo, its install command, when to use it and when not to, usage, an API table read from the code, keyboard, accessibility, motion and responsive notes, notes for AI assistants, and related components. A design page sets out the principles and every token, with each theme's contrast measured. An icons page lists all 2,181 Lucide icons in the theme, searchable by name or meaning, with the code for each.
