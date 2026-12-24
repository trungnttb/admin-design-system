import { readdirSync } from "node:fs"
import { basename, join, resolve } from "node:path"
import ts from "typescript"

export interface PropRow {
  name: string
  type: string
  required: boolean
  initial?: string
  note: string
}

export interface PropTable {
  /** A component, or the shape of something it takes. */
  kind: "component" | "type" | "function"
  /** Other files can import it. */
  exported?: boolean
  name: string
  /** "<Row>" */
  generics?: string
  /** Of a function: its parameters and result. Of a type that is not an object: what it stands for. */
  text?: string
  note: string
  rows: PropRow[]
  /** The element or component that gets every other prop. */
  rest?: string
}

const printer = ts.createPrinter({ removeComments: true })
/** Printed again rather than copied, so that the members of an object have their semicolons on one line too. */
const oneLine = (node: ts.Node) => printer.printNode(ts.EmitHint.Unspecified, node, node.getSourceFile()).replace(/\s+/g, " ").replace("; }", " }")

/** Reads the props from the registry's own TypeScript, so the tables cannot fall behind the code. By file name, without its ending. */
export function readProps(root: string): Record<string, PropTable[]> {
  const folder = join(resolve(root), "registry")
  const files = readdirSync(folder).filter((file) => /\.tsx?$/.test(file)).map((file) => join(folder, file))
  const { config } = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent({ ...config, files, include: [] }, ts.sys, root)
  const program = ts.createProgram(files, options)
  const checker = program.getTypeChecker()
  const inRegistry = (node: ts.Node) => /[\\/]registry[\\/][^\\/]+$/.test(node.getSourceFile().fileName)
  const noteOf = (symbol: ts.Symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, " ")

  const rowsOf = (type: ts.Type, initials: Map<string, string>) => {
    let others = false
    const rows: PropRow[] = []
    for (const property of checker.getPropertiesOfType(type)) {
      const declarations = (property.declarations ?? []).filter((node) => inRegistry(node))
      if (declarations.length === 0) {
        others = true
        continue
      }
      const written = declarations.flatMap((node) => (ts.isPropertySignature(node) && node.type ? [oneLine(node.type)] : []))
      const optional = declarations.some((node) => ts.isPropertySignature(node) && node.questionToken)
      rows.push({
        name: property.name,
        type: written.find((text) => text !== "undefined") ?? checker.typeToString(checker.getTypeOfSymbol(property)),
        required: !optional && !initials.has(property.name),
        initial: initials.get(property.name),
        note: noteOf(property),
      })
    }
    return { rows, others }
  }

  const callable = (name: string, note: string, type: ts.Type, at: ts.Node): PropTable[] =>
    type.getCallSignatures().map((signature) => {
      const parameters = signature.parameters.map((item) => {
        const node = item.valueDeclaration
        const written = node && ts.isParameter(node) ? node : undefined
        const optional = written && (written.questionToken || written.initializer) ? "?" : ""
        const initial = written?.initializer ? ` = ${oneLine(written.initializer)}` : ""
        return `${item.name}${initial ? "" : optional}: ${written?.type ? oneLine(written.type) : checker.typeToString(checker.getTypeOfSymbolAtLocation(item, at))}${initial}`
      })
      const result = checker.typeToString(signature.getReturnType(), at, ts.TypeFormatFlags.NoTruncation)
      // The type of a schema or of a toast says nothing that its user needs.
      return { kind: "function", name, note, text: `(${parameters.join(", ")})${result.length < 90 && !/Zod|string \| number/.test(result) ? `: ${result}` : ""}`, rows: [] }
    })

  return Object.fromEntries(
    files.map((path) => {
      const source = program.getSourceFile(path)!
      const tables: PropTable[] = []
      for (const statement of source.statements) {
        const exported = ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some((item) => item.kind === ts.SyntaxKind.ExportKeyword)
        // One that is not exported counts too when an exported function takes it.
        if (!exported && !(ts.isInterfaceDeclaration(statement) && !/Props$/.test(statement.name.text))) continue
        if (ts.isInterfaceDeclaration(statement)) {
          const symbol = checker.getSymbolAtLocation(statement.name)!
          tables.push({ kind: "type", name: statement.name.text, generics: statement.typeParameters && `<${statement.typeParameters.map((item) => item.getText()).join(", ")}>`, note: noteOf(symbol), rows: rowsOf(checker.getTypeAtLocation(statement), new Map()).rows })
        }
        if (ts.isTypeAliasDeclaration(statement)) tables.push({ kind: "type", name: statement.name.text, note: noteOf(checker.getSymbolAtLocation(statement.name)!), text: oneLine(statement.type), rows: [] })
        if (ts.isVariableStatement(statement)) {
          for (const { name } of statement.declarationList.declarations) {
            const symbol = checker.getSymbolAtLocation(name)!
            const type = checker.getTypeAtLocation(name)
            tables.push(...callable(name.getText(), noteOf(symbol), type, name))
            // An object of functions, such as notify.
            if (type.getCallSignatures().length === 0) for (const member of checker.getPropertiesOfType(type)) if (member.declarations?.some((node) => node.parent.parent === name.parent)) tables.push(...callable(`${name.getText()}.${member.name}`, noteOf(member), checker.getTypeOfSymbol(member), name))
          }
        }
        if (ts.isFunctionDeclaration(statement) && statement.name && /^[a-z]/.test(statement.name.text)) tables.push(...callable(statement.name.text, noteOf(checker.getSymbolAtLocation(statement.name)!), checker.getTypeAtLocation(statement), statement))
        if (ts.isFunctionDeclaration(statement) && statement.name && path.endsWith(".tsx") && /^[A-Z]/.test(statement.name.text)) {
          const [parameter] = statement.parameters
          const initials = new Map<string, string>()
          if (parameter && ts.isObjectBindingPattern(parameter.name))
            for (const element of parameter.name.elements) if (element.initializer) initials.set((element.propertyName ?? element.name).getText(), oneLine(element.initializer))
          const { rows, others } = parameter ? rowsOf(checker.getTypeAtLocation(parameter), initials) : { rows: [], others: false }
          const base = others ? /extends (?:Omit<)?ComponentProps<(?:typeof )?"?(\w+)"?>/.exec(source.text.slice(0, statement.pos))?.[1] : undefined
          tables.push({ kind: "component", name: statement.name.text, note: noteOf(checker.getSymbolAtLocation(statement.name)!), rows, rest: base })
        }
      }
      const names = new Set(source.statements.flatMap((node) => (ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((item) => item.kind === ts.SyntaxKind.ExportKeyword) && (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) ? [node.name.text] : [])))
      for (const table of tables) if (names.has(table.name)) table.exported = true
      return [basename(path).replace(/\.tsx?$/, ""), tables]
    })
  )
}
