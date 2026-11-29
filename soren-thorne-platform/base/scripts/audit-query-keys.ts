import ts from 'typescript';

export function queryProgram(files: string[]) {
  const program = ts.createProgram(files, {
    target: ts.ScriptTarget.Latest,
    jsx: ts.JsxEmit.Preserve,
    noResolve: true,
    noLib: true,
    types: [],
  });
  return { program, checker: program.getTypeChecker() };
}

function localFunction(checker: ts.TypeChecker, expression: ts.Node) {
  const declaration = ts.isIdentifier(expression)
    ? checker.getSymbolAtLocation(expression)?.valueDeclaration
    : expression;
  const target =
    declaration && ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration;
  if (
    target &&
    (ts.isArrowFunction(target) ||
      ts.isFunctionExpression(target) ||
      ts.isFunctionDeclaration(target))
  )
    return target;
}

type Inputs = Map<ts.Symbol, Set<string>>;

function remember(inputs: Inputs, symbol: ts.Symbol, path: string) {
  const fields = inputs.get(symbol) ?? new Set<string>();
  inputs.set(symbol, fields);
  const added = !fields.has(path);
  fields.add(path);
  return added;
}

// Compare request inputs against the values that identify this component's cached response.
export function missingInputs(
  checker: ts.TypeChecker,
  options: ts.ObjectLiteralExpression,
  key: ts.Expression,
) {
  const entry = options.properties.find((property) => property.name?.getText() === 'queryFn');
  if (!entry) return [];
  const fn = ts.isPropertyAssignment(entry)
    ? entry.initializer
    : ts.isShorthandPropertyAssignment(entry)
      ? entry.name
      : undefined;
  const reader = fn && localFunction(checker, fn);
  if (!reader?.body) return [];
  function bindings(expr: ts.Node, expand: boolean) {
    const found: Inputs = new Map();
    function visit(node: ts.Node) {
      if (ts.isTypeNode(node)) return;
      // For a local key factory only arguments referenced by its implementation can affect its result.
      if (expand && ts.isCallExpression(node)) {
        const factory = localFunction(checker, node.expression);
        if (factory?.body) {
          const used = new Set<ts.Symbol | undefined>();
          function collect(part: ts.Node) {
            if (ts.isIdentifier(part))
              used.add(
                ts.isShorthandPropertyAssignment(part.parent)
                  ? checker.getShorthandAssignmentValueSymbol(part.parent)
                  : checker.getSymbolAtLocation(part),
              );
            ts.forEachChild(part, collect);
          }
          collect(factory.body);
          node.arguments.forEach((arg, index) => {
            const param = factory.parameters[index];
            if (
              !param ||
              !ts.isIdentifier(param.name) ||
              used.has(checker.getSymbolAtLocation(param.name))
            )
              visit(arg);
          });
          return;
        }
      }
      // Keep property paths so a key containing filters.shop does not also cover filters.size.
      if (ts.isIdentifier(node) || ts.isPropertyAccessExpression(node)) {
        let base = node as ts.Node;
        const path: string[] = [];
        while (ts.isPropertyAccessExpression(base)) {
          path.unshift(base.name.text);
          base = base.expression;
        }
        if (!ts.isIdentifier(base)) {
          ts.forEachChild(base, visit);
          return;
        }
        const parent = base.parent;
        if (ts.isPropertyAssignment(parent) && parent.name === base) return;
        const symbol = ts.isShorthandPropertyAssignment(parent)
          ? checker.getShorthandAssignmentValueSymbol(parent)
          : checker.getSymbolAtLocation(base);
        const decl = symbol?.valueDeclaration;
        if (!symbol || !decl || (decl.pos >= reader!.pos && decl.end <= reader!.end)) return;
        if (!ts.isVariableDeclaration(decl) && !ts.isBindingElement(decl) && !ts.isParameter(decl))
          return;
        let scope: ts.Node | undefined = decl.parent;
        while (scope && !ts.isFunctionLike(scope)) scope = scope.parent;
        if (!scope || !remember(found, symbol, path.join('.'))) return;
        if (expand && ts.isVariableDeclaration(decl) && decl.initializer) visit(decl.initializer);
        return;
      }
      ts.forEachChild(node, visit);
    }
    visit(expr);
    return found;
  }
  const keyed = bindings(key, true);
  const omitted: string[] = [];
  for (const [symbol, fields] of bindings(reader.body, false)) {
    const covered = [...(keyed.get(symbol) ?? [])];
    for (const field of fields) {
      if (
        !covered.some((prefix) => !prefix || prefix === field || field.startsWith(prefix + '.'))
      ) {
        omitted.push([symbol.name, field].filter(Boolean).join('.'));
      }
    }
  }
  return omitted;
}
