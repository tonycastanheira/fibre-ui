import { describe, expect, test } from "vitest"
import { csvInvites, guessColumns, isEmail, parseCsv, splitEmails } from "../ui/invite-form.ts"

describe("splitEmails", () => {
  test("splits at commas, semicolons, spaces and new lines, mixed", () => {
    expect(splitEmails("ana@example.com, ben@example.com\ncai@example.com  dee@example.com;eli@example.com\r\n\tfay@example.com,"))
      .toEqual(["ana", "ben", "cai", "dee", "eli", "fay"].map((name) => ({ email: `${name}@example.com`, valid: true })))
  })

  test("marks what isn't an email", () => {
    expect(splitEmails("ana@example.com ben@ cai.example.com @example.com dee@example")).toEqual([
      { email: "ana@example.com", valid: true },
      { email: "ben@", valid: false },
      { email: "cai.example.com", valid: false },
      { email: "@example.com", valid: false },
      { email: "dee@example", valid: false }
    ])
  })

  test("keeps the same email once, in any case", () => {
    expect(splitEmails("Ana@Example.com ana@example.com, ben@example.com ANA@EXAMPLE.COM")).toEqual([
      { email: "Ana@Example.com", valid: true },
      { email: "ben@example.com", valid: true }
    ])
  })

  test("finds nothing in blank text", () => {
    expect(splitEmails(" \n , ")).toEqual([])
  })

  test("isEmail wants a name, an at sign and a domain with a dot, and no spaces", () => {
    expect([isEmail("a@b.co"), isEmail("a b@c.co"), isEmail("a@b"), isEmail("")]).toEqual([true, false, false, false])
  })
})

describe("parseCsv", () => {
  test("reads commas", () => {
    expect(parseCsv("email,name\nana@example.com,Ana\nben@example.com,Ben\n")).toEqual([
      ["email", "name"],
      ["ana@example.com", "Ana"],
      ["ben@example.com", "Ben"]
    ])
  })

  test("reads semicolons, found from the header", () => {
    expect(parseCsv("e-mail;nome;cidade\r\njoana@exemplo.com.br;Joana;São Paulo, SP\r\n")).toEqual([
      ["e-mail", "nome", "cidade"],
      ["joana@exemplo.com.br", "Joana", "São Paulo, SP"]
    ])
  })

  test("reads quoted cells, with quotes, separators and new lines inside", () => {
    expect(parseCsv("name,email,note\n\"Okafor, Ben\",ben@example.com,\"Says \"\"hi\"\"\nthen leaves\"\n\"\",\"\",x")).toEqual([
      ["name", "email", "note"],
      ["Okafor, Ben", "ben@example.com", "Says \"hi\"\nthen leaves"],
      ["", "", "x"]
    ])
  })

  test("quoted semicolons don't decide the separator", () => {
    expect(parseCsv("\"a;b;c\",email\nx,y")).toEqual([["a;b;c", "email"], ["x", "y"]])
  })

  test("drops a byte-order mark", () => {
    expect(parseCsv("﻿email;nome\nana@example.com;Ana")).toEqual([["email", "nome"], ["ana@example.com", "Ana"]])
    expect(parseCsv("email,name\nana@example.com,Ana")).toEqual([["email", "name"], ["ana@example.com", "Ana"]])
  })

  test("keeps empty cells and blank lines in the middle, but not a blank last line", () => {
    expect(parseCsv("a,,c\n\n,b,\n")).toEqual([["a", "", "c"], [""], ["", "b", ""]])
  })

  test("reads an unclosed quote as plain text", () => {
    expect(parseCsv("a,\"b\nc,d")).toEqual([["a", "\"b"], ["c", "d"]])
  })

  test("reads empty text as no rows", () => {
    expect(parseCsv("")).toEqual([])
    expect(parseCsv("﻿")).toEqual([])
  })
})

describe("guessColumns", () => {
  test("finds email or e-mail, and name or nome, in any case and with spaces", () => {
    expect(guessColumns(["Name", "Email"])).toEqual({ email: 1, name: 0 })
    expect(guessColumns(["cidade", " E-mail ", "NOME"])).toEqual({ email: 1, name: 2 })
  })

  test("guesses nothing from other headers", () => {
    expect(guessColumns(["address", "full name"])).toEqual({ email: undefined, name: undefined })
  })
})

describe("csvInvites", () => {
  const rows = parseCsv(
    [
      "name,email",
      "Ana,ana@example.com",
      "Ben,",
      "Cai,cai-at-example.com",
      "",
      "Dee,ANA@example.com",
      ",eli@example.com",
      "Fay, fay@example.com "
    ].join("\n")
  )

  test("invites each valid email once, with its name when there is one", () => {
    expect(csvInvites({ rows, email: 1, name: 0 }).people).toEqual([
      { email: "ana@example.com", name: "Ana" },
      { email: "eli@example.com" },
      { email: "fay@example.com", name: "Fay" }
    ])
  })

  test("lists skipped rows by their spreadsheet number, header as row 1, with the reason", () => {
    expect(csvInvites({ rows, email: 1, name: 0 }).skipped).toEqual([
      { row: 3, reason: "no-email" },
      { row: 4, reason: "invalid-email" },
      { row: 6, reason: "duplicate" }
    ])
  })

  test("leaves names out without a name column", () => {
    expect(csvInvites({ rows, email: 1 }).people.map((person) => "name" in person)).toEqual([false, false, false])
  })
})
