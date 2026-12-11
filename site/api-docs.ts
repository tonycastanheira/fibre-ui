// Reads each component's API from its source, for the API tables on the
// components site: every exported part (a function taking `h`), component
// (`Html.component`) and helper, with each option's name, type, whether it's
// optional and its doc comment. TypeScript 7 has no compiler API, so this uses
// TypeScript 5.9's (`typescript5`), only to read the code, never to check it.
import { readdirSync } from "node:fs"
import { join } from "node:path"
import ts from "typescript5"

export interface ApiOption {
  readonly name: string
  readonly type: string
  readonly optional: boolean
  readonly description: string
}

export interface ApiExport {
  readonly name: string
  readonly kind: "part" | "component" | "helper"
  readonly description: string
  /** For a helper, its signature; for the others, empty. */
  readonly signature: string
  /** For a part of a kit component, the type of the parts it takes after `h`, such as `TabsParts`. */
  readonly parts?: string
  readonly options: ReadonlyArray<ApiOption>
}

const squash = (text: string) => text.replace(/\s+/g, " ").trim()

const docOf = (node: ts.Node): string =>
  squash(ts.getJSDocCommentsAndTags(node)
    .filter((doc): doc is ts.JSDoc => ts.isJSDoc(doc))
    .map((doc) => (typeof doc.comment === "string" ? doc.comment : ts.getTextOfJSDocComment(doc.comment) ?? ""))
    .join(" "))

const symbolDoc = (symbol: ts.Symbol, checker: ts.TypeChecker) => squash(ts.displayPartsToString(symbol.getDocumentationComment(checker)))

/** The options of a part: the properties of its second parameter's type, typed as written in the source. */
const optionsOf = (options: { readonly param: ts.ParameterDeclaration | undefined; readonly checker: ts.TypeChecker }): ReadonlyArray<ApiOption> => {
  const { checker, param } = options
  if (param === undefined) return []
  const type = checker.getNonNullableType(checker.getTypeAtLocation(param))
  return checker.getPropertiesOfType(type).map((property) => {
    const declaration = property.valueDeclaration ?? property.declarations?.[0]
    const typeNode = declaration !== undefined && (ts.isPropertySignature(declaration) || ts.isPropertyDeclaration(declaration)) ? declaration.type : undefined
    const written = typeNode?.getText()
    // `keyof typeof sizes` says nothing to a reader: show the values instead.
    const shown = written === undefined || written.includes("typeof") ? checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbol(property))) : written
    return {
      name: property.name,
      type: squash(shown).replace(/ \| undefined$/, ""),
      optional: (property.flags & ts.SymbolFlags.Optional) !== 0,
      description: symbolDoc(property, checker)
    }
  })
}

/** A component's props, from `props: Schema.Struct({ … })` in its definition. */
/** A Schema as the type it decodes to, for reading: `Schema.String` is `string`. */
const schemaType = (text: string): string =>
  text
    .replace(/Schema\.String\b/g, "string")
    .replace(/Schema\.Number\b/g, "number")
    .replace(/Schema\.Boolean\b/g, "boolean")
    .replace(/Schema\.Literals\(\[([^\]]*)\]\)/g, (_, list: string) => list.split(",").map((each) => each.trim()).join(" | "))
    .replace(/Schema\.Array\((.*)\)/g, "ReadonlyArray<$1>")

const propsOf = (call: ts.CallExpression): ReadonlyArray<ApiOption> => {
  const config = call.arguments[0]
  if (config === undefined || !ts.isObjectLiteralExpression(config)) return []
  const props = config.properties.find((each) => ts.isPropertyAssignment(each) && each.name.getText() === "props")
  if (props === undefined || !ts.isPropertyAssignment(props) || !ts.isCallExpression(props.initializer)) return []
  const fields = props.initializer.arguments[0]
  if (fields === undefined || !ts.isObjectLiteralExpression(fields)) return []
  return fields.properties.filter(ts.isPropertyAssignment).map((field) => {
    const text = squash(field.initializer.getText())
    const optional = /^Schema\.optional(Key)?\(/.test(text)
    return {
      name: field.name.getText(),
      type: schemaType(optional ? text.replace(/^Schema\.optional(Key)?\((.*)\)$/, "$2") : text),
      optional,
      description: docOf(field)
    }
  })
}

/** The innermost call of `Html.component(...).make(...)`, if the initializer is one. */
const componentCall = (node: ts.Expression): ts.CallExpression | undefined => {
  if (!ts.isCallExpression(node)) return undefined
  const callee = node.expression
  if (ts.isIdentifier(callee) || ts.isPropertyAccessExpression(callee)) {
    if (callee.getText().endsWith("component")) return node
  }
  return ts.isPropertyAccessExpression(callee) ? componentCall(callee.expression) : undefined
}

const exportsOf = (options: { readonly file: ts.SourceFile; readonly checker: ts.TypeChecker }): ReadonlyArray<ApiExport> =>
  options.file.statements.flatMap((statement): ReadonlyArray<ApiExport> => {
    if (!ts.isVariableStatement(statement)) return []
    if (!statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) return []
    const description = docOf(statement)
    return statement.declarationList.declarations.flatMap((declaration): ReadonlyArray<ApiExport> => {
      const name = declaration.name.getText()
      const init = declaration.initializer
      if (init === undefined) return []
      const component = componentCall(init)
      if (component !== undefined) return [{ name, kind: "component", description, signature: "", options: propsOf(component) }]
      if (!ts.isArrowFunction(init) && !ts.isFunctionExpression(init)) return []
      const [first, ...rest] = init.parameters
      if (first?.name.getText() === "h") {
        // effectcn's parts take the kit component's parts after `h` (one or more), then their options.
        const partsParams = rest.filter((param, index) => rest.slice(0, index + 1).every((each) => /Parts\b/.test(each.type?.getText() ?? "")))
        const parts = partsParams.map((param) => squash(param.type!.getText())).join(", ")
        const optionsParam = rest[partsParams.length]
        // A part whose options aren't an object, such as `KbdGroup(h, keys)`, is shown by its signature.
        const optionsType = optionsParam === undefined ? undefined : options.checker.getNonNullableType(options.checker.getTypeAtLocation(optionsParam))
        if (optionsType !== undefined && (options.checker.isArrayType(optionsType) || options.checker.getPropertiesOfType(optionsType).length === 0)) {
          const params = init.parameters.map((param) => squash(param.getText())).join(", ")
          return [{ name, kind: "helper", description, signature: `${name}(${params})`, options: [] }]
        }
        return [{
          name,
          kind: "part",
          description,
          signature: "",
          ...(parts === "" ? {} : { parts }),
          options: optionsOf({ param: optionsParam, checker: options.checker })
        }]
      }
      const params = init.parameters.map((param) => squash(param.getText())).join(", ")
      const returns = init.type === undefined ? "" : `: ${squash(init.type.getText())}`
      return [{ name, kind: "helper", description, signature: `${name}(${params})${returns}`, options: [] }]
    })
  })

/** Every component's API, by file name, read from `ui/`. */
export const readApi = (folder: string): Readonly<Record<string, ReadonlyArray<ApiExport>>> => {
  const ui = join(folder, "../ui")
  const files = readdirSync(ui).filter((file) => file.endsWith(".ts")).map((file) => join(ui, file))
  const program = ts.createProgram(files, {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    exactOptionalPropertyTypes: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
    baseUrl: join(folder, ".."),
    paths: { "#ui/*": ["./ui/*"], "#lib/*": ["./lib/*"], "fibre-ui": ["./src/index.ts"] }
  })
  const checker = program.getTypeChecker()
  return Object.fromEntries(files.map((path) => {
    const file = program.getSourceFile(path)!
    return [path.split("/").pop()!.slice(0, -3), exportsOf({ file, checker })]
  }))
}
