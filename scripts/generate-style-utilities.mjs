import { readFile, writeFile } from 'node:fs/promises';

const files = [
  'index.html',
  'src/features/legacy-app/base-app.js',
  'src/features/legacy-app/morrow.js',
  'src/features/legacy-app/overrides.js',
  'src/features/legacy-app/pro.js',
];
const safeProperties = new Set([
  'align-items',
  'background',
  'border',
  'border-radius',
  'color',
  'cursor',
  'display',
  'flex',
  'gap',
  'height',
  'justify-content',
  'margin',
  'margin-left',
  'margin-top',
  'max-width',
  'min-height',
  'outline',
  'padding',
  'position',
  'resize',
  'right',
  'text-align',
  'text-decoration',
  'top',
  'width',
  'z-index',
]);
function styleClass(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return 'u-s' + (hash >>> 0).toString(36);
}
function safeDeclarations(value) {
  if (value.includes('${')) return null;
  const declarations = value
    .split(';')
    .filter(Boolean)
    .map((item) => {
      const split = item.indexOf(':');
      if (split < 1) return null;
      const property = item.slice(0, split).trim().toLowerCase();
      const content = item.slice(split + 1).trim();
      if (
        !safeProperties.has(property) ||
        !content ||
        /url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:/i.test(content)
      )
        return null;
      if (!/^[\w\s#.,%()+\-:'"/]+$/.test(content)) return null;
      return `${property}:${content}`;
    });
  return declarations.some((value) => !value) ? null : declarations.join(';');
}
const styles = new Map();
for (const file of files) {
  const source = await readFile(file, 'utf8');
  for (const match of source.matchAll(/\bstyle\s*=\s*(["'])(.*?)\1/gs)) {
    const value = match[2];
    const declarations = safeDeclarations(value);
    if (declarations) styles.set(value, declarations);
  }
}
const utilityCss = [...styles].map(([value, declarations]) => `.${styleClass(value)}{${declarations}}`).join('\n');
const progressCss = Array.from({ length: 101 }, (_, value) => [
  `#content .bar[data-progress="${value}"]{background:linear-gradient(90deg,#a5d817 0%,#d1fb4c ${value}%,#34362b ${value}%,#34362b 100%)}`,
  `.morrow-progress[data-progress="${value}"]>i{width:${value}%}`,
  `#reelProgress[data-progress="${value}"]{width:${value}%}`,
]).join('\n');
await writeFile(
  'public/style-utilities.css',
  `${utilityCss}\n${progressCss}\n.copy-staging{position:fixed;opacity:0;pointer-events:none;inset:auto auto 0 0;width:1px;height:1px}\n`,
);
console.log(`Generated ${styles.size} CSP-safe utility classes.`);
