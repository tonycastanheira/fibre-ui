// What a component's documentation page says, beyond its live demo and its
// API, which is read from the code. One file per component, `site/docs/<name>.ts`,
// default-exporting a `Doc`; the page loads only its own.
//
// Text is plain sentences. `backticks` become inline code. Write for someone
// deciding whether to use the component, then using it, then checking it
// works for everyone: short sentences, British English, no marketing.

/** One row of the keyboard table: the keys, and what they do. */
export interface KeyboardRow {
  /** Each key as it's written on the keyboard: "Tab", "Shift+Tab", "ArrowDown", "Enter", "Escape", "Home". */
  readonly keys: ReadonlyArray<string>
  readonly action: string
}

export interface Doc {
  /** Situations it's the right choice for, one sentence each. */
  readonly whenToUse: ReadonlyArray<string>
  /** Situations it isn't, each with the component to use instead, by its page name, if there is one. */
  readonly whenNotToUse: ReadonlyArray<{ readonly text: string; readonly instead?: string }>
  /** A minimal, complete example of using it in a component's view, as TypeScript. */
  readonly usage: string
  /** Every key it responds to. Empty if it takes no keyboard input of its own (say so in `accessibility`). */
  readonly keyboard: ReadonlyArray<KeyboardRow>
  /** What a screen reader hears, roles and ARIA it sets, contrast and focus, and what the app must still do. */
  readonly accessibility: ReadonlyArray<string>
  /** What moves, and what happens with `prefers-reduced-motion`. "Nothing moves." if nothing does. */
  readonly motion: string
  /** How it behaves on a narrow screen and with touch. */
  readonly responsive: string
  /** Rules for an AI writing code with it: required options, common mistakes, what not to do. */
  readonly aiNotes: ReadonlyArray<string>
  /** Other components' page names worth a look. */
  readonly related: ReadonlyArray<string>
  /**
   * Descriptions for options the code doesn't document, by export then option,
   * such as `{ TabsList: { variant: "…" } }`. Fibre UI's own components
   * document their options in their source instead.
   */
  readonly options?: Readonly<Record<string, Readonly<Record<string, string>>>>
}
