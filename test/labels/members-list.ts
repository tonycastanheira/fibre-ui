import { MembersList } from "../../ui/members-list.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// It takes its words as a plain object, with these English defaults.
export default {
  component: "members-list",
  english: { invited: "Invited", you: "(you)", remove: "Remove", role: "Role for" },
  view: (h, labels) =>
    MembersList(h, {
      label: "Membros",
      members: [
        { id: "a", name: "Ana Lima", email: "ana@exemplo.pt", role: "dono" },
        { id: "b", name: "Rui Costa", email: "rui@exemplo.pt", role: "membro", invited: true }
      ],
      roles: [{ value: "dono", label: "Dono" }, { value: "membro", label: "Membro" }],
      onRole: () => noop,
      onRemove: () => noop,
      you: "a",
      labels
    })
} satisfies LabelFixture
