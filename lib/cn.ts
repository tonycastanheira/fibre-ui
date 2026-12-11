import { twMerge } from "tailwind-merge"

/**
 * Builds a class string: keeps the truthy entries, in order, and resolves
 * Tailwind conflicts so the last one given wins (`cn("px-2", "px-4")` is
 * `"px-4"`). Every component passes its own classes first and yours last.
 */
export const cn = (...classes: ReadonlyArray<string | false | null | undefined>): string =>
  twMerge(classes.filter((each): each is string => typeof each === "string" && each !== "").join(" "))
