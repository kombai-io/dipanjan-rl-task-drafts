import { readdir, readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import ts from 'typescript';

const root = resolve(import.meta.dirname, '..');
const approved = /^apps\/web\/src\/features\/(?:account|help)\//;
const errors: string[] = [];

async function inspect(folder: string) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const file = resolve(folder, entry.name);
    if (entry.isDirectory()) {
      await inspect(file);
      continue;
    }
    if (!/\.tsx?$/.test(entry.name) || /\.(test|spec)\./.test(entry.name)) continue;
    const name = relative(root, file);
    if (approved.test(name)) continue;
    const source = ts.createSourceFile(
      name,
      await readFile(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      name.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    function visit(node: ts.Node) {
      const parent = node.parent;
      const imported =
        parent &&
        (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) &&
        parent.moduleSpecifier === node;
      const loaded =
        parent &&
        ts.isCallExpression(parent) &&
        parent.arguments[0] === node &&
        (parent.expression.kind === ts.SyntaxKind.ImportKeyword ||
          parent.expression.getText() === 'require');
      if (
        (imported || loaded) &&
        ts.isStringLiteral(node) &&
        /(?:^@st\/|\/)legacy-ui(?:\/|$)/.test(node.text)
      ) {
        const pos = source.getLineAndCharacterOfPosition(node.getStart(source));
        errors.push(name + ':' + (pos.line + 1));
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
}
for (const area of ['web', 'desk', 'office']) await inspect(resolve(root, 'apps', area, 'src'));
if (errors.length) {
  console.error('Legacy component imports outside account or help:\n' + errors.join('\n'));
  process.exitCode = 1;
} else console.log('Legacy component imports are confined to account and help.');
