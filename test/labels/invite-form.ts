import { InviteForm, inviteFormLabels } from "../../ui/invite-form.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// A file with a blank header cell, a preview and every reason to skip a row.
const file = {
  name: "alpha.csv",
  text: "omega;;psi\nzeta;eta@theta.io;\n;;iota\nkappa;lambda;\nmu;eta@theta.io;"
}

export default {
  component: "invite-form",
  english: inviteFormLabels,
  view: (h, labels) =>
    h.div.children(
      // Typed text with a good and a bad entry, and the groups field.
      InviteForm(h, {
        id: "fixture-typed",
        initial: { text: "rho@sigma.io tau" },
        onSubmit: () => noop,
        onGroupQuery: () => noop,
        groupResults: [],
        error: "Upsilon",
        labels
      }),
      // A file already read, with no email header to guess from.
      InviteForm(h, {
        id: "fixture-file",
        initial: { tab: "csv", file },
        onSubmit: () => noop,
        labels
      }),
      // The same file with the email column guessed, so rows are skipped.
      InviteForm(h, {
        id: "fixture-guessed",
        initial: { tab: "csv", file: { ...file, text: `nome;email;psi\n${file.text.split("\n").slice(1).join("\n")}` } },
        onSubmit: () => noop,
        labels
      }),
      // A file with nothing under its header.
      InviteForm(h, { id: "fixture-empty", initial: { tab: "csv", file: { name: "phi.csv", text: "chi" } }, onSubmit: () => noop, labels })
    )
} satisfies LabelFixture
