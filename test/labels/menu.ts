import { Menu } from "effect/ui/kit"
import {
  MenuCheckboxItem,
  MenuChevron,
  MenuEmpty,
  MenuGroup,
  MenuInput,
  MenuItem,
  MenuLabel,
  MenuList,
  MenuPopup,
  MenuPositioner,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger
} from "../../ui/menu.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "menu",
  english: {},
  view: (h) =>
    Menu(h, {
      key: "labels-menu",
      props: {
        open: true,
        query: "zz",
        items: [
          { value: "rename", label: "Renomear" },
          { value: "hidden", label: "Ocultos", checked: true },
          { value: "name", label: "Nome", checked: true }
        ]
      },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        RequestedQuery: () => undefined,
        Picked: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu).children("Ações", MenuChevron(h)),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              MenuInput(h, menu, { placeholder: "Filtrar" }),
              MenuList(h, menu).children(
                MenuItem(h, menu, { value: "rename" }).children("Renomear", MenuShortcut(h).children("F2")),
                MenuCheckboxItem(h, menu, { value: "hidden" }).children("Ocultos"),
                MenuSeparator(h, menu),
                MenuGroup(h, menu, { group: "ordem" }).children(
                  MenuLabel(h, menu, { group: "ordem" }).children("Ordenar"),
                  MenuRadioGroup(h, menu, { label: "Ordenar por" }).children(MenuRadioItem(h, menu, { value: "name" }).children("Nome"))
                )
              ),
              MenuEmpty(h, menu)?.children("Nada encontrado")
            )
          )
        )
    })
} satisfies LabelFixture
