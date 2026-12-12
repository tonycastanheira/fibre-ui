import { ByteSize, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Field, FileDrop } from "effect/ui/kit"
import { Button } from "#ui/button"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { FileDropHint, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"
import { FileList, type FileListItemKind } from "#ui/file-list"
import { Input } from "#ui/input"
import { LanguageSwitcher } from "#ui/language-switcher"
import { Onboarding } from "#ui/onboarding"
import { Textarea } from "#ui/textarea"

export const meta = {
  title: "A new workspace's first run",
  about: "The four steps after sign-up. Continue waits for a name and for a document; Invite people is optional, so it has Skip; the last button says Finish. Focus moves to each step's heading, which says \"Step 2 of 4\"."
}

const Document = Schema.Struct({ id: Schema.String, name: Schema.String, size: Schema.Number })

const Message = UiSchema.TaggedEnum({
  Named: { value: Schema.String },
  Spoke: { tag: Schema.String },
  Added: { files: Schema.Array(Document) },
  Refused: { reason: Schema.String },
  Removed: { id: Schema.String },
  Invited: { value: Schema.String },
  Went: { index: Schema.Number },
  Finished: {},
  Restarted: {}
})

const kindOf = (name: string): FileListItemKind =>
  name.endsWith(".pdf") ? "pdf" : name.endsWith(".docx") ? "docx" : name.endsWith(".pptx") ? "pptx" : "other"

const refusals: Record<string, string> = {
  "invalid-type": "That file isn't a PDF, Word or PowerPoint document.",
  "file-too-large": "That file is over 20 MiB."
}

// The message that replaces the steps once they are done. Focus moves to it,
// so it isn't lost with the button that was pressed.
const Ready = Html.ref("ExampleOnboardingReady", "p")

const Demo = Html.component({
  name: "ExampleOnboardingFirstRun",
  model: Schema.Struct({
    current: Schema.Number,
    name: Schema.String,
    language: Schema.String,
    documents: Schema.Array(Document),
    refused: Schema.String,
    invites: Schema.String,
    finished: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({ current: 0, name: "", language: "en", documents: [], refused: "", invites: "", finished: false }),
  update: {
    Named: ($, { value }) => ({ ...$.model, name: value }),
    Spoke: ($, { tag }) => ({ ...$.model, language: tag }),
    Added: ($, { files }) => ({ ...$.model, documents: [...$.model.documents, ...files], refused: "" }),
    Refused: ($, { reason }) => ({ ...$.model, refused: refusals[reason] ?? "Pick one document at a time." }),
    Removed: ($, { id }) => ({ ...$.model, documents: $.model.documents.filter((each) => each.id !== id) }),
    Invited: ($, { value }) => ({ ...$.model, invites: value }),
    Went: ($, { index }) => ({ ...$.model, current: index }),
    // Skipping the last step finishes too.
    Finished: ($) => $.set({ ...$.model, finished: true }).run(HtmlCommand.Focus.make({ ref: Ready.at("first-run") }).pipe(Command.asNoop)),
    Restarted: () => ({ current: 0, name: "", language: "en", documents: [], refused: "", invites: "", finished: false })
  },
  view: (h, model) =>
    model.finished
      ? h.div.class("grid w-full max-w-xl justify-items-start gap-3 rounded-lg border bg-card p-5 text-[13px]").children(
        h.p
          .ref(Ready.at("first-run"))
          .class("m-0 font-medium text-foreground outline-none")
          .attrs({ role: "status", tabindex: "-1" })
          .children(`${model.name.trim()} is ready.`),
        Button(h, { variant: "link", onPress: Message.Restarted() }).children("Start again")
      )
      : Onboarding(h, {
        id: "onboarding-first-run",
        current: model.current,
        onGo: (index) => Message.Went({ index }),
        onSkip: () => Message.Finished(),
        onFinish: () => Message.Finished(),
        class: "max-w-xl rounded-lg border bg-card p-5",
        steps: [
          {
            id: "name",
            title: "Name your workspace",
            description: "Use your organisation's name. People see it when you invite them.",
            canContinue: model.name.trim() !== "",
            content: Field(h, {
              props: { described: true, filled: model.name !== "" },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Workspace name"),
                  Input(h, { element: field.control(h.input), props: { value: model.name }, onUpdate: ({ value }) => Message.Named({ value }) })
                    .attrs({ name: "workspace", autocomplete: "organization" }),
                  FieldDescription(h, field).children("You can change it later in settings.")
                )
            })
          },
          {
            id: "language",
            title: "Choose a language",
            description: "Courses, emails and the tutor use it. Each person can pick their own later.",
            canContinue: true,
            content: LanguageSwitcher(h, {
              key: "onboarding-first-run-language",
              value: model.language,
              languages: [{ tag: "en" }, { tag: "pt-BR" }, { tag: "es" }],
              onChange: (tag) => Message.Spoke({ tag }),
              hideLabel: true
            })
          },
          {
            id: "document",
            title: "Upload your first document",
            description: "A policy or a handbook. The first course is built from it.",
            canContinue: model.documents.length > 0,
            content: h.div.class("grid gap-3").children(
              FileDrop(h, {
                key: "onboarding-first-run-drop",
                props: {
                  accept: [".pdf", ".docx", ".pptx"],
                  maxSize: ByteSize.mebibytes(20)
                },
                onEmit: {
                  Picked: ({ files }) =>
                    Message.Added({ files: files.map(({ name, size }) => ({ id: `${name}-${size}`, name, size })) }),
                  Rejected: ({ reason }) => Message.Refused({ reason })
                },
                view: (fileDrop) =>
                  FileDropZone(h, fileDrop).children(
                    FileDropTitle(h).children("Drop a document here, or ", FileDropTrigger(h, fileDrop).children("choose a file")),
                    FileDropHint(h).children("PDF, Word or PowerPoint, up to 20 MiB.")
                  )
              }),
              h.p.class("m-0 text-xs text-destructive empty:hidden").attr("role", "alert").children(model.refused),
              FileList(h, {
                key: "onboarding-first-run-files",
                label: "Documents",
                items: model.documents.map((each) => ({ ...each, kind: kindOf(each.name), state: "ready" as const })),
                onRemove: (id) => Message.Removed({ id })
              })
            )
          },
          {
            id: "invite",
            title: "Invite people",
            description: "Add the people who will learn or build courses with you. You can do this later.",
            optional: true,
            canContinue: model.invites.trim() !== "",
            content: Field(h, {
              props: { described: true, filled: model.invites !== "" },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Email addresses"),
                  field.control(Textarea(h)).attr("name", "invites").value(model.invites).on("input", ({ value }) =>
                    Message.Invited({ value })
                  ),
                  FieldDescription(h, field).children("One address on each line.")
                )
            })
          }
        ]
      })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "onboarding-first-run" })
