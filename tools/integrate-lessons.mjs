// Додає ОДИН рядок підключення ADVANCED KIDS CORE на початок <head> кожного уроку.
// Ідемпотентно: повторний запуск нічого не дублює. Контент уроків не змінюється.
// node tools/integrate-lessons.mjs [--check]
import fs from 'fs'; import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TAG = '<script src="../../core/ak-bridge.js"></script><!-- Advanced Kids Core: groups, attendance, autosave -->';
const check = process.argv.includes('--check');
let changed = 0, already = 0;
for (const d of fs.readdirSync(path.join(root, 'lessons')).filter(x => /^lesson-\d+$/.test(x)).sort()) {
  const f = path.join(root, 'lessons', d, d + '.html');
  if (!fs.existsSync(f)) continue;
  const src = fs.readFileSync(f, 'utf8');
  if (src.includes('core/ak-bridge.js')) { already++; continue; }
  const i = src.search(/<head[^>]*>/i);
  if (i < 0) { console.warn('no <head> in', d); continue; }
  const end = src.indexOf('>', i) + 1;
  const out = src.slice(0, end) + '\n' + TAG + src.slice(end);
  if (!check) fs.writeFileSync(f, out);
  changed++;
}
console.log(`${check ? '[check] would change' : 'changed'}: ${changed}, already integrated: ${already}`);
