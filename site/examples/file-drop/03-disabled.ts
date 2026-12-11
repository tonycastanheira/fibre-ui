import type { Html } from "effect/ui/html"
import { FileDrop } from "effect/ui/kit"
import { FileDropHint, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"

export const meta = { title: "Disabled", about: "`disabled` dims the zone, ignores drops and disables the trigger. Say why in the hint." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-sm").children(
    FileDrop(h, {
      props: { disabled: true },
      view: (fileDrop) =>
        FileDropZone(h, fileDrop).children(
          FileDropTitle(h).children("Drop files here, or ", FileDropTrigger(h, fileDrop).children("choose files")),
          FileDropHint(h).children("This project is archived. Restore it to add files.")
        )
    })
  )
