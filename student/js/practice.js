/* ═══════════════════════════════════════════════════════════════════════════
   STUDENT · PRACTICE ZONE: лексика (12 типів), граматика, повторення, помилки.
   Правильність, XP і прогрес слів рахує сервер (student_submit_answer).
   Неперевірені відповіді (флешкарти) позначаються як самооцінка.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const SA = window.SA, DB = window.AKDB, Core = window.AKCore, esc = SA.esc, $ = SA.$;
  const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  const VOCAB_TYPES = [
    ['flashcard', '🃏', 'Flashcards', 'Flip the card and check yourself'],
    ['en_ua', '🇬🇧→🇺🇦', 'Word → Ukrainian', 'Pick the translation'],
    ['ua_en', '🇺🇦→🇬🇧', 'Ukrainian → English', 'Pick the English word'],
    ['en_def', '💡', 'Word → Definition', 'Pick the simple English meaning'],
    ['def_en', '🔎', 'Definition → Word', 'Read the meaning, find the word'],
    ['match', '🔗', 'Matching', 'Match words and translations'],
    ['mc_word', '✅', 'Multiple Choice', 'A mix of choice questions'],
    ['gap', '✍️', 'Fill in the Gaps', 'Type the missing word in the sentence'],
    ['spelling', '🔤', 'Spelling Challenge', 'Type the word correctly'],
    ['sentence', '🧩', 'Sentence Completion', 'Choose the word that completes the sentence'],
    ['mixed', '🔀', 'Mixed Vocabulary Quiz', 'A bit of everything'],
    ['mistakes', '🛠', 'Mistake Review', 'Words you got wrong before']];
  const GRAMMAR_TYPES = [['mc', '✅', 'Multiple Choice', 'Choose the correct form'], ['gap', '✍️', 'Gap Fill', 'Complete the sentence'],
    ['rewrite', '🔁', 'Sentence Transformation', 'Rewrite the sentence'], ['error', '🐞', 'Error Correction', 'Find the mistake'], ['mixed', '🔀', 'Mixed Grammar Revision', 'All question types']];
  const LENGTHS = [[5, 'Quick Practice'], [10, 'Standard Practice'], [20, 'Intensive Practice']];
  const NAMES = Object.fromEntries([...VOCAB_TYPES, ...GRAMMAR_TYPES.map(([k, e, t]) => ['g_' + k, e, t])].map(([k, , t]) => [k, t]));

  const P = SA.practice = { active: false };

  /* ═════════ вибір тренування ═════════ */
  SA.views.practice = async (main, r) => {
    const lessons = (await Core.student.getAvailableLessons()).filter(l => l.access === 'practice' || l.access === 'full');
    const lessonId = r.q.get('lesson');
    const L = lessons.find(l => l.id === lessonId);
    const st = { cat: r.q.get('kind') === 'grammar' ? 'grammar' : 'vocabulary', ex: 'mixed', len: 10, custom: 15, timer: false,
      scope: L ? 'lesson' : 'all', unit: L ? L.unit : (lessons[0] && lessons[0].unit) };
    if (L && !L.words && L.grammar) st.cat = 'grammar';
    const units = [...new Set(lessons.map(l => l.unit))].filter(u => u != null);   // урок ще без юніту — лише «This lesson» / «All»
    if (st.unit == null) st.unit = units[0];
    const draw = () => {
      const types = st.cat === 'vocabulary' ? VOCAB_TYPES : GRAMMAR_TYPES;
      main.innerHTML = `<h1>Practice Zone</h1><p class="sub">${L ? `Lesson ${L.number} — ${esc(L.title)}` : 'Train on your own — words, grammar and your mistakes'}</p>
        ${!lessons.length ? '<div class="ghost" style="margin-top:14px"><h3>Nothing open yet</h3><p>Practice materials are coming soon — your teacher unlocks lessons after class.</p></div>' : `
        <div class="seg" role="group" aria-label="Category" style="margin:16px 0">${[['vocabulary', 'Vocabulary'], ['grammar', 'Grammar'], ['listening', 'Listening']].map(([k, l]) => `<button type="button" data-cat="${k}" aria-pressed="${st.cat === k}">${l}</button>`).join('')}</div>
        ${st.cat === 'listening' ? `<div class="ghost"><h3>Listening Tasks</h3><p>Practice materials are coming soon.</p><p class="small">Аудіо з уроків ще не підготовлене для самостійної практики. Щойно його додадуть, вправи з'являться тут.</p></div>` : `
        <h3 style="margin:6px 0 10px">What to practise</h3>
        <div class="chiprow">${L ? `<button class="pill ${st.scope === 'lesson' ? 'ok' : ''}" type="button" data-sc="lesson">This lesson</button>` : ''}
          <button class="pill ${st.scope === 'unit' ? 'ok' : ''}" type="button" data-sc="unit">Unit</button>
          <button class="pill ${st.scope === 'all' ? 'ok' : ''}" type="button" data-sc="all">All my lessons</button>
          ${st.cat === 'vocabulary' ? `<button class="pill ${st.scope === 'due' ? 'ok' : ''}" type="button" data-sc="due">Words to review</button>` : ''}
          <button class="pill ${st.scope === 'mistakes' ? 'ok' : ''}" type="button" data-sc="mistakes">My mistakes</button>
          ${st.scope === 'unit' ? `<select class="in" id="un" style="width:auto">${units.map(u => `<option value="${u}" ${u === st.unit ? 'selected' : ''}>Unit ${u}</option>`).join('')}</select>` : ''}</div>
        <h3 style="margin:16px 0 10px">Exercise</h3>
        <div class="tiles">${types.filter(([k]) => !(k === 'mistakes')).map(([k, em, t, d]) => `<button class="tile ${st.ex === k ? 'on' : ''}" type="button" data-ex="${k}" aria-pressed="${st.ex === k}"><span class="em">${em}</span><b>${t}</b><span>${d}</span></button>`).join('')}</div>
        <h3 style="margin:16px 0 10px">Length</h3>
        <div class="chiprow">${LENGTHS.map(([n, l]) => `<button class="pill ${st.len === n ? 'ok' : ''}" type="button" data-len="${n}">${l} · ${n}</button>`).join('')}
          <button class="pill ${![5, 10, 20].includes(st.len) ? 'ok' : ''}" type="button" data-len="c">Custom</button>
          ${![5, 10, 20].includes(st.len) ? `<input class="in" type="number" id="cl" min="3" max="40" value="${st.len}" style="width:90px" aria-label="Number of questions">` : ''}
          <label class="chk" style="margin-left:8px"><input type="checkbox" id="tm" ${st.timer ? 'checked' : ''}> Timer</label></div>
        <button class="btn primary lg" type="button" id="go" style="margin-top:16px">Start</button>`}`}`;
      main.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { st.cat = b.dataset.cat; st.ex = 'mixed'; if (st.scope === 'due' && st.cat !== 'vocabulary') st.scope = 'all'; draw(); });
      main.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { st.scope = b.dataset.sc; draw(); });
      main.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { st.ex = b.dataset.ex; draw(); });
      main.querySelectorAll('[data-len]').forEach(b => b.onclick = () => { st.len = b.dataset.len === 'c' ? 15 : +b.dataset.len; draw(); });
      if ($('#cl')) $('#cl').onchange = e => { st.len = Math.max(3, Math.min(40, +e.target.value || 10)); };
      if ($('#un')) $('#un').onchange = e => { st.unit = +e.target.value; };
      if ($('#tm')) $('#tm').onchange = e => { st.timer = e.target.checked; };
      if ($('#go')) $('#go').onclick = () => {
        const scope = st.scope === 'lesson' ? { lesson_id: L.id } : st.scope === 'unit' ? { unit: st.unit } : st.scope === 'due' ? { due: true } : st.scope === 'mistakes' ? { mistakes: true } : {};
        const kind = st.scope === 'mistakes' ? 'mistakes' : st.scope === 'due' ? 'review' : st.cat;
        P.start({ kind, cat: st.cat, exercise: st.cat === 'grammar' ? 'g_' + st.ex : st.ex, scope, planned: st.len, timer: st.timer,
          title: (st.cat === 'grammar' ? NAMES['g_' + st.ex] : NAMES[st.ex]) + (L && st.scope === 'lesson' ? ` · Lesson ${L.number}` : '') });
      };
    };
    draw();
  };

  /* ═════════ побудова питань ═════════ */
  function gapSentence(item) {
    const ex = item.example || ''; if (!ex) return null;
    const plain = item.word.replace(/\b(sb|sth|someone|something)\b/gi, '').replace(/\s+/g, ' ').trim();
    for (const w of [item.word, plain]) {
      if (!w) continue;
      const re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[’']/g, "['’]") + '\\b', 'i');
      if (re.test(ex)) return { text: ex.replace(re, '_____'), answer: w };
    }
    return null;
  }
  function options(correct, field, pool, n = 4) {
    const seen = new Set([String(correct[field]).toLowerCase()]);
    const out = [correct[field]];
    shuffle(pool).forEach(p => { const v = p[field]; if (out.length < n && v && !seen.has(String(v).toLowerCase())) { seen.add(String(v).toLowerCase()); out.push(v); } });
    return shuffle(out);
  }
  function vocabQuestion(item, ex, pool) {
    if (ex === 'mixed' || ex === 'mc_word' || ex === 'review') ex = shuffle(ex === 'mc_word' ? ['en_ua', 'ua_en', 'def_en'] : ['en_ua', 'ua_en', 'en_def', 'def_en', 'spelling', 'gap', 'sentence'])[0];
    if ((ex === 'gap' || ex === 'sentence') && !gapSentence(item)) ex = ex === 'gap' ? 'spelling' : 'def_en';
    const q = { itemType: 'vocab', item, ex };
    if (ex === 'flashcard') return Object.assign(q, { front: item.word, back: item.translation, sub: item.definition });
    if (ex === 'en_ua') return Object.assign(q, { prompt: item.word, hint: 'Choose the Ukrainian translation', opts: options(item, 'translation', pool) });
    if (ex === 'ua_en') return Object.assign(q, { prompt: item.translation, hint: 'Choose the English word', opts: options(item, 'word', pool) });
    if (ex === 'en_def') return Object.assign(q, { prompt: item.word, hint: 'Choose the meaning', opts: options(item, 'definition', pool) });
    if (ex === 'def_en') return Object.assign(q, { prompt: item.definition, hint: 'Which word is it?', opts: options(item, 'word', pool), small: true });
    if (ex === 'spelling') return Object.assign(q, { prompt: item.translation, hint: item.definition, typed: true });
    const g = gapSentence(item);
    if (ex === 'gap') return Object.assign(q, { prompt: g.text, hint: `Type the missing word · ${item.translation}`, typed: true, small: true });
    if (ex === 'sentence') return Object.assign(q, { prompt: g.text, hint: 'Choose the word that completes the sentence', opts: options(item, 'word', pool), small: true });
    return Object.assign(q, { ex: 'en_ua', prompt: item.word, hint: 'Choose the Ukrainian translation', opts: options(item, 'translation', pool) });
  }
  function grammarQuestion(g) {
    const q = g.q || {};
    return { itemType: 'grammar', item: g, ex: g.t, gtype: g.t, prompt: g.t === 'error' ? null : q.q, parts: q.parts, opts: q.options, start: q.start,
      hint: { mc: 'Choose the correct answer', gap: 'Complete the sentence', rewrite: 'Rewrite the sentence', error: 'Tap the part with the mistake' }[g.t] + ` · ${g.topic_title}` };
  }

  async function buildQueue(cfg) {
    const n = cfg.planned;
    if (cfg.kind === 'mistakes') {
      const ms = cfg.mistakes || (await Core.student.mistakes()).filter(m => m.status !== 'resolved');
      const [v, g] = await Promise.all([Core.student.items('vocabulary', { mistakes: true }, 60), Core.student.items('grammar', { mistakes: true }, 60)]);
      const vm = new Map(v.items.map(i => [i.id, i])), gm = new Map(g.items.map(i => [i.id, i]));
      const pool = v.pool && v.pool.length ? v.pool : v.items;
      return shuffle(ms).slice(0, n).map(m => m.item_type === 'vocab' ? (vm.get(m.item_id) && vocabQuestion(vm.get(m.item_id), m.exercise === 'flashcard' ? 'en_ua' : m.exercise === 'match' ? 'en_ua' : m.exercise, pool))
        : (gm.get(m.item_id) && grammarQuestion(gm.get(m.item_id)))).filter(Boolean);
    }
    if (cfg.cat === 'grammar' || (cfg.exercise || '').startsWith('g_')) {
      const t = (cfg.exercise || 'g_mixed').slice(2);
      const res = await Core.student.items('grammar', cfg.scope, 60);
      return shuffle(res.items.filter(i => t === 'mixed' || i.t === t)).slice(0, n).map(grammarQuestion);
    }
    const res = await Core.student.items('vocabulary', cfg.scope, cfg.exercise === 'match' ? Math.max(n, 5) : n);
    const pool = (res.pool || []).concat(res.items);
    if (cfg.exercise === 'match') {               // групи по 5 пар
      const out = []; for (let i = 0; i < res.items.length; i += 5) { const grp = res.items.slice(i, i + 5); if (grp.length >= 2) out.push({ itemType: 'vocab', ex: 'match', group: grp, right: shuffle(grp.map(x => ({ id: x.id, t: x.translation }))) }); }
      return out;
    }
    return res.items.map(it => vocabQuestion(it, cfg.exercise, pool));
  }

  /* ═════════ запуск / продовження ═════════ */
  const RUN = id => 'ak_run:' + id;
  P.start = async (cfg) => {
    const main = $('#main');
    main.innerHTML = '<div class="loading"><span class="spin"></span> Preparing questions…</div>';
    try {
      const queue = await buildQueue(cfg);
      const count = cfg.exercise === 'match' ? queue.reduce((a, q) => a + q.group.length, 0) : queue.length;
      if (!count) { main.innerHTML = `<div class="ghost"><h3>Nothing to practise here yet</h3><p>${cfg.scope && cfg.scope.due ? 'No words are due for review today. 🎉' : cfg.kind === 'mistakes' ? 'No mistakes to fix. 🎉' : 'Practice materials are coming soon.'}</p><a class="btn" href="#/practice">Back</a></div>`; return; }
      const clientId = DB.uuid();
      const sessionId = await Core.student.start(cfg.kind, cfg.exercise, cfg.scope, count, clientId);
      P.run = { cfg: Object.assign({}, cfg, { mistakes: undefined }), sessionId, queue, idx: 0, answered: 0, correct: 0, xp: 0, started: Date.now(), count, wrongItems: [] };
      P.save(); if (location.hash !== '#/run') history.pushState(null, '', '#/run'); P.draw();
    } catch (e) { SA.fail(e); main.innerHTML = `<div class="ghost"><h3>Could not start</h3><p>${esc(e.message)}</p><a class="btn" href="#/practice">Back</a></div>`; }
  };
  P.resume = async (u) => {
    let saved = null; try { saved = JSON.parse(localStorage.getItem(RUN(u.id)) || 'null'); } catch (e) { /* */ }
    if (saved && saved.idx < saved.queue.length) { P.run = saved; history.pushState(null, '', '#/run'); return P.draw(); }
    // інший пристрій: нові питання на решту кількості, та сама сесія
    const cfg = { kind: u.kind, cat: u.kind === 'grammar' ? 'grammar' : 'vocabulary', exercise: u.exercise, scope: u.scope || {}, planned: Math.max(1, u.planned - u.answered), title: 'Continue practice' };
    try { const queue = await buildQueue(cfg);
      P.run = { cfg, sessionId: u.id, queue, idx: 0, answered: u.answered, correct: 0, xp: 0, started: Date.now(), count: u.planned, wrongItems: [], resumed: true };
      history.pushState(null, '', '#/run'); P.draw(); } catch (e) { SA.fail(e); }
  };
  P.save = () => { if (P.run) try { localStorage.setItem(RUN(P.run.sessionId), JSON.stringify(P.run)); } catch (e) { /* */ } };
  P.leave = () => { P.save(); P.active = false; clearInterval(P.tick); };
  SA.views.run = async (main) => { if (!P.run) { location.hash = '#/practice'; return; } P.draw(); };

  /* ═════════ екран питання ═════════ */
  P.draw = () => {
    const R = P.run, main = $('#main'); P.active = true;
    if (R.idx >= R.queue.length) return P.finish();
    const q = R.queue[R.idx];
    const done = R.answered, total = R.count;
    main.innerHTML = `<div class="run">
      <div class="runhead"><button class="btn sm ghost" type="button" id="exit">✕ Exit and Save</button>
        <div class="bar" role="progressbar" aria-valuenow="${done}" aria-valuemax="${total}" aria-label="Progress"><i style="width:${Math.round(100 * done / total)}%"></i></div>
        <span class="mono small">${Math.min(done + 1, total)}/${total}</span><span class="pill ok" title="Correct answers">✓ ${R.correct}</span>${R.cfg.timer ? '<span class="pill mono" id="clock">0:00</span>' : ''}</div>
      <div class="card q" id="qbox"><span class="kicker">${esc(R.cfg.title || '')}</span>${body(q)}</div><div id="fbx"></div></div>`;
    $('#exit').onclick = () => { P.leave(); SA.toast('Saved — continue from Home'); location.hash = '#/home'; };
    if (R.cfg.timer) { clearInterval(P.tick); const t0 = R.started; P.tick = setInterval(() => { const c = $('#clock'); if (!c) return clearInterval(P.tick); const s = Math.floor((Date.now() - t0) / 1000); c.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 1000); }
    bind(q);
  };

  function body(q) {
    if (q.ex === 'flashcard') return `<div class="flash"><button class="face" type="button" id="card" aria-live="polite">${esc(q.front)}<small>Tap to flip</small></button></div>
      <div class="opts" id="self" hidden><p class="muted">Did you know it?</p><button class="opt" type="button" data-self="1">✓ I knew it</button><button class="opt" type="button" data-self="0">↻ Still learning</button></div>`;
    if (q.ex === 'match') return `<div class="prompt" style="font-size:22px">Match the pairs</div><div class="match"><div class="col">${q.group.map(x => `<button type="button" data-l="${x.id}">${esc(x.word)}</button>`).join('')}</div>
      <div class="col">${q.right.map(x => `<button type="button" data-r="${x.id}">${esc(x.t)}</button>`).join('')}</div></div>`;
    if (q.itemType === 'grammar' && q.gtype === 'error') return `<div class="hint">${esc(q.hint)}</div><div class="parts">${(q.parts || []).map((p, i) => `<button type="button" data-p="${i}">${esc(p)}</button>`).join('')}</div>`;
    const prompt = `<div class="hint">${esc(q.hint || '')}</div><div class="prompt" ${q.small ? 'style="font-size:clamp(19px,4vw,24px)"' : ''}>${esc(q.prompt || '')}</div>`;
    if (q.opts) return prompt + `<div class="opts">${q.opts.map((o, i) => `<button class="opt" type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div>`;
    return prompt + `${q.start ? `<p class="muted">Start with: <b>${esc(q.start)}…</b></p>` : ''}<form class="answer" id="af"><input class="in" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" value="${esc(q.start ? q.start + ' ' : '')}"><button class="btn primary" type="submit">Check</button></form>`;
  }

  function bind(q) {
    const R = P.run;
    if (q.ex === 'flashcard') {
      let flipped = false;
      $('#card').onclick = () => { flipped = !flipped; $('#card').innerHTML = flipped ? `${esc(q.back)}<small>${esc(q.sub)}</small>` : `${esc(q.front)}<small>Tap to flip</small>`; $('#self').hidden = false; };
      $$('[data-self]').forEach(b => b.onclick = () => submit(q, null, b.dataset.self === '1'));
      return;
    }
    if (q.ex === 'match') {
      let sel = null; const left = $$('[data-l]'), right = $$('[data-r]');
      left.forEach(b => b.onclick = () => { if (b.classList.contains('done')) return; left.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b.dataset.l; });
      right.forEach(b => b.onclick = async () => {
        if (!sel || b.classList.contains('done')) return;
        const item = q.group.find(x => x.id === sel), lb = left.find(x => x.dataset.l === sel);
        const text = q.right.find(x => x.id === b.dataset.r).t;
        sel = null; left.forEach(x => x.classList.remove('sel'));
        const res = await send({ itemType: 'vocab', item, ex: 'match' }, text);
        if (!res) return;
        if (res.correct) { lb.classList.add('done'); b.classList.add('done'); } else { b.classList.add('bad'); lb.classList.add('bad'); setTimeout(() => { b.classList.remove('bad'); lb.classList.remove('bad'); }, 700); lb.classList.add('done'); const rb = right.find(x => x.dataset.r === item.id); if (rb) rb.classList.add('done'); }
        if (left.every(x => x.classList.contains('done'))) { R.idx++; P.save(); setTimeout(P.draw, 600); }
      });
      return;
    }
    if (q.itemType === 'grammar' && q.gtype === 'error') { $$('[data-p]').forEach(b => b.onclick = () => submit(q, b.dataset.p, null, b)); return; }
    if (q.opts) { $$('[data-o]').forEach(b => b.onclick = () => submit(q, q.itemType === 'grammar' ? b.dataset.o : q.opts[+b.dataset.o], null, b)); return; }
    const f = $('#af'); const inp = $('#ans'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
    f.onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) return; submit(q, inp.value); };
  }
  const $$ = s => [...document.querySelectorAll(s)];

  async function send(q, answer, self) {
    const R = P.run;
    try {
      const res = await Core.student.savePracticeAttempt({ session: R.sessionId, itemType: q.itemType, itemId: q.item.id, exercise: q.ex, answer, selfCorrect: self, clientId: DB.uuid() });
      R.answered++; if (res.correct) R.correct++; R.xp += res.xp || 0;
      if (!res.correct && q.itemType === 'vocab') R.wrongItems.push(q.item.word);
      P.save();
      return res;
    } catch (e) { SA.fail(e); return null; }
  }

  async function submit(q, answer, self, btn) {
    const box = $('#qbox'); box.querySelectorAll('button, input').forEach(x => { x.disabled = true; });
    const res = await send(q, answer, self);
    if (!res) { box.querySelectorAll('button, input').forEach(x => { x.disabled = false; }); return; }
    if (btn && q.opts) { btn.classList.add(res.correct ? 'right' : 'wrong'); if (!res.correct) $$('[data-o]').forEach(b => { if (b.textContent === res.correct_answer || (q.itemType === 'grammar' && q.opts[+b.dataset.o] === res.correct_answer)) b.classList.add('right'); }); }
    if (btn && q.gtype === 'error') btn.classList.add(res.correct ? 'right' : 'wrong');
    const gami = SA.gami();
    $('#fbx').innerHTML = `<div class="fb ${res.correct ? 'ok' : 'bad'}" role="status"><b>${res.self_assessed ? (res.correct ? 'Great — keep it up!' : 'No problem — you will see it again soon.') : res.correct ? pickPraise() : 'Not quite.'}</b>
      ${!res.correct && res.correct_answer ? `Correct answer: <b style="display:inline">${esc(res.correct_answer)}</b><br>` : ''}${res.explanation ? esc(res.explanation) : ''}
      ${gami && res.xp ? `<div class="small" style="margin-top:6px; color:var(--amber)">+${res.xp} XP</div>` : ''}</div>
      <button class="btn primary lg block" type="button" id="next" style="margin-top:12px">${P.run.idx + 1 >= P.run.queue.length ? 'See results' : 'Next →'}</button>`;
    const nb = $('#next'); nb.focus();
    nb.onclick = () => { P.run.idx++; P.save(); P.draw(); };
  }
  const pickPraise = () => ['Correct!', 'Nice one!', 'Exactly!', 'Well done!', 'Spot on!'][Math.floor(Math.random() * 5)];

  /* ═════════ підсумок ═════════ */
  P.finish = async () => {
    const R = P.run, main = $('#main'); P.active = false; clearInterval(P.tick);
    main.innerHTML = '<div class="loading"><span class="spin"></span> Saving results…</div>';
    let s;
    try { s = await Core.student.finish(R.sessionId); } catch (e) { SA.fail(e); main.innerHTML = `<div class="ghost"><h3>Results not saved yet</h3><p>${esc(e.message)}</p><button class="btn" id="rt" type="button">Try again</button></div>`; $('#rt').onclick = P.finish; return; }
    try { localStorage.removeItem(RUN(R.sessionId)); } catch (e) { /* */ }
    const secs = s.duration_sec || Math.round((Date.now() - R.started) / 1000);
    const gami = SA.gami();
    const ach = (s.new_achievements || []).map(c => SA.ACH.find(a => a[0] === c)).filter(Boolean);
    main.innerHTML = `<div class="run"><div class="card result"><div class="confetti">${s.accuracy >= 90 ? '🏆' : s.accuracy >= 60 ? '🎉' : '💪'}</div>
      <div class="score">${s.correct}/${s.answered}</div><p class="sub">${s.accuracy == null ? '' : s.accuracy + '% accuracy'}</p>
      <div class="grid g2" style="margin-top:16px; text-align:left">${SA.stat(s.correct, 'Correct answers')}${SA.stat(s.mistakes, 'Mistakes')}${SA.stat(Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'), 'Time spent')}${gami ? SA.stat('+' + s.xp, 'XP earned') : ''}</div>
      ${s.review_words.length ? `<div class="wcard" style="margin-top:14px; text-align:left"><b>Words to review</b><p>${s.review_words.map(esc).join(', ')}</p></div>` : ''}
      ${gami && ach.length ? `<div class="wcard" style="margin-top:14px"><b>New achievement${ach.length > 1 ? 's' : ''}!</b><p style="font-size:18px">${ach.map(a => a[1] + ' ' + a[2]).join(' · ')}</p></div>` : ''}
      <div class="grid g2" style="margin-top:18px"><button class="btn primary" type="button" id="again">Try Again</button><button class="btn" type="button" id="rm" ${s.mistakes ? '' : 'disabled'}>Review Mistakes</button>
        <a class="btn" href="#/lessons">Continue Learning</a><a class="btn ghost" href="#/home">Back to Dashboard</a></div></div></div>`;
    const cfg = R.cfg; P.run = null;
    $('#again').onclick = () => P.start(Object.assign({}, cfg));
    $('#rm').onclick = () => P.start({ kind: 'mistakes', exercise: 'mistakes', scope: { mistakes: true }, planned: Math.max(1, s.mistakes), title: 'Review Mistakes' });
    SA.refresh().catch(() => {});
  };
})();
