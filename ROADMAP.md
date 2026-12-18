# Roadmap

Fibre UI aims to be the centre of a design system for Effect UI: the theme and
tokens a team's own components grow from, and components for agent interfaces
on top.

## 1. Themes and tokens

- [x] A theme as a Schema: the colour of each role in light and dark, the shape, and custom tokens
- [x] `Theme.make`: a theme from another, changing only what is given, checked as a whole
- [x] `Theme.toCss`: a theme as CSS variables, picked with `data-theme` and the `dark` class
- [x] Role names shared with shadcn, so a shadcn-style component takes a Fibre UI theme as it is
- [x] Two starter themes, `effect` and `fibre`, with text contrast checked in a test
- [x] `fibre-ui/tailwind.css`: every role as a Tailwind colour, the radii, shadows and `dark:`; checked with Tailwind's own compiler
- [x] `Theme.toTailwindCss`: custom tokens as Tailwind colours
- [x] Roles for an agent's state: `agentWorking`, `agentWaiting`, `agentDone` and `agentFailed`, each with a `…Wash`; readable as text on the background and on the wash
- [x] Density (`spacing`, the unit Tailwind sizes everything from, with `Theme.density`) and motion (`durationFast`, `durationSlow`, `easing`)

## 1b. Components

Fibre UI publishes every component itself, as a shadcn registry
(`@fibre/<name>`): its own styled version of each Effect UI kit component, and
the blocks built from them. It depends on nothing but Effect, Tailwind CSS and
`tailwind-merge`.

- [ ] Fibre's own version of all 63 Effect UI kit components, written on `effect/ui/kit` in Fibre's design, with `@fibre/utils` for `cn`; no dependency on effectcn

- [x] The registry: `public/r/`, built from `ui/` by `bun run registry:build`, with each item's dependencies worked out from its imports
- [x] `agent-status`, `copy-button`, `code-block`
- [x] `sortable-list` (the kit's `SortableList`, with a landing line), `tag-input`, `inline-edit`, `stat-card`, `shortcut-list`
- [x] `command-palette` (the kit's `Dialog` and an inline `Autocomplete`), `sidebar`, `tree-view`, `resizable-panels` (a headless `ResizableSplit` with parts), `carousel`, `chart`
- [x] Chart colours: `chart1`–`chart5` roles, 3:1 against the background in every starter theme
- [x] Batch 3, general: `password-input`, `search-input`, `segmented-control`, `choice-cards`, `color-picker`, `description-list`, `status-dot`, `banner`, `page-header`, `app-shell`, `progress-ring`, `sparkline`, `table-of-contents`, `pricing-table`, `feature-grid`
- [ ] `tree-view`: type-ahead to a node by its first letters, and `*` to open every sibling
- [ ] `chart`: tooltips on hover and focus, negative values, stacked bars
- Covered by the kit components, so not built separately: input group (`input`), avatar group (`avatar`), hover card (`preview-card`), banner (`alert`), sheet (`drawer`, any side), typeahead (`autocomplete`, `combobox`)

## 1c. The catalogue: 200+ components

Fibre UI is a design system for whole products, not a chat kit. The target is
over 200 components, counting the 63 kit components: everything below. Ticked ones are built.

**Forms and input**
- [x] password-input, search-input, segmented-control, choice-cards, color-picker
- [ ] listbox, multi-select, mention-input, phone-input, currency-input, range-slider with two thumbs
- [ ] date-range-picker, month-picker, time-picker, duration-input
- [ ] file-list (uploads with progress), image-upload, avatar-upload, signature-pad
- [ ] emoji-picker, icon-picker, rich-text-editor, code-editor, json-editor
- [ ] form-wizard (steps with validation), inline-form row, editable-table cell

**Data display**
- [x] description-list, status-dot, progress-ring, sparkline
- [ ] data-table (with effect-table), tree-table, kanban-board, calendar (month, week, agenda), gantt
- [x] bullet-chart (metric with target), leaderboard, user-card
- [x] activity-feed, diff-viewer, json-viewer, log-viewer
- [ ] stat-group, contact-card, profile-header, comment-thread, file-tree with icons
- [ ] tag-group, chip filters, key-value editor, number-ticker, relative-time, countdown
- [ ] image-gallery, lightbox, video-player, audio-player, qr-code, map placeholder

**Charts**
- [x] area (and stacked), pie and donut, scatter, radar, funnel, heatmap, gauge, calendar heatmap; ChartFigure for charts of your own
- [ ] stacked and horizontal bar, treemap, sankey, histogram, box plot, candlestick

**Navigation**
- [x] table-of-contents
- [ ] top-bar, bottom-nav, mega-menu, scrollspy, back-to-top, link, anchor-heading, tab-nav, step-nav, filter-bar, sort-menu, view-switcher

**Overlays and feedback**
- [x] banner
- [ ] notification-center, inbox list, confirm-popover, tour and coachmarks, spotlight, loading-overlay, progress-tracker, upload-toast, cookie-consent, session-timeout

**Layout**
- [x] app-shell, page-header
- [ ] section, stack, cluster, grid, container, split-view, masonry, aspect-ratio, sticky action-bar, dock, floating-panel, bento-grid

**Page blocks**
- [x] pricing-table, feature-grid, hero, logo-cloud, testimonials, faq, cta-band, stats-band, team-grid, comparison-table, changelog, newsletter-form, error-page
- [ ] logo-marquee, blog-card, footer

**App blocks**
- [x] sign-in-form (sign in and sign up), members-list, settings-section, notification-settings
- [ ] reset-password, two-factor, profile, billing and plans, invite form, onboarding, dashboard, file manager, inbox, calendar app, kanban app

**Agent apps** (see 4)
- [ ] question, thread-list, launcher, context-meter, branch-picker, checkpoints, model-selector, artifact canvas, voice input, agent team and handoffs, trace viewer, decision inbox

## 2. Theme builder

- [ ] A page to pick colours, radius, fonts and density, with every component updating as you go
- [ ] Copy the theme out as CSS or as a `Theme.make` call
- [ ] A contrast check on every pair the builder can change

## 3. Agent core

- [x] A headless `Run` model fed by `effect/ai`'s AG-UI events: messages, streamed text, tool calls, reasoning, steps, interrupts, errors; a Schema, so it sits in a component's model
- [x] Approval of a tool call: `Run.answer` clears the interrupt, marks the call `running` or `denied`, and gives the AG-UI `resume` entry, whose payload matches `effect/ai`'s `tool-approval-response`
- [x] A server-side bridge: `Bridge.fromStreamParts` passes on the approval requests `AgUi.fromStreamParts` drops, as AG-UI interrupts, and `Bridge.toPrompt` reads the answers back for `effect/ai`; checked end to end against a real `LanguageModel` and toolkit; the site's `agent.html` talks to a real model through it
- [x] Tested with events from `effect/ai`'s own `AgUi.fromStreamParts`, not hand-written ones
- [x] `message-list`: on the kit's `VirtualList` (`followEnd`, `contentAlignment`, `scrollTo` End), with a jump back that keeps focus; checked in a browser
- [x] `Run.announcement` and `chat-announcer`: a finished reply is said once, never word by word, and so is a run that waits, fails or stops
- [ ] Sub-agents: `SUBAGENT_*` events and `subagentRunId` are not drawn yet
- [x] `MESSAGES_SNAPSHOT`, to restore a conversation after a reconnect; `Run.toMessages` gives the conversation back as AG-UI messages for the next run

## 4. Agent blocks

The first six checked in a browser on the dev page, with the keyboard, against a mock agent that thinks, searches and asks.

- [x] `chat-message`: a caret and `aria-busy` while streaming, a copy button once done, the speaker named for screen readers; Markdown passed in as `content`
- [x] `tool-call`: a native `<details>`, arguments and result pretty-printed
- [x] `approval-request`: a labelled region with the question, the arguments, approve, deny and an optional reason
- [x] `reasoning`: folded away, "Thinking" while it streams
- [x] `chat-composer`: Enter sends, Shift+Enter breaks the line, IME-safe; send turns into stop while working
- [x] `activity-log`: a `timeline`, built from a run by `activityOf`
- [x] `markdown`: Effect UI's own parser and renderer, lenient while a reply streams; no raw HTML, links limited to `http(s):`, `mailto:`, `tel:` and relative; images shown as links so a model's URL is never fetched; `[n]` becomes a citation
- [x] From a survey of AI Elements, assistant-ui, prompt-kit, CopilotKit and shadcn's chat set: `sources` (and `Citation`), `suggestions`, `message-actions`, `shimmer`, `plan`, `run-notice` (`noticeOf(run)`), `attachments` (and an attach button and file paste in `chat-composer`)
- [ ] `question`: a mid-run question beyond approve or deny (options, a short form), as an interrupt
- [ ] Thread list (history) and a chat launcher (popup or side panel)
- [ ] Context meter, branch picker, checkpoints
- [ ] Tool results with their own views: a registry of renderers by tool name

## 5. Docs site

- [x] Showcase site (`site/`, GitHub Pages): a home page with live components from every group, the rich text editor, PDF viewer and icons, and a live agent against a mock that needs no API key, a theme and dark-mode switch, and a page per component (generated by `site/pages.ts`) with a live demo, its install command and full documentation
- [ ] A page per component: its props, keyboard and accessibility notes, and the source to copy
- [ ] A theme builder: pick the colours, check contrast live, copy the CSS
- [ ] One example against a real model through `effect/ai`'s `AgUiServer`

## 6. First release

- [x] Release workflow, changelog and versioning policy
- [x] Contributing guide, code of conduct, security policy, issue and pull request templates, Dependabot (CodeQL was removed while the repository was private)
- [x] Lint, accessibility scans and browser tests in CI, and an install check in a new project
- [x] The registry served from the site, published with it on every push to main and for each release tag
- [x] 0.1.0 on npm (by hand the first time, then trusted publishing)
- [ ] A post in Effect's Discord
