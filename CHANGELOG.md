# Changelog

What changed in each release. The release workflow copies a version's section
into its GitHub release, so write the section before tagging.

While the version starts with 0, a minor release (0.1 → 0.2) can break what
you built on the last one, and its section says how to move over. A patch
release (0.1.0 → 0.1.1) never does. A new minor of `effect` is always a minor
release of Fibre UI, because Effect UI's APIs are still marked unstable.

## Unreleased

- **Themes and tokens.** `Theme`, a Schema for a whole theme: every colour role, agent state colours, chart colours, shape, density and motion. `Theme.toCss` writes one as CSS variables, and `Theme.audit` and `Theme.contrast` check a theme's WCAG contrast, and the starter themes, `fibre` and `effect`, pass it in light and dark.
- **Run.** An agent's run as a Schema value, folded from the AG-UI events `effect/ai` streams by `Run.apply`: messages, reasoning, tool calls, steps, approvals and the run's state.
- **75 components** in a shadcn registry, built on effectcn's: forms and pickers (password, search, segmented control, choice cards, colour picker), data display (description list, status dot, progress ring, sparkline, stat cards, leaderboard, bullet chart, user card, activity feed, JSON, diff and log viewers), charts (bar, line, area, donut, scatter, radar, funnel, heatmap, calendar heatmap, gauge), navigation, layout (app shell, page header, banner), page blocks (hero, logo cloud, stats band, testimonials, FAQ, newsletter form, pricing and comparison tables, feature and team grids, changelog, CTA band, error page), app blocks (sign-in form, members list, settings section, notification settings), and the agent and chat blocks.
- **Fibre's look.** A point of view on top of effectcn's neutral styling: technical and calm, with 6px corners, hairline borders, a teal brand, monospaced labels and tabular figures. It lives in the `fibre` theme and in `fibre-ui/tailwind.css`, so it reaches effectcn's components too.
- **A showcase site** with a mock agent to try, the theme's colours, and a page for every component: Fibre UI's own and effectcn's styling of each Effect UI kit component, each with a live demo, its install command, when to use it and when not to, usage, an API table read from the code, keyboard, accessibility, motion and responsive notes, notes for AI assistants, and related components. A design page sets out the principles and every token, with each theme's contrast measured.
