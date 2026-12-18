---
description: What Fibre UI promises about contrast, keyboard, focus, colour and motion, how each promise is checked, and what stays your app's job.
---

# Accessibility

Fibre UI aims to be accessible by default: you shouldn't have to fix a component before everyone can use it. This page says what it promises, how each promise is tested, and what only your app can do.

## What Fibre promises

### Contrast you can read

Text keeps 4.5:1 against what it sits on (WCAG 1.4.3). The focus ring, `brand`, the status colours and the chart colours keep 3:1 against the background, and a field's `input` border keeps 3:1 against the page, a card and a muted panel (WCAG 1.4.11). This holds in light and dark, in both starter themes.

These numbers are measured, not eyeballed. `Theme.audit` works out every pair from the theme itself, `test/Theme.test.ts` fails if any starter theme misses one, and the [design page](../design.html) shows the table. Run the same check on your own theme, as [Themes](themes.html) shows.

### Everything works by keyboard

Each component is written on the Effect UI kit, `effect/ui/kit`. The kit gives the behaviour, the keyboard and the ARIA: roles, states, labels and where focus goes. Fibre gives the look. Even `sortable-list`, which you reorder by dragging, is the kit's `SortableList` underneath, so every row also moves with the arrow keys.

### Focus you can see

Everything reached by keyboard shows a 2 pixel outline in the theme's `ring` colour, 2 pixels clear of the control. It shows on `:focus-visible` only, so a mouse click doesn't draw it. In Windows high contrast mode it takes the system's highlight colour, and a checked, selected or current item keeps an outline too.

### Status is never colour alone

Calm colour is one of Fibre's principles: neutrals carry the page, and colour marks what matters. But a colour doesn't tell everyone, so status always comes with a word or an icon:

- `agent-status` shows a run's state as an icon and a word;
- `status-dot` always comes with its word;
- `chart` gives its numbers as a table, and `donut-chart` writes each share out;
- `diff-viewer` and `log-viewer` say what a line is in words, not only in colour.

When you use the status and agent colours yourself, do the same.

### Motion that stops when asked

State changes take a fast step, things that open and close take a slow one, and only progress loops. For people who ask their system for reduced motion, every animation and transition finishes at once, and smooth scrolling stops. See [Density and motion](density-and-motion.html).

### Targets large enough to hit

WCAG 2.5.8 asks for targets of at least 24 pixels. If you make a theme with `Theme.density.compact`, keep controls at `h-7` or taller, or they drop below it.

### Text you can translate

Every component takes all of its text through its options, with English defaults. Nothing is fixed in English, so an app can ship in any language.

## How it's checked

### Unit tests

`bun run validate` runs lint, the type checker and the tests. Among them:

- `test/Theme.test.ts` audits the starter themes' contrast.
- `test/components.test.ts` and the tests beside it mount components with Effect UI's test host, `TestHost` from `effect/ui/testing`, then press keys, type and click, and check roles, names, ARIA attributes and where focus goes.
- `test/labels.test.ts` draws each component with every label replaced, and fails if any English default still shows, as text or as an attribute a person can hear or read.
- `test/tailwind.test.ts` runs Tailwind's compiler over `fibre-ui/tailwind.css` and checks the classes it writes.

### In a real browser

```bash
bun run test:browser
```

This builds the site, serves it on port 5201 and runs `e2e/site.e2e.ts` and the other Playwright tests in Chromium. It runs axe-core, the checker behind most accessibility tools, with real layout, so colour contrast is measured on the page:

- the home, components, design, icons and agent pages, in both themes, light and dark;
- every component page, in the Fibre theme light and the Effect theme dark.

The same tests check what the unit tests' host can't show: real focus, dragging, and the keyboard in the command palette, the tree view, the resizable panels and the icons page.

## On each component page

Every component page in the [gallery](../components.html) ends with its guidelines, folded away. They include:

- **Keyboard**: a table of every key it responds to, and what each does;
- **Accessibility**: what a screen reader hears, the roles and ARIA it sets, its focus and contrast, and what your app must still do;
- **Motion**: what moves, and what happens with reduced motion;
- **Responsive**: how it behaves on a narrow screen and with touch.

For [Button](../components/button.html), the keyboard table reads:

| Keys | What it does |
| --- | --- |
| `Tab` | Moves focus to the button. A disabled button is skipped, unless it is `loading` or has `focusableWhenDisabled` |
| `Enter` | Presses the button, sending `onPress` |
| `Space` | Presses the button, as `Enter` does |

Read a component's guidelines before you use it in a new way. Each lives in `site/docs/<name>.ts`, and `test/docs.test.ts` fails if a component has none.

## What stays your app's job

A component can't know your content. These are yours:

- **Labels.** Give every field a label, and every icon-only button an `aria-label`. An icon is hidden from screen readers unless you give it a `label`; see [Icons](icons.html).
- **Headings.** Give each page one `h1` and headings in order beneath it, so a screen reader user can move through the page by them.
- **Language.** Set `lang` on the `html` element, and on any passage in another language. Pass your own text to each component's options when the app isn't in English.
- **Page titles and landmarks.** Give each page a `title` that says where you are, and one `main`.
- **Why something is disabled.** Say it in nearby text: a disabled control can't explain itself.
- **Progress.** Announce long work in a `role="status"` element that is on the page before the work starts. Components such as `chat-announcer` do this for a conversation.
- **Your own theme.** Run `Theme.audit` on it in a test. Colours that aren't hex, such as `oklch(…)`, have no ratio there: check them in a browser.
- **Your own components.** Build them on the kit, use the theme's roles, and run axe over the pages that use them.

Passing these checks doesn't prove a page is accessible. Test with a keyboard and a screen reader, and with the people who use your app.
