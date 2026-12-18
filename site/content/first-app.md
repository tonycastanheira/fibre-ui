---
description: A themed page with a button, a field and a dialog, in one Effect UI component.
---

# Your first app

This page builds one small screen: a workspace's name, and a dialog to rename it. It uses four Fibre components, `button`, `input`, `field` and `dialog`, inside one `Html.component`, and mounts it with `BrowserHost.mount`.

It assumes a project set up as in [Installation](installation.html), with a bundler such as Vite serving an `index.html` that has an element with the id `app` and loads `main.ts`.

## 1. Add the components

```bash
bunx shadcn@latest add @fibre/button @fibre/input @fibre/field @fibre/dialog
```

The CLI writes each one to `ui/`, with what they import: `ui/spinner.ts` for the button, `ui/icon.ts` for the dialog's close button, and `lib/cn.ts`.

## 2. Pick a theme

If you wrote `themes.css` in Installation, the page already has a theme. To try one of your own without a build step, make it and write its CSS from the page:

```ts theme.ts
import { Theme } from "fibre-ui"

export const acme = Theme.make({
  name: "acme",
  from: Theme.fibre,
  light: { brand: "#7c3aed", ring: "#7c3aed" },
  dark: { brand: "#a78bfa", ring: "#a78bfa" }
})

const style = document.createElement("style")
style.textContent = Theme.toCss({ theme: acme, isDefault: true })
document.head.append(style)
```

`Theme.make` starts from `Theme.fibre` and changes only the brand and the focus ring. `isDefault: true` applies it without a `data-theme` on the page.

## 3. Import what the page uses

```ts main.ts
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Dialog, Field } from "effect/ui/kit"
import { Button, buttonVariants } from "#ui/button"
import {
  DialogBackdrop,
  DialogBody,
  DialogCloseIcon,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport
} from "#ui/dialog"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import "./app.css"
import "./theme.ts"
```

`Dialog` and `Field` come from the kit, `effect/ui/kit`: they keep the state, the ids and the keyboard. Fibre's functions style their parts.

## 4. Say what can happen

A component's messages are a tagged enum. This one has three: the dialog opens or closes, the name is typed, and Save is pressed.

```ts
const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Typed: { value: Schema.String },
  Saved: {}
})
type Message = typeof Message.Type
```

## 5. The field

A `Field` hands its parts to `view`. `FieldRoot`, `FieldLabel`, `FieldDescription` and `FieldError` each style one, and `field.control(h.input)` gives `Input` the element to draw on, so the label points at it and it points at the hint and the error.

```ts
const NameField = (h: Html.H<Message>, draft: string) =>
  Field(h, {
    props: { invalid: draft.trim() === "", described: true },
    view: (field) =>
      FieldRoot(h, field).children(
        FieldLabel(h, field).children("Name"),
        Input(h, {
          element: field.control(h.input),
          props: { value: draft },
          onUpdate: ({ value }) => Message.Typed({ value })
        }),
        FieldDescription(h, field).children("Shown in the sidebar and in emails."),
        FieldError(h, field)?.children("Enter a name.")
      )
  })
```

`described: true` says a `FieldDescription` is drawn. `FieldError` is `undefined` while the field is valid, which is why it is chained with `?.`. The input's value lives in your model, and each edit sends `Typed`.

## 6. The model and the update

```ts
const Workspace = Html.component({
  name: "Workspace",
  model: Schema.Struct({ name: Schema.String, draft: Schema.String, open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ name: "Acme", draft: "Acme", open: false }),
  update: {
    Opened: ($, { open }) => $.evolve({ open, draft: $.model.name }),
    Typed: ($, { value }) => $.evolve({ draft: value }),
    Saved: ($) => {
      const name = $.model.draft.trim()
      return name === "" ? $.model : $.evolve({ name, open: false })
    }
  },
```

`draft` is what the field shows. Opening or closing the dialog resets it to the saved name, and Save keeps it only when it isn't empty.

## 7. The view

```ts
  view: (h, model) =>
    h.main.class("mx-auto grid max-w-md gap-4 p-8").children(
      h.h1.class("m-0 text-2xl font-semibold").children(model.name),
      h.p.class("m-0 text-muted-foreground").children("The name your team sees in the sidebar."),
      Dialog(h, {
        key: "rename",
        props: { open: model.open },
        onEmit: {
          RequestedOpen: () => Message.Opened({ open: true }),
          RequestedClose: () => Message.Opened({ open: false }),
          Settled: () => undefined
        },
        view: (dialog) =>
          h.div.children(
            dialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Rename"),
            dialog.portal(h.div)?.children(
              DialogBackdrop(h, dialog),
              DialogViewport(h, dialog).children(
                DialogPopup(h, dialog).children(
                  DialogHeader(h).children(
                    DialogTitle(h, dialog).children("Rename the workspace"),
                    DialogDescription(h, dialog).children("Everyone in it sees the new name.")
                  ),
                  DialogBody(h).children(NameField(h, model.draft)),
                  DialogFooter(h).children(
                    dialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel"),
                    Button(h, { variant: "brand", onPress: Message.Saved() }).children("Save")
                  ),
                  DialogCloseIcon(h, dialog)
                )
              )
            )
          )
      })
    )
})
```

The dialog is controlled: `open` comes from the model, and the kit asks to open or close with `RequestedOpen` and `RequestedClose`, from the trigger, the close buttons, Escape or a press outside. `dialog.trigger` and `dialog.close` take a plain `h.button`, styled with `buttonVariants`, so they look like Fibre buttons.

Save is a Fibre `Button`. Its `onPress` is a message, not a function: a click, Enter or Space sends `Saved`. `variant: "brand"` draws it in the theme's brand colour.

## 8. Mount it

```ts
Effect.runFork(Layer.launch(BrowserHost.mount(Workspace, {}, document.getElementById("app")!)))
```

Open the page and press Rename. Focus moves into the dialog and Tab stays inside it. Clear the name to see the field turn invalid and the error read out. Escape closes the dialog and focus goes back to Rename. Add the `dark` class to the root element and the page turns dark, with the lighter brand from `acme`.

## Next

- [Components](components.html) explains the two shapes a Fibre component takes, as you saw with `Button` and `Dialog`.
- [Themes](themes.html) covers the theme in full, and checking its contrast.
- The [dialog](../components/dialog.html) and [field](../components/field.html) pages show every option.
