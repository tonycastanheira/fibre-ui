---
description: The design system for Effect UI apps. Themes as Schemas, tokens as CSS variables, and components you own as source.
---

# Introduction

Fibre UI is where a design system for an [Effect UI](https://effect.website) app starts. It has three parts that work together, and you can take any of them on its own.

- **A theme as a Schema.** `Theme.make` checks every colour role, radius and token when the theme is made, and `Theme.toCss` writes it out as CSS variables.
- **Tokens for Tailwind CSS.** `fibre-ui/tailwind.css` names every role as a Tailwind colour, so `bg-brand` and `text-muted-foreground` follow whichever theme the page picks.
- **Components as source.** The shadcn CLI copies each component into your project. They are written on Effect UI's kit, `effect/ui/kit`, which gives the behaviour, the keyboard and the ARIA. Fibre gives the look.

::Features

## Who it is for

Fibre UI is for apps written with Effect UI: a dashboard, a settings page, a landing page, and the agent interfaces that `effect/ai` makes possible. It covers a whole product, not only a chat box.

If you know shadcn/ui, the ideas carry over. The colour roles use shadcn's CSS variable names, components are added with the same CLI, and the code you add is yours to change.

> **Early days.** Fibre UI is at 0.x and isn't on npm yet. Effect UI is itself marked experimental, so APIs will change with it. Fibre UI is a community project and isn't affiliated with Effectful Technologies.

## A way through the docs

::Path

## What's in a component

Every component page in the [gallery](../components.html) shows the same things, in the same order:

1. a live preview, in the theme you pick in the header;
2. a playground, to try each variant, size and state, with the code for what's on screen;
3. examples, each with its source;
4. the API, read from the component's own source;
5. guidelines: when to use it, how it reads to a screen reader, and its keyboard.
