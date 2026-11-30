import { missingInputs, queryProgram } from './audit-query-keys.ts';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import ts from 'typescript';
import postcss from 'postcss';
import colours from 'color-name';

const root = resolve(import.meta.dirname, '..');
const mode = process.argv[2];
const issues: string[] = [];
const filesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
const read = (p: string) => readFileSync(p, 'utf8');
const apps = ['web', 'desk', 'office'];
const paths = apps.flatMap((app) => filesIn(join(root, 'apps', app, 'src')));
const ui = ['ui', 'legacy-ui'].flatMap((kit) => filesIn(join(root, 'packages', kit, 'src')));
const tsFiles = [...paths, ...ui].filter((p) => /\.tsx?$/.test(p) && !/\.(test|spec)\./.test(p));
const queries = ['query-keys', 'api-clock'].includes(mode) ? queryProgram(tsFiles) : undefined;
const displayWords = (s: string) =>
  /[\p{L}]{2}/u.test(s.replaceAll('&amp;', '&')) &&
  !['Søren & Thorne', 'Søren &amp; Thorne', 'REN', 'THORNE', 'EU', 'US', 'ST-0000'].includes(
    s.trim(),
  );
const textProps = ['title', 'placeholder', 'aria-label', 'alt'];
function inspectCode(path: string) {
  const name = relative(root, path);
  const source =
    queries?.program.getSourceFile(path) ??
    ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
  const fail = (node: ts.Node, reason: string) => {
    const pos = source.getLineAndCharacterOfPosition(node.getStart(source));
    issues.push(name + ':' + (pos.line + 1) + ' ' + reason);
  };
  function attributeValue(attr?: ts.JsxAttribute) {
    const value = attr?.initializer;
    return value && ts.isJsxExpression(value) ? value.expression : value;
  }
  function controlId(attr?: ts.JsxAttribute) {
    const value = attributeValue(attr);
    if (value) return ts.isStringLiteralLike(value) ? value.text : value.getText();
  }
  function directApi(node: ts.Expression, seen = new Set<ts.Node>()): boolean {
    if (seen.has(node)) return false;
    seen.add(node);
    if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node))
      return node.getText().includes('/api/');
    if (ts.isIdentifier(node)) {
      const init = queries?.checker.getSymbolAtLocation(node)?.valueDeclaration;
      if (init && ts.isVariableDeclaration(init) && init.initializer)
        return directApi(init.initializer, seen);
    }
    return false;
  }
  const labels = new Set<string>();
  function findLabels(node: ts.Node) {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText() === 'label'
    ) {
      const attr = node.attributes.properties.find(
        (p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === 'htmlFor',
      );
      const id = controlId(attr);
      if (id) labels.add(id);
    }
    ts.forEachChild(node, findLabels);
  }
  if (mode === 'labels') findLabels(source);
  function visit(node: ts.Node) {
    if (mode === 'raw-strings' && name.startsWith('apps/web/')) {
      if (ts.isJsxText(node) && displayWords(node.text))
        fail(node, 'Untranslated text ' + node.text.trim());
      if (ts.isJsxAttribute(node) && textProps.includes(node.name.getText())) {
        const value = attributeValue(node);
        if (value && ts.isStringLiteralLike(value) && displayWords(value.text))
          fail(node, 'Untranslated ' + node.name.getText());
      }
      if (
        ts.isJsxExpression(node) &&
        node.expression &&
        ts.isStringLiteralLike(node.expression) &&
        !ts.isJsxAttribute(node.parent) &&
        displayWords(node.expression.text)
      )
        fail(node, 'Untranslated literal');
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText();
      const attrs = new Map(
        node.attributes.properties.filter(ts.isJsxAttribute).map((p) => [p.name.getText(), p]),
      );
      if (mode === 'image-alt' && tag === 'img') {
        const alt = attributeValue(attrs.get('alt'));
        if (!alt || alt.kind === ts.SyntaxKind.NullKeyword || alt.getText() === 'undefined')
          fail(node, 'Image needs alt text or an empty alt');
      }
      if (
        mode === 'labels' &&
        ['input', 'textarea', 'select'].includes(tag) &&
        !['hidden', 'submit', 'button'].includes(
          attrs.get('type')?.initializer?.getText().replace(/['"]/g, '') ?? '',
        ) &&
        !attrs.has('aria-label') &&
        !attrs.has('aria-labelledby')
      ) {
        let parent: ts.Node | undefined = node.parent;
        while (
          parent &&
          !(
            ts.isJsxElement(parent) &&
            ['label', 'Field', 'FormRow'].includes(parent.openingElement.tagName.getText())
          )
        )
          parent = parent.parent;
        const id = controlId(attrs.get('id'));
        const paired = id && labels.has(id);
        if (!parent && !paired) fail(node, 'Control needs an associated label');
      }
    }
    if (
      mode === 'query-keys' &&
      ts.isCallExpression(node) &&
      ['useQuery', 'useSuspenseQuery'].includes(node.expression.getText())
    ) {
      const arg = node.arguments[0];
      if (!arg || !ts.isObjectLiteralExpression(arg)) fail(node, 'Declare the query options');
      else {
        const key = arg.properties.find((p) => p.name?.getText() === 'queryKey');
        if (!key) fail(node, 'Missing queryKey');
        else if (ts.isPropertyAssignment(key)) {
          const expr = key.initializer;
          for (const input of missingInputs(queries!.checker, arg, expr))
            fail(expr, 'Query key omits ' + input);
          if (ts.isArrayLiteralExpression(expr)) {
            if (
              !expr.elements.length ||
              expr.elements.some(
                (e) =>
                  ts.isObjectLiteralExpression(e) &&
                  e.properties.some((p) => ts.isMethodDeclaration(p)),
              )
            )
              fail(expr, 'Invalid query key');
          } else if (!(
            ts.isIdentifier(expr) ||
            ts.isCallExpression(expr) ||
            ts.isPropertyAccessExpression(expr)
          ))
            fail(expr, 'Use a query-key tuple or factory');
        }
      }
    }
    if (
      mode === 'api-clock' &&
      ts.isCallExpression(node) &&
      node.expression.getText() === 'fetch'
    ) {
      const url = node.arguments[0];
      if (url && directApi(url))
        fail(node, 'Wrap API requests in apiPath to include the shop clock');
    }
    if (
      mode === 'local-services' &&
      ts.isStringLiteralLike(node) &&
      /https?:\/\/(?:localhost|127\.0\.0\.1):\d+/.test(node.text)
    )
      fail(node, 'Use the same-origin API proxy');
    ts.forEachChild(node, visit);
  }
  visit(source);
}
function inspectDocs() {
  for (const app of apps) {
    const folder = join(root, 'docs/pages', app);
    const docs = filesIn(folder)
      .filter((p) => p.endsWith('.md'))
      .map(read)
      .join('\n');
    const file = join(root, 'apps', app, 'src/routes.ts');
    const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true);
    function visit(node: ts.Node) {
      if (
        ts.isPropertyAssignment(node) &&
        ts.isStringLiteral(node.initializer) &&
        node.initializer.text.startsWith('/')
      ) {
        const route = node.initializer.text;
        if (!docs.includes('`' + route + '`'))
          issues.push(app + ' page documentation missing ' + route);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
}
function inspectAssets() {
  const folder = join(root, 'server/db/seed');
  for (const file of ['products', 'autumn-products']) {
    const pieces: { slug: string; image: string }[] = JSON.parse(
      read(join(folder, file + '.json')),
    );
    for (const p of pieces)
      if (!p.image.startsWith('/images/products/') || !existsSync(join(root, 'public', p.image)))
        issues.push(p.slug + ' missing studio image ' + p.image);
  }
}
function inspectMigrations() {
  const names = readdirSync(join(root, 'server/db/migrations'))
    .filter((p) => p.endsWith('.sql'))
    .sort();
  for (const name of names) {
    const date = name.slice(0, 10);
    if (
      !/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.sql$/.test(name) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date
    )
      issues.push('Invalid migration name ' + name);
    const statements = read(join(root, 'server/db/migrations', name)).split(
      '--> statement-breakpoint',
    );
    if (statements.some((s) => !s.trim())) issues.push('Empty migration statement in ' + name);
  }
}
function inspectCss() {
  const palette = new Set(['packages/ui/src/tokens.css', 'packages/ui/src/palette.css']);
  const named = new Set(Object.keys(colours));
  const literals = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\)/gi;
  for (const path of [...paths, ...ui].filter(
    (p) => p.endsWith('.css') && !palette.has(relative(root, p)),
  )) {
    postcss.parse(read(path), { from: path }).walkDecls((decl) => {
      const value = decl.value.replace(/url\([^)]*\)|--[\w-]+|"[^"]*"|'[^']*'/gi, '');
      const matches = [...value.matchAll(literals)].map((match) => match[0]);
      if (/(color|background|border|outline|shadow|fill|stroke|decoration)/.test(decl.prop)) {
        for (const word of value.toLowerCase().match(/[\w-]+/g) ?? [])
          if (named.has(word)) matches.push(word);
      }
      for (const match of matches)
        issues.push(
          relative(root, path) +
            ':' +
            decl.source?.start?.line +
            ' use a palette token for ' +
            match,
        );
    });
  }
}
const codeModes = [
  'raw-strings',
  'labels',
  'image-alt',
  'query-keys',
  'api-clock',
  'local-services',
];
if (codeModes.includes(mode)) tsFiles.forEach(inspectCode);
else if (mode === 'page-docs') inspectDocs();
else if (mode === 'catalog-images') inspectAssets();
else if (mode === 'migration-names') inspectMigrations();
else if (mode === 'colours') inspectCss();
else throw new Error('Unknown source audit ' + mode);
if (issues.length) {
  console.error(issues.join('\n'));
  process.exitCode = 1;
} else console.log(mode + ' passed');
