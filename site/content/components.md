---
description: How a Fibre component is built, styled, translated and added to your project.
---

# Components

A Fibre component is a TypeScript file in your project's `ui/` folder. The shadcn CLI copies it there, with the components it uses, and from then on it is your code: change it as you like.

## The kit gives the behaviour, Fibre gives the look

Most components are written on Effect UI's kit, `effect/ui/kit`. The kit is headless: it keeps the state, generates the ids, handles the keyboard and focus, and sets the ARIA attributes, but draws nothing of its own. Fibre adds the classes, from the theme's roles, and the blocks built from them, such as a pricing table or a tool call.

So a Fibre dialog traps focus, closes on Escape and gives focus back to its trigger because the kit's `Dialog` does. What Fibre decides is how it looks: the backdrop, the popup's surface and shadow, the size and the motion.

## Two shapes

Fibre components come in two shapes, depending on how many elements the kit component has.

### Parts around a kit component

A kit component with several parts, such as `Dialog`, `Field`, `Menu`, `Popover`, `Select`, `Tabs` or `Tooltip`, hands its parts to a `view` function. You call the kit component yourself, and Fibre gives one function per part that styles it:

```ts
import { Field } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"

Field(h, {
  props: {},
  view: (field) =>
    FieldRoot(h, field).children(
      FieldLabel(h, field).children("Email"),
      Input(h, { element: field.control(h.input), props: { value: model.email } })
    )
})
```

Each function takes `h`, the part object and options, and returns the builder, so you go on chaining `.children(...)` or `.attr(...)`. The parts' type is the kit's own: `FieldParts` is `Component.Headless.Parts<typeof Field>`. Functions that style no part of the kit, such as `DialogHeader` or `DialogFooter`, take only `h`.

### Whole components

A control with one element, such as `Button`, `Input`, `Switch` or `Toggle`, is one call that wraps the kit component and its classes:

```ts
import { Button } from "#ui/button"

Button(h, { variant: "outline", size: "sm", onPress: Message.Saved() }).children("Save")
```

Fibre's own blocks are whole components too. Most are plain functions of `h` and options, such as `CodeBlock`. A few keep state of their own and are Effect UI components, such as `CopyButton`, which remembers whether it has just copied. These take a `key` and `props`:

```ts
CopyButton(h, { key: "copy-command", props: { text: "bun add effect", label: "Copy the command" } })
```

When a block needs to look like a control without being one, use the classes alone: `buttonVariants({ variant: "outline" })` on a link, or `inputVariants()` on a native `<select>`.

## Your classes come last

Components and their parts take a `class` option. It is merged last with `cn`, from `#lib/cn`, which resolves Tailwind conflicts so the last class wins:

```ts
Button(h, { class: "w-full" }).children("Continue")
```

`cn("px-2", "px-4")` is `"px-4"`, so a class you pass replaces the component's, rather than fighting it. `cn` takes strings, `false`, `null` and `undefined`, so `cn("border", invalid && "border-destructive")` works.

## Labels, for translation

Any text a component shows or says to a screen reader can be replaced. A component with such text exports a `…Labels` type with every string, the English defaults, and takes `labels`, where any you give win:

```ts
import { CodeBlock } from "#ui/code-block"

CodeBlock(h, {
  key: "install",
  code: "bun add effect",
  title: "Terminal",
  labels: { copyNamed: ({ name }) => `Copier ${name}`, copied: "Copié", copyFailed: "Impossible de copier" }
})
```

`CodeBlockLabels` lists the five strings, and `codeBlockLabels` holds the defaults. A label that depends on a value, such as the name of what is copied, is a function of it, so a translation can put the words in its own order.

## Components that use other components

Components import each other as `#ui/<name>` and `cn` as `#lib/cn`. The registry reads those imports: each one becomes a `registryDependencies` entry, so adding `@fibre/code-block` also adds `@fibre/copy-button` and `@fibre/utils`. An npm package a component imports, such as `lucide`, becomes a `dependencies` entry, and the CLI installs it. [Installation](installation.html) shows the `imports` in `package.json` that make `#ui/` and `#lib/` resolve.

A new release of Fibre UI changes nothing in your project. Your copy only changes when you add the component again.

## What there is

The [gallery](../components.html) lists every component by group. Some of each:

| Group | What it covers | For example |
| --- | --- | --- |
| Forms and editing | Fields, choices and pickers, and changing things in place | [Button](../components/button.html), [Field](../components/field.html), [Combobox](../components/combobox.html), [Tag input](../components/tag-input.html) |
| Data display | Numbers, records and people, readable at a glance | [Table](../components/table.html), [Stat card](../components/stat-card.html), [JSON viewer](../components/json-viewer.html) |
| Charts | Figures with a summary in words and their numbers as a table | [Chart](../components/chart.html), [Donut chart](../components/donut-chart.html), [Heatmap](../components/heatmap.html) |
| Navigation | Moving around an app by keyboard, by search and down the side | [Tabs](../components/tabs.html), [Command palette](../components/command-palette.html), [Sidebar](../components/sidebar.html) |
| Overlays and menus | Dialogs, popovers, menus and tooltips | [Dialog](../components/dialog.html), [Menu](../components/menu.html), [Tooltip](../components/tooltip.html) |
| Layout and feedback | The frame of an app, and telling people what happened | [App shell](../components/app-shell.html), [Toast](../components/toast.html), [Banner](../components/banner.html) |
| Page blocks | Sections of a landing page | [Hero](../components/hero.html), [Pricing table](../components/pricing-table.html), [FAQ](../components/faq.html) |
| App blocks | The screens every app has | [Sign-in form](../components/sign-in-form.html), [Members list](../components/members-list.html), [Billing](../components/billing.html) |
| Agent apps | An agent's run: messages, tool calls, approvals and plans | [Chat message](../components/chat-message.html), [Tool call](../components/tool-call.html), [Approval request](../components/approval-request.html) |

## A component's page

Each component has a page in the gallery, and every page reads the same way:

1. a live preview, in the theme you pick in the header;
2. a playground, to try each variant, size and state, with the code for what is on screen;
3. examples, each shown with its own source;
4. the API, read from the component's source, so it can't drift from it;
5. the guidelines: when to use it, how it reads to a screen reader, and its keyboard.

The page also gives the command that adds it, such as `bunx shadcn@latest add @fibre/dialog`.
