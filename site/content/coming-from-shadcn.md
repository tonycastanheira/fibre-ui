---
description: What carries over from shadcn/ui, and what works differently in an Effect UI app.
---

# Coming from shadcn

If you have used shadcn/ui, most of Fibre UI will look familiar. The themes use shadcn's CSS variable names, components are added with the same CLI, and the code you add is yours. What changes is underneath: Effect UI views instead of React, and Effect UI's kit instead of Radix or Base UI.

## The same variable names

Fibre's colour roles are written as shadcn's CSS variables, so a component written for a shadcn-style theme takes a Fibre theme as it is, and `bg-primary` or `text-muted-foreground` mean what you expect.

These are the shadcn variables a Fibre theme sets:

| Surfaces | Text and lines | Actions | Charts and shape |
| --- | --- | --- | --- |
| `--background` | `--foreground` | `--primary` | `--chart-1` to `--chart-5` |
| `--card` | `--card-foreground` | `--primary-foreground` | `--radius` |
| `--popover` | `--popover-foreground` | `--secondary` | |
| `--muted` | `--muted-foreground` | `--secondary-foreground` | |
| `--accent` | `--accent-foreground` | `--destructive` | |
| | `--border` | `--destructive-foreground` | |
| | `--input` | | |
| | `--ring` | | |

`--destructive-foreground` is from shadcn's earlier themes. `--card-foreground` and `--popover-foreground` are the text on a card and on a popover, so `text-card-foreground` and `text-popover-foreground` work as in shadcn; the starter themes set them to the same colour as `--foreground`. Fibre has no `--sidebar-…` variables: a sidebar is drawn with `--card` and `--card-foreground`. A class that names one, such as `bg-sidebar`, makes no CSS, so the element keeps the colour it inherits.

In a theme, the roles are written in camel case, such as `mutedForeground` and `chart1`, and `Theme.toCss` writes them as `--muted-foreground` and `--chart-1`.

## What Fibre adds

Fibre adds roles for what a product needs beyond shadcn's set:

- `--brand`, `--brand-foreground`, `--brand-soft`, `--brand-soft-foreground` and `--brand-wash`: your product's colour, kept apart from `--primary`, which stays the ink of the main button. `brand` is what is selected or filled in, such as a ticked box or a meter.
- `--success` and `--warning`, beside `--destructive`.
- `--agent-working`, `--agent-waiting`, `--agent-done` and `--agent-failed`, each with a `…-wash` to put behind it, for where an agent's run, a tool call or a step stands.
- `--shadow-color`, which the shadows are mixed from.

A theme also sets its shape: `--font-sans`, `--font-mono`, `--spacing`, `--duration-fast`, `--duration-slow` and `--easing`, with radii and shadows worked out from them. `fibre-ui/tailwind.css` names them all for Tailwind, so `bg-brand`, `text-agent-waiting` and `shadow-float` work like shadcn's own classes.

Every role is checked: `Theme.make` fails on a missing or misspelt role, and `Theme.audit` measures the contrast of each pair. [Themes](themes.html) covers both.

## The same CLI

Name Fibre's registry in `components.json` and add components as you would from shadcn's:

```bash
bunx shadcn@latest add @fibre/dialog
```

The CLI copies the source into your project, with the Fibre components it imports. [Installation](installation.html) has the whole `components.json`.

## What is different

### Views, not React

A Fibre component is a function of `h`, Effect UI's element builder, not a JSX element. Children go in `.children(...)`, attributes in `.attr(...)`, and classes in a `class` option rather than `className`:

```ts
Button(h, { variant: "outline", class: "w-full" }).children("Cancel")
```

There are no hooks. A component's state is a Schema in its model, and `update` changes it.

### Messages, not callbacks

Where shadcn takes `onClick={() => save()}`, Fibre takes a message, a value your `update` handles:

```ts
Button(h, { onPress: Message.Saved() }).children("Save")
Input(h, { props: { value: model.name }, onUpdate: ({ value }) => Message.Typed({ value }) })
```

`onPress` is the message itself. `onUpdate` is a function, because it builds the message from the new value. Either way nothing runs in the view: the message goes to `update`.

### The kit, not Radix or Base UI

The behaviour comes from `effect/ui/kit`. Its components with several parts work much like Radix's: `Dialog` hands its `view` a `dialog` object, and `dialog.trigger`, `dialog.popup` and `dialog.close` play the part of `Dialog.Trigger`, `Dialog.Content` and `Dialog.Close`. Fibre's functions style those parts:

```ts
DialogTitle(h, dialog).children("Rename the workspace")
```

There is no `asChild`. To draw a part on another element, pass the element: `Input(h, { element: field.control(h.input), props })` puts the field's ids on the input, and `Button` takes an `element` from another part, such as a tooltip's trigger. To make a link look like a button, put the classes on it with `buttonVariants`, as you would in shadcn:

```ts
h.a.attr("href", "/pricing").class(buttonVariants({ variant: "outline" })).children("See pricing")
```

### `cn` takes strings

`cn`, from `#lib/cn`, resolves Tailwind conflicts with `tailwind-merge`, so the last class wins. It takes strings, `false`, `null` and `undefined`, not objects or arrays: write `cn("border", invalid && "border-destructive")`.

## A neutral start

`Theme.fibre` is Fibre's own look. If you would rather start from something plain, as with shadcn's neutral base colour, use `Theme.effect`, which is black on white:

```ts
import { Theme } from "fibre-ui"

const mine = Theme.make({ name: "mine", from: Theme.effect, light: { brand: "#2563eb" } })
```

Change only what differs, and the rest stays as `Theme.effect` has it.
