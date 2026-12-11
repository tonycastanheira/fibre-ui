// How many components the registry holds, so no page states a stale number.
import registry from "../public/r/registry.json"

export const componentCount: number = registry.items.length
