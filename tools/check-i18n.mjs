// Verifies that every literal t('…') key in web/src has an English translation
// and that translations keep the same {placeholders}. Run: node tools/check-i18n.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', 'web', 'src');
const dictDir = path.join(root, 'i18n', 'en');
const english = {};
for (const file of fs.readdirSync(dictDir).filter((f) => f.endsWith('.ts'))) {
  const text = fs.readFileSync(path.join(dictDir, file), 'utf8');
  const body = text.slice(text.indexOf('{', text.indexOf('=')));
  // Dictionaries are plain object literals of string pairs.
  const dict = Function(`"use strict"; return (${body.replace(/;\s*$/, '')});`)();
  Object.assign(english, dict);
}
const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full !== path.join(root, 'i18n')) walk(full);
    } else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.gen.ts')) files.push(full);
  }
})(root);
const call = /(?<![\w.$])t\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/gs;
const contextCall = /(?<![\w.$])tc\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1\s*,\s*(['"])((?:\\.|(?!\3)[^\\])*)\3/gs;
const unescape = (s, q) => Function(`"use strict"; return ${q}${s}${q};`)();
const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
let problems = 0;
let keys = 0;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const found = [
    ...[...source.matchAll(call)].map((m) => [m.index, unescape(m[2], m[1])]),
    ...[...source.matchAll(contextCall)].map((m) => [m.index, `${unescape(m[2], m[1])}::${unescape(m[4], m[3])}`]),
  ];
  for (const [index, key] of found) {
    keys++;
    const line = source.slice(0, index).split('\n').length;
    const where = `${path.relative(process.cwd(), file)}:${line}`;
    if (!(key in english)) {
      problems++;
      console.log(`missing  ${where}  ${JSON.stringify(key)}`);
    } else if (placeholders(key) !== placeholders(english[key])) {
      problems++;
      console.log(`placeholder mismatch  ${where}  ${JSON.stringify(key)}`);
    }
  }
}
console.log(`${keys} translated calls checked, ${Object.keys(english).length} dictionary entries, ${problems} problem(s).`);
process.exit(problems ? 1 : 0);
