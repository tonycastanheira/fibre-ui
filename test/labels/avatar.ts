import { Avatar } from "effect/ui/kit"
import { AvatarCount, AvatarFallback, AvatarGroup, avatarLabels, AvatarRoot, AvatarStatus } from "../../ui/avatar.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "avatar",
  english: avatarLabels,
  view: (h, labels) =>
    AvatarGroup(h, { label: "Equipa" }).children(
      ...(["online", "away", "offline"] as const).map((status) =>
        Avatar(h, {
          key: status,
          view: (avatar) =>
            AvatarRoot(h, avatar).children(
              AvatarFallback(h, avatar)?.children("RC"),
              AvatarStatus(h, { status, labels })
            )
        })
      ),
      AvatarCount(h, { count: 3, locale: "pt-BR", labels })
    )
} satisfies LabelFixture
