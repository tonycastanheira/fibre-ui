import type { Html } from "effect/ui/html"
import { Input, InputAction, InputGroup } from "#ui/input"
import { cn } from "#lib/cn"
import { Eye, EyeOff } from "lucide"
import { Icon } from "#ui/icon"

/** Every piece of text the field says to a screen reader. */
export type PasswordInputLabels = {
  /** Names the show button. It is a toggle (`aria-pressed`), so its name stays the same while the password shows. */
  readonly show: string
  /** @deprecated Ignored: a toggle button keeps one name, and `aria-pressed` says it's on. Kept so existing callers still compile. */
  readonly hide?: string | undefined
}

/** The English defaults. */
export const passwordInputLabels: PasswordInputLabels = {
  show: "Show password"
}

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
    /** What's typed. */
    readonly value: string
    /** Sent with the field's text on each keystroke. */
    readonly onUpdate: (value: string) => Msg
    /** Shows the password as plain text. Keep it in the model and flip it on `onToggle`. */
    readonly visible: boolean
    /** Sent when the show button is pressed. */
    readonly onToggle: () => Msg
    /** `new-password` for a sign-up or a change, so a password manager offers a new one. `current-password` by default. */
    readonly autocomplete?: "current-password" | "new-password" | undefined
    /** The field's id: point a `<label for>` at it. It also ties the show button to the field. */
    readonly id?: string | undefined
    /** A form field name, to submit the password with a form. */
    readonly name?: string | undefined
    /** Marks the field invalid, with a red border. Say why in the text `describedBy` points at. */
    readonly invalid?: boolean | undefined
    /** The id of the hint or error text that describes the field. */
    readonly describedBy?: string | undefined
    /**
     * The show button's name, `show`, to translate it. "Show password" by default. The button is a
     * toggle (`aria-pressed`), so its name stays the same while the password shows.
     */
    readonly labels?: Partial<PasswordInputLabels> | undefined
    readonly class?: string | undefined
  }
) =>
  InputGroup(h, { class: cn("pe-1 motion-reduce:transition-none", options.class) }).children(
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
    InputAction(h, { class: "motion-reduce:transition-none" }).attrs({
      "aria-label": options.labels?.show ?? passwordInputLabels.show,
      "aria-pressed": options.visible ? "true" : "false",
      ...(options.id === undefined ? {} : { "aria-controls": options.id })
    }).on("click", options.onToggle).children(
      Icon(h, { icon: options.visible ? EyeOff : Eye })
    )
  )
