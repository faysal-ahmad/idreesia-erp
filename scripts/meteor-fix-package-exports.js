/**
 * Meteor's npm resolver does not honor package.json "exports". It finds a
 * package's root through "main"/"module"/"browser" (or index.js), and a
 * subpath only if that file exists on disk. @mdxeditor/editor (the shared
 * MarkdownEditor control) depends on packages that declare these only in
 * their exports map, e.g.
 *   mdast-util-highlight-mark             -> lib/index.js (no "main")
 *   @lexical/react/LexicalComposerContext -> dist/LexicalComposerContext.js
 *   @radix-ui/utils/dom                   -> dist/dom.js
 * @elevenlabs/client (dictation in Correspondence) has only an exports map too.
 * Since both are loaded with a dynamic import, a missing root entry
 * shows up only at runtime ("Cannot find module ...").
 *
 * For every package that ROOT_PACKAGES depend on (directly or not), this
 * script writes small stub files where Meteor looks, re-exporting the file
 * the exports map points to:
 *   - index.js, when the package has no main/module/browser entry;
 *   - one file per exports subpath that isn't a file on disk. A subpath that
 *     is a folder (uvu/assert/index.js) gets a sibling file (uvu/assert.js),
 *     which Meteor finds first, so the ESM build below is used.
 * Conditions are picked as browser bundlers do: browser, import, module,
 * default, then require. ESM throughout matches Meteor's own use of
 * "module"; mixing in CommonJS breaks default imports (require('kleur')
 * from uvu's CommonJS build got kleur's ESM namespace, not the function).
 * Real files in the packages are never overwritten.
 *
 * Keep this outside idreesia-web/ — Meteor would otherwise bundle it for the browser.
 */
const fs = require('fs');
const path = require('path');

// Packages whose whole dependency tree is fixed.
const ROOT_PACKAGES = ['@mdxeditor/editor', '@elevenlabs/client'];

const CONDITIONS = ['browser', 'import', 'module', 'default', 'require'];
const STUB_MARKER = '// meteor-fix-package-exports';
const JS_FILE = /\.(m|c)?js$/;

const repoRoot = path.join(__dirname, '..');
const nodeModulesRoots = [
  path.join(repoRoot, 'idreesia-web', 'node_modules'),
  path.join(repoRoot, 'node_modules'),
];

/** The file an exports entry points to, for a browser bundle. */
function resolveTarget(entry) {
  if (entry === null || entry === undefined) return null;
  if (typeof entry === 'string') return entry;
  if (Array.isArray(entry)) {
    for (const item of entry) {
      const target = resolveTarget(item);
      if (target) return target;
    }
    return null;
  }
  for (const condition of CONDITIONS) {
    if (condition in entry) {
      const target = resolveTarget(entry[condition]);
      if (target) return target;
    }
  }
  return null;
}

/** Node's lookup: the nearest node_modules/<name> up from a directory. */
function resolvePackageDir(fromDir, name, stopDir) {
  let dir = fromDir;
  for (;;) {
    const candidate = path.join(dir, 'node_modules', name);
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate;
    const parent = path.dirname(dir);
    if (dir === stopDir || parent === dir) return null;
    dir = parent;
  }
}

/** Every installed package the root packages depend on, with their own dirs. */
function dependencyTree(nodeModulesDir) {
  const stopDir = path.dirname(nodeModulesDir);
  const found = new Map();
  const pending = ROOT_PACKAGES.map(name => resolvePackageDir(stopDir, name, stopDir)).filter(
    Boolean
  );
  while (pending.length) {
    const dir = pending.pop();
    if (found.has(dir)) continue;
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    found.set(dir, pkg);
    const deps = { ...pkg.dependencies, ...pkg.peerDependencies, ...pkg.optionalDependencies };
    for (const name of Object.keys(deps)) {
      const depDir = resolvePackageDir(dir, name, stopDir);
      if (depDir && !found.has(depDir)) pending.push(depDir);
    }
  }
  return found;
}

/** The exports map's root entry ("." or the whole map when it has no subpaths). */
function rootEntry(exportsMap) {
  if (typeof exportsMap === 'string' || Array.isArray(exportsMap)) return exportsMap;
  const keys = Object.keys(exportsMap);
  if (keys.length && keys.every(key => !key.startsWith('.'))) return exportsMap;
  return exportsMap['.'];
}

/** Subpath ("./dom") -> target ("./dist/dom.js"), with wildcards expanded. */
function subpathTargets(pkgDir, exportsMap) {
  const result = new Map();
  if (typeof exportsMap !== 'object' || Array.isArray(exportsMap)) return result;
  for (const [key, entry] of Object.entries(exportsMap)) {
    if (key === '.' || !key.startsWith('./')) continue;
    const target = resolveTarget(entry);
    if (!target) continue;
    if (!key.includes('*')) {
      result.set(key, target);
      continue;
    }
    // "./*" -> "./dist/*.js": list the files that match the target pattern.
    // Split on the last "/" ("./dist/" -> "./dist" + ""): path.dirname would
    // drop the trailing folder.
    const [prefix, suffix] = target.split('*');
    const slash = prefix.lastIndexOf('/');
    const dir = path.join(pkgDir, prefix.slice(0, slash + 1));
    if (!fs.existsSync(dir)) continue;
    const base = prefix.slice(slash + 1);
    for (const file of fs.readdirSync(dir)) {
      if (!file.startsWith(base) || !file.endsWith(suffix)) continue;
      const stem = file.slice(base.length, file.length - suffix.length);
      if (!stem || stem.includes('/')) continue;
      result.set(key.replace('*', stem), target.replace('*', stem));
    }
  }
  return result;
}

/** Is there a file (not a folder) Meteor would load for this path? */
function existsAsFile(filePath) {
  return ['', '.js', '.mjs', '.cjs'].some(ext => {
    const candidate = filePath + ext;
    return fs.existsSync(candidate) && fs.statSync(candidate).isFile();
  });
}

function stubSource(pkgDir, isEsmPackage, stubPath, target) {
  let relative = path
    .relative(path.dirname(stubPath), path.join(pkgDir, target))
    .split(path.sep)
    .join('/');
  if (!relative.startsWith('.')) relative = `./${relative}`;
  const esmTarget = target.endsWith('.mjs') || (isEsmPackage && !target.endsWith('.cjs'));
  if (!esmTarget) {
    return `${STUB_MARKER}\nmodule.exports = require('${relative}');\n`;
  }
  const source = fs.readFileSync(path.join(pkgDir, target), 'utf8');
  const hasDefault = /export\s+default\b|as\s+default\b/.test(source);
  return `${STUB_MARKER}\nexport * from '${relative}';\n${
    hasDefault ? `export { default } from '${relative}';\n` : ''
  }`;
}

/** Writes a stub unless a real file is there; rewrites our own stubs. */
function writeStub(pkgDir, isEsmPackage, stubPath, target) {
  if (fs.existsSync(stubPath)) {
    if (!fs.readFileSync(stubPath, 'utf8').startsWith(STUB_MARKER)) return false;
  }
  fs.mkdirSync(path.dirname(stubPath), { recursive: true });
  fs.writeFileSync(stubPath, stubSource(pkgDir, isEsmPackage, stubPath, target));
  return true;
}

function fixPackage(pkgDir, pkg) {
  if (!pkg.exports || pkg.name?.startsWith('@types/')) return 0;
  const isEsmPackage = pkg.type === 'module';
  let written = 0;

  // The root, when Meteor has nothing else to go on.
  const indexPath = path.join(pkgDir, 'index.js');
  const hasOwnIndex =
    fs.existsSync(indexPath) && !fs.readFileSync(indexPath, 'utf8').startsWith(STUB_MARKER);
  if (!pkg.main && !pkg.module && !pkg.browser && !hasOwnIndex) {
    const target = resolveTarget(rootEntry(pkg.exports));
    if (target && JS_FILE.test(target) && fs.existsSync(path.join(pkgDir, target))) {
      if (writeStub(pkgDir, isEsmPackage, indexPath, target)) written += 1;
    }
  }

  for (const [subpath, target] of subpathTargets(pkgDir, pkg.exports)) {
    // Only modules: "./style.css" or "./package.json" need no stub.
    if (!JS_FILE.test(target) || !fs.existsSync(path.join(pkgDir, target))) continue;
    const modulePath = path.join(pkgDir, subpath);
    // "./X.js" is already a file name; "./X" gets ".js" so Meteor finds it.
    const stubPath = JS_FILE.test(subpath) ? modulePath : `${modulePath}.js`;
    if (!fs.existsSync(stubPath) && existsAsFile(modulePath)) continue;
    if (writeStub(pkgDir, isEsmPackage, stubPath, target)) written += 1;
  }
  return written;
}

for (const root of nodeModulesRoots) {
  if (!fs.existsSync(root)) continue;
  for (const [pkgDir, pkg] of dependencyTree(root)) {
    const written = fixPackage(pkgDir, pkg);
    if (written) {
      // eslint-disable-next-line no-console
      console.log(
        `[meteor-fix-package-exports] ${path.relative(repoRoot, pkgDir)}: ${written} stub(s)`
      );
    }
  }
}
