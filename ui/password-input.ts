import type { Html } from "effect/ui/html"
import { Input, InputAction, InputGroup } from "#ui/input"
import { cn } from "#lib/cn"

const eye = "M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8zM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"
const eyeOff = "M2 2l12 12M6.6 6.6a2 2 0 0 0 2.8 2.8M4.2 4.4C2.5 5.6 1.5 8 1.5 8s2.5 4.5 6.5 4.5c1.3 0 2.4-.4 3.4-1M7 3.6c.3 0 .7-.1 1-.1 4 0 6.5 4.5 6.5 4.5s-.5 1-1.5 2.1"

/**
 * A password field with a button that shows what was typed. The app keeps
 * `visible`, so the choice can be reset after a submit. The button says what
 * it will do ("Show password") and is a toggle, so a screen reader hears its
 * state too. `autocomplete` is `current-password` unless you pass
 * `new-password` for a sign-up.
 */
export const PasswordInput = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly value: string
    readonly onUpdate: (value: string) => Msg
    readonly visible: boolean
    readonly onToggle: () => Msg
    readonly autocomplete?: "current-password" | "new-password" | undefined
    readonly id?: string | undefined
    readonly name?: string | undefined
    readonly invalid?: boolean | undefined
    readonly describedBy?: string | undefined
    readonly labels?: { readonly show?: string; readonly hide?: string } | undefined
    readonly class?: string | undefined
  }
) =>
  InputGroup(h, { class: cn("pr-0", options.class) }).children(
    Input(h, { props: { value: options.value }, onUpdate: ({ value }) => options.onUpdate(value) }).attrs({
      type: options.visible ? "text" : "password",
      autocomplete: options.autocomplete ?? "current-password",
      spellcheck: "false",
      autocapitalize: "off",
      ...(options.id === undefined ? {} : { id: options.id }),
      ...(options.name === undefined ? {} : { name: options.name }),
      ...(options.invalid === true ? { "aria-invalid": "true" } : {}),
      ...(options.describedBy === undefined ? {} : { "aria-describedby": options.describedBy })
    }),
    InputAction(h).attrs({
      "aria-label": options.labels?.show ?? "Show password",
      "aria-pressed": options.visible ? "true" : "false",
      ...(options.id === undefined ? {} : { "aria-controls": options.id })
    }).on("click", options.onToggle).children(
      h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
        h.path.attrs({
          d: options.visible ? eyeOff : eye,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.4",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      )
    )
  )
