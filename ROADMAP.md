# Roadmap

Fibre UI aims to be the centre of a design system for Effect UI: the theme and
tokens a team's own components grow from, and components for agent interfaces
on top.

## 1. Themes and tokens

- [x] A theme as a Schema: the colour of each role in light and dark, the shape, and custom tokens
- [x] `Theme.make`: a theme from another, changing only what is given, checked as a whole
- [x] `Theme.toCss`: a theme as CSS variables, picked with `data-theme` and the `dark` class
- [x] Role names shared with effectcn, so its components take a Fibre UI theme as it is
- [x] Two starter themes, `effect` and `fibre`, with text contrast checked in a test
- [x] `fibre-ui/tailwind.css`: every role as a Tailwind colour, the radii, shadows and `dark:`; checked with Tailwind's own compiler
- [x] `Theme.toTailwindCss`: custom tokens as Tailwind colours
- [x] Roles for an agent's state: `agentWorking`, `agentWaiting`, `agentDone` and `agentFailed`, each with a `…Wash`; readable as text on the background and on the wash
- [x] Density (`spacing`, the unit Tailwind sizes everything from, with `Theme.density`) and motion (`durationFast`, `durationSlow`, `easing`)

## 1b. Components

Fibre UI leans on effectcn's 66 components for the basics and builds what
effectcn lacks, as a shadcn registry (`@fibre/<name>`).

- [x] The registry: `public/r/`, built from `ui/` by `bun run registry:build`, with each item's effectcn and Fibre UI dependencies worked out from its imports
- [x] `agent-status`, `copy-button`, `code-block`
- [ ] More of what effectcn lacks: command palette, sidebar, sortable list, typeahead, input group, stat card, chart, carousel, resizable panels, hover card, sheet, segmented control, tag input, tree view, inline editable text, keyboard shortcut list, avatar group, banner

## 2. Theme builder

- [ ] A page to pick colours, radius, fonts and density, with every component updating as you go
- [ ] Copy the theme out as CSS or as a `Theme.make` call
- [ ] A contrast check on every pair the builder can change

## 3. Agent core

- [x] A headless `Run` model fed by `effect/ai`'s AG-UI events: messages, streamed text, tool calls, reasoning, steps, interrupts, errors; a Schema, so it sits in a component's model
- [ ] Approval of a tool call: `effect/ai`'s `Tool` has `needsApproval`, and AG-UI pauses a run with an interrupt
- [x] Tested with events from `effect/ai`'s own `AgUi.fromStreamParts`, not hand-written ones
- [x] `message-list`: on the kit's `VirtualList` (`followEnd`, `contentAlignment`, `scrollTo` End), with a jump back that keeps focus; checked in a browser
- [x] `Run.announcement` and `chat-announcer`: a finished reply is said once, never word by word, and so is a run that waits, fails or stops
- [ ] Sub-agents: `SUBAGENT_*` events and `subagentRunId` are not drawn yet
- [ ] `MESSAGES_SNAPSHOT`, to restore a conversation after a reconnect

## 4. Agent blocks

- [ ] A streaming answer
- [ ] A tool-call card
- [ ] An approval request
- [ ] Reasoning
- [ ] A chat composer
- [ ] An activity log

## 5. Docs site

- [ ] Docs, with live examples against a mock agent that needs no API key
- [ ] One example against a real model through `effect/ai`'s `AgUiServer`

## 6. First release

- [ ] 0.1.0 on npm
- [ ] Offer the blocks to effectcn's registry
- [ ] A post in Effect's Discord
