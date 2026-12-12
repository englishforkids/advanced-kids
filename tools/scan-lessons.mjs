// Сканує всі уроки й визначає, як підключити їх до ADVANCED KIDS CORE.
// node tools/scan-lessons.mjs  → друкує JSON (використовується для core/lesson-registry.js)
import fs from 'fs'; import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dirs = fs.readdirSync(path.join(root, 'lessons')).filter(d => /^lesson-\d+$/.test(d)).sort();
const out = [];
for (const d of dirs) {
  const n = +d.split('-')[1];
  const dir = path.join(root, 'lessons', d);
  const main = path.join(dir, d + '.html');
  if (!fs.existsSync(main)) { out.push({ n, error: 'no main html' }); continue; }
  let src = fs.readFileSync(main, 'utf8');
  const jsDir = path.join(dir, 'js');
  if (fs.existsSync(jsDir)) for (const f of fs.readdirSync(jsDir)) src += '\n' + fs.readFileSync(path.join(jsDir, f), 'utf8');
  const keyM = src.match(/storageKey\s*:\s*['"]([^'"]+)['"]/) || src.match(/\b(?:const|let|var)\s+(?:KEY|STORE_KEY|SKEY|LS_KEY)\s*=\s*['"]([^'"]+)['"]/);
  const engine = /AK2TaskEngine/.test(src);
  const mergeFresh = /Object\.assign\(\s*((FRESH|fresh|freshState)\(\)|F)\s*,/.test(src);
  const needsV1 = /\.v\s*===\s*1/.test(src);
  const hereModel = /here\s*:\s*true/.test(src) && /students/.test(src);
  const globalApp = /window\.APP\s*=/.test(src);
  const live = /SUPABASE_URL/.test(src);
  const usesCfgStudents = /CFG\.STUDENTS|LESSON_CONFIG\.STUDENTS/.test(src);
  const r0 = src.match(/R0\s*=\s*Object\.assign\(\{([^}]*)\}\s*,\s*CFG\.ROUNDS/);
  const roundKeys = r0 ? [...r0[1].matchAll(/([a-zA-Z]+)\s*:/g)].map(x => x[1]) : [];
  const studentShape = (src.match(/mkStudents\s*=[^;]*?\(\{([^}]*)\}\)/) || [])[1] || '';
  let model = 'compatible';
  if (engine && globalApp) model = 'engine';                         // APP.eng: setCount / rename / setActive
  else if (usesCfgStudents) model = 'config';                         // LESSON_CONFIG.STUDENTS (+ ROUNDS)
  else if (hereModel && mergeFresh && /here\s*:\s*true/.test(studentShape)) model = 'seed';   // збережений стан {students:[…]}
  const gone = /gone\s*:\s*false/.test(studentShape);
  const stm = src.match(/(?:const|A\.)\s*STAGES\s*=\s*\[([\s\S]*?)\];/);
  const canon = (id, name) => { const t = (id + ' ' + name).toLowerCase();
    return /warm/.test(t) ? 'warmup' : /vocab|recall|word/.test(t) ? 'vocab' : /read/.test(t) ? 'reading' : /listen/.test(t) ? 'listening' : /gramm|condit|rule/.test(t) ? 'grammar' : /speak|discuss/.test(t) ? 'speaking' : null; };
  const stageMap = {};
  if (stm) for (const x of stm[1].matchAll(/id:\s*'([\w-]+)'\s*,\s*name:\s*'([^']+)'/g)) { const c = canon(x[1], x[2]); if (c) stageMap[x[1]] = c; }
  const stages = [...new Set(Object.values(stageMap))];
  const vm = src.match(/\b(?:d|o|raw|st)\s*&&\s*(?:d|o|raw|st)\.v\s*===\s*(\d+)/);
  out.push({ n, file: `lessons/${d}/${d}.html`, key: keyM ? keyM[1] : null, model, roundKeys, gone, v: vm ? +vm[1] : null, stages, stageMap, live });
}
if (process.argv.includes('--write')) {
  const ROUND_MAP = { vocab: 'vocab', recall: 'vocab', words: 'vocab', comp: 'reading', read: 'reading', listen: 'listening', gram: 'grammar', grammar: 'grammar', speak: 'speaking', warm: 'warmup', warmup: 'warmup' };
  const reg = {};
  out.forEach(x => { reg[x.n] = { key: x.key, model: x.model };
    if (x.roundKeys.length) reg[x.n].rounds = Object.fromEntries(x.roundKeys.map(k => [ROUND_MAP[k] || k, k]));
    if (x.gone) reg[x.n].gone = true;
    if (x.v) reg[x.n].v = x.v;
    if (x.model === 'engine' && x.stages.length) { reg[x.n].stages = x.stages; reg[x.n].stageMap = x.stageMap; }
    else if (x.roundKeys.length) reg[x.n].stages = x.roundKeys.map(k => ROUND_MAP[k] || k); });
  const js = `/* ═══════════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · РЕЄСТР ІНТЕГРАЦІЇ УРОКІВ (згенеровано tools/scan-lessons.mjs --write)
   model:
     engine     — урок з AK2TaskEngine і window.APP: учні, множники й активні учасники
                  передаються напряму (повна інтеграція Teacher Setup).
     config     — урок читає LESSON_CONFIG.STUDENTS (+ ROUNDS): імена присутніх і множники
                  підставляються перед стартом уроку.
     seed       — урок відновлює збережений стан {students:[…]}: міст записує склад групи.
     compatible — урок без списку учнів: працюють вибір групи, відвідуваність, автозбереження
                  й відновлення стану, оцінювання, Finish Lesson (безпечний сумісний режим).
   key — ключ localStorage, у якому урок зберігає свій стан (для автозбереження в хмару
         й Resume Lesson на іншому пристрої). null → відновлення лише в межах браузера.
   Новий урок за стандартом docs/LESSON-INTEGRATION-STANDARD.md можна додати сюди вручну.
   ═══════════════════════════════════════════════════════════════════════════ */
window.AK_LESSON_REGISTRY = ${JSON.stringify(reg, null, 1).replace(/\n\s+(?=[^"{}\[\]])/g, ' ')};
`;
  fs.writeFileSync(path.join(root, 'core/lesson-registry.js'), js);
  console.log('written core/lesson-registry.js');
} else console.log(JSON.stringify(out, null, 1));
