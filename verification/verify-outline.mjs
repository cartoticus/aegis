/**
 * v1.11.0 — the move to ISC2's CC outline of 1 Sep 2026.
 *
 * The risk is saved progress: until v1.10.0 a topic's key was its POSITION, so
 * moving a topic would have handed its tick to another one. These checks compare
 * against the real v1.10.0 app, rendered from git history.
 *
 *   node verification/verify-outline.mjs                   # test
 *   node verification/verify-outline.mjs --write-baseline  # re-pin the Domains page,
 *                                                          # only when it changes on purpose
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = process.env.APP_ROOT || import.meta.dirname + '/../';
const REPO = join(import.meta.dirname, '..');
const PORT = Number(process.env.PORT_BASE || 8871);
const BASELINE = join(import.meta.dirname, 'baseline', 'domains-arc-off.html');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const V110_COMMIT = '77c6384';   // v1.10.0, the last release on the Oct 2025 outline
const V110 = execFileSync('git', ['-C', REPO, 'show', `${V110_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const server = createServer((req, res) => {
  const n = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  let b; try { b = n === 'v110.html' ? V110 : readFileSync(ROOT + n); } catch { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': TYPES[n.slice(n.lastIndexOf('.'))] || 'application/octet-stream' });
  res.end(b);
}).listen(PORT);
const BASE = `http://127.0.0.1:${PORT}/`;
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, d) => { if (c) pass++; else { fail++; fails.push(n + (d !== undefined && d !== '' ? ` — ${typeof d === 'string' ? d : JSON.stringify(d)}` : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const browser = await chromium.launch();
const errors = [];
async function open({ file = 'index.html', seed = {}, width = 390 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: 'block' });
  await ctx.addInitScript(s => { if (!sessionStorage.getItem('__s')) { localStorage.setItem('aegis.state.v1', s); sessionStorage.setItem('__s', '1'); } }, JSON.stringify({ lastSeenVersion: '1.10.0', ...seed }));
  ctx.setDefaultTimeout(5000);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${file}: ${e.message}`));
  await page.goto(BASE + file);
  await page.evaluate(() => { if (document.getElementById('wnOverlay').classList.contains('show')) closeWhatsNew(); });
  return { ctx, page };
}

/* The layout Wayne approved (OUTLINE-REALIGNMENT-BRIEF.md §3), typed out here so
   the test does not read its expectation from the app. */
const LAYOUT = {
  d1: ['Domain 1 · Security Principles', 'd1_0 d1_1 d1_2 d1_3 d1_4 d1_5', 0],
  d2: ['Domain 2 · Security Governance', 'd2_0 d2_1 d2_2 d2_5 d5_1', 2],
  d3: ['Domain 3 · Identity & Access Management', 'd3_0 d3_1 d3_2 d3_3 d3_4 d3_5', 1],
  d4: ['Domain 4 · Networking & Cloud Security', 'd4_0 d4_1 d4_2 d4_3 d4_5 d4_6 d4_11', 5],
  d5: ['Domain 5 · Security Operations & Incident Response', 'd5_0 d5_2 d2_3 d2_4 d5_3 d5_4', 3],
  beyond: ['Beyond the CC', 'd4_4 d4_7 d4_8 d4_9 d4_10 d4_12 d4_13 d4_14 d5_5', 0],
};
const KEYS = Object.values(LAYOUT).flatMap(l => l[1].split(' '));
const CC = Object.entries(LAYOUT).filter(([k]) => k !== 'beyond').flatMap(([, l]) => l[1].split(' '));
const labelOf = k => Object.values(LAYOUT).find(l => l[1].split(' ').includes(k))[0];
const rows = page => page.evaluate(() => { selectDomain(0); return [...document.querySelectorAll('#domPanels .obj')].map(o => ({ key: o.dataset.obj, text: o.querySelector('span').textContent, on: o.querySelector('input').checked, panel: +o.closest('.dom-panel').dataset.idx })); });
const ticks = list => Object.fromEntries(list.map(k => [k, true]));

/* ══ K. Every tick stays on its own topic ═══════════════════════════════════ */
const ALL39 = [6, 6, 6, 15, 6].flatMap((n, d) => Array.from({ length: n }, (_, i) => `d${d + 1}_${i}`));
for (const [name, list] of [['every topic ticked', ALL39], ['d2_3, d5_1 and d4_7 ticked', ['d2_3', 'd5_1', 'd4_7']], ['nothing ticked', []]]) {
  const seed = { objectives: ticks(list) };
  const a = await open({ file: 'v110.html', seed }), b = await open({ seed });
  const [old, now] = [await rows(a.page), await rows(b.page)];
  await a.ctx.close(); await b.ctx.close();
  ok(`K ${name}: v1.10.0 shows 39 topics, ${list.length} ticked (precondition)`, old.length === 39 && old.filter(r => r.on).length === list.length, [old.length, old.filter(r => r.on).length]);
  const on = r => r.filter(x => x.on).map(x => x.text).sort();
  ok(`K ${name}: the same topics are ticked, by name`, same(on(old), on(now)), on(now).filter(t => !on(old).includes(t)));
  ok(`K ${name}: each key still means the same topic`, now.length === 39 && old.every(o => now.find(n => n.key === o.key)?.text === o.text));
}

/* ══ S. The rest of a v1.10.0 save is not touched ═══════════════════════════ */
{
  const fsm = (state, x = {}) => ({ state, gate_attempts: 1, cumulative_attempts: 2, consecutive_failures: 0, pacing_flag: false, repetitions: 1, lapses: 0, has_lapsed: false, previously_mastered: false, consolidation_until: null, interval_days: 3, ...x });
  const until = Date.now() + 9 * 3600e3, IR = 'isc2.cc.d2.incident-response', SA = 'isc2.cc.d5.security-awareness', CIA = 'isc2.cc.d1.cia-triad', RTO = 'isc2.cc.d2.rto-rpo';
  const seed = { objectives: ticks(['d2_3', 'd4_7']), domQuiz: { d1: 100, d2: 100, d5: 90 }, drills: { ir: true }, notes: 'mine', arc: { enabled: true,
    fsm: { [CIA]: fsm('MASTERED'), [IR]: fsm('PHASE_4_SPACED_QUEUE'), [SA]: fsm('CONSOLIDATION_PENDING', { consolidation_until: until }), [RTO]: fsm('PHASE_2_GATE', { gate_attempts: 2 }) },
    cards: { [IR]: { due: new Date(Date.now() + 5 * 864e5).toISOString(), last_review: new Date().toISOString(), stability: 5, difficulty: 5, reps: 2, lapses: 0, state: 'review' } },
    log: [{ module_id: RTO, site: 'gate', ts: '2026-12-23T10:00:00Z', raw_accuracy: .6, passed: false }] } };
  const { ctx, page } = await open({ seed });
  await page.waitForFunction(() => ARC.status === 'ready');
  const r = await page.evaluate(() => { switchView('domains'); for (let i = 0; i < AREAS.length; i++) selectDomain(i); render(); save(); return JSON.parse(localStorage.getItem('aegis.state.v1')); });
  ok('S: ARC states, waits and gate attempts are identical', same(r.arc.fsm, seed.arc.fsm), r.arc.fsm);
  ok('S: review dates are identical', same(r.arc.cards, seed.arc.cards), r.arc.cards);
  ok('S: the attempt log is identical', same(r.arc.log, seed.arc.log));
  ok('S: ticks, old quiz scores, drills and notes are identical', same([r.objectives, r.domQuiz, r.drills, r.notes], [seed.objectives, seed.domQuiz, seed.drills, seed.notes]), r.domQuiz);
  // every module opens from a button in its new domain, under its new label
  const mods = await page.evaluate(() => Object.entries(ARC_OBJECTIVE_MAP).map(([k, id]) => { const b = document.querySelector(`#domPanels [data-arc="${id}"]`);
    openArcStatus(id); const s = document.querySelector('#arcContent .l-eyebrow').textContent; openArcModule(id); const m = document.querySelector('#arcContent .l-eyebrow').textContent; closeArc();
    return { k, id, panel: +(b?.closest('.dom-panel').dataset.idx ?? 0), row: b?.closest('.obj').dataset.obj, s, m, stored: arcModule(id).domain }; }));
  ok('S: 18 modules checked (precondition)', mods.length === 18, mods.length);
  for (const x of mods) {
    ok(`T ${x.k}: ARC button sits on its own topic, in the right domain`, x.row === x.k && Object.values(LAYOUT)[x.panel][1].split(' ').includes(x.k), x);
    ok(`T ${x.k}: status page and module carry the new domain label`, x.s === labelOf(x.k) && x.m === labelOf(x.k), [x.s, x.m]);
    ok(`T ${x.k}: the text stored in the module agrees`, labelOf(x.k).endsWith(' · ' + x.stored), x.stored);
  }
  ok('M: the Today card\'s order follows the domains', same(mods.map(x => x.k), CC.filter(k => mods.some(x => x.k === k))), mods.map(x => x.k));
  ok('M: the Domain 1 meters still read the six d1 modules only', await page.evaluate(() => { const i = arcDomain1ModuleIds(); return i.length === 6 && i.every(x => x.startsWith('isc2.cc.d1.')); }));
  await ctx.close();
}

/* ══ L. The approved layout ═════════════════════════════════════════════════ */
{
  const { ctx, page } = await open();
  const r = await rows(page);
  ok('L: 39 topics, each exactly once', r.length === 39 && new Set(r.map(x => x.key)).size === 39 && new Set(r.map(x => x.text)).size === 39, r.length);
  for (const [i, [id, [label, keys]]] of Object.entries(LAYOUT).entries())
    ok(`L ${id}: holds its topics in order`, same(r.filter(x => x.panel === i).map(x => x.key), keys.split(' ')), r.filter(x => x.panel === i).map(x => x.key).join(' '));
  const soon = await page.evaluate(() => AREAS.map((a, i) => { const p = document.querySelectorAll('.dom-panel')[i], s = p.querySelector('.soon');
    return { id: a.id, label: areaLabel(a), n: s ? s.querySelectorAll('li').length : 0, controls: s ? s.querySelectorAll('input,button,a,.obj').length : 0, says: !!s && /not in AEGIS yet/.test(s.textContent) }; }));
  for (const s of soon) ok(`L ${s.id}: ${LAYOUT[s.id][2]} missing topics listed, with nothing to tick or press`, s.n === LAYOUT[s.id][2] && s.controls === 0 && (s.n === 0 || s.says) && s.label === LAYOUT[s.id][0], s);
  ok('L: 11 missing topics in all', soon.reduce((t, s) => t + s.n, 0) === 11);
  // the difficulty filter still works on moved topics
  const f = await page.evaluate(() => { document.querySelector('.lvl-chip[data-lvl="a"]').click(); const v = [...document.querySelectorAll('#domPanels li[data-lvl]')].filter(l => !l.classList.contains('hidden')).map(l => l.dataset.lvl); document.querySelector('.lvl-chip[data-lvl="all"]').click(); return v; });
  ok('L: "Advanced only" shows the six advanced topics', f.length === 6 && f.every(x => x === 'a'), f);
  await ctx.close();
}

/* ══ P. Readiness ═══════════════════════════════════════════════════════════ */
{
  const pct = async seed => { const { ctx, page } = await open({ seed }); const r = await page.evaluate(() => ({ all: overallPct(), d: DOMAINS.map(domainPct), ring: document.getElementById('ringPct').textContent, rows: document.querySelectorAll('#dashDomains .d-row').length, quizCard: document.getElementById('progCards').textContent })); await ctx.close(); return r; };
  const zero = await pct({}), beyond = await pct({ objectives: ticks(LAYOUT.beyond[1].split(' ')), domQuiz: { beyond: 100 } }), topics = await pct({ objectives: ticks(CC) });
  ok('P: nothing ticked reads 0% (precondition)', zero.all === 0 && zero.ring === '0%', zero);
  ok('P: all nine Beyond the CC topics and their quiz add nothing', same([beyond.all, beyond.d], [0, [0, 0, 0, 0, 0]]), beyond);
  ok('P: … nor do they count as a passed quiz', /0\/5/.test(beyond.quizCard), beyond.quizCard);
  ok('P: all 30 CC topics fill the topic share, so missing topics count in nothing', same(topics.d, [70, 70, 70, 70, 70]), topics.d);
  ok('P: the Command screen lists five domains', zero.rows === 5, zero.rows);
  const full = await pct({ objectives: ticks(CC), drills: { ethicsjudge: true, phish: true, acl: true, subnet: true, ir: true }, domQuiz: { d1: 80, governance: 80, iam: 80, netcloud: 80, secops: 80 } });
  ok('P: topics, drills and quizzes together reach 100% in each domain', same(full.d, [100, 100, 100, 100, 100]), full.d);
  const old = await pct({ domQuiz: { d1: 100, d2: 100, d3: 100, d4: 100, d5: 100 } });
  ok('Q: of five old quiz passes only Domain 1 counts', same(old.d, [15, 0, 0, 0, 0]) && /1\/5/.test(old.quizCard), old);
}

/* ══ Q. Quizzes ═════════════════════════════════════════════════════════════ */
{
  const { ctx, page } = await open({ seed: { domQuiz: { d2: 100 } } });
  const n = await page.evaluate(() => { const c = {}; QUIZ.forEach(q => (c[q.d] = (c[q.d] || 0) + 1)); return c; });
  ok('Q: all 38 questions have a home, and every domain can fill a six-question quiz', same(Object.keys(n).sort(), ['beyond', 'd1', 'd2', 'd3', 'd4', 'd5']) && Object.entries(n).every(([k, v]) => k === 'beyond' || v >= 6) && Object.values(n).reduce((a, b) => a + b) === 38, n);
  const taken = await page.evaluate(() => { const out = {}; for (const a of AREAS) { document.querySelector(`[data-drill="quiz"][data-dom="${a.id}"]`).click();
    const seen = [], labels = new Set(); while (quiz.i < quiz.order.length) { const q = QUIZ[quiz.order[quiz.i]]; seen.push(q.d); labels.add(document.querySelector('#quizWrap .q-domain').textContent); quiz.score++; quiz.i++; renderQ(); }
    out[a.id] = { seen: [...new Set(seen)], n: seen.length, labels: [...labels], end: document.getElementById('quizWrap').textContent }; } return { out, saved: state.domQuiz }; });
  for (const [id, t] of Object.entries(taken.out)) {
    ok(`Q ${id}: asks only its own questions, under its own label`, same(t.seen, [id]) && same(t.labels, [LAYOUT[id][0]]) && t.n === (id === 'beyond' ? 4 : 6), t);
    ok(`Q ${id}: the result ${id === 'beyond' ? 'claims no domain' : 'counts toward its domain'}`, id === 'beyond' ? !/Counts toward/.test(t.end) : t.end.includes(`Counts toward Domain ${id[1]} completion`), t.end);
  }
  ok('Q: new scores are saved under new names, beside the old one', same(taken.saved, { d2: 100, d1: 100, governance: 100, iam: 100, netcloud: 100, secops: 100, beyond: 100 }), taken.saved);
  const mixed = await page.evaluate(() => { const s = new Set(); for (let i = 0; i < 60; i++) { initQuiz(); quiz.order.forEach(q => s.add(QUIZ[q].d)); } return [...s].sort(); });
  ok('Q: the mixed exam covers the five domains and nothing beyond them', same(mixed, ['d1', 'd2', 'd3', 'd4', 'd5']), mixed);
  await ctx.close();
}

/* ══ T. No old label, and no key, on any screen ═════════════════════════════ */
{
  const STALE = [/BC, DR & Incident Response/, /BC\/DR/, /Access Controls Concepts/, /Domain 3 · Access Controls/, /Network Security\b/, /Domain 4 · Network(?!ing)/, /Security Operations(?! & Incident)(?=$|\n)/m, /Oct(ober)?\.? (1, )?2025/, /\bd[1-5]_\d+\b/];
  const bad = s => STALE.filter(r => r.test(s)).map(String);
  const read = async file => { const { ctx, page } = await open({ file }); const t = await page.evaluate(() => { const o = {}, text = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), a = []; while (w.nextNode()) a.push(w.currentNode.nodeValue.trim()); return a.filter(Boolean).join('\n'); };
      for (const v of ['dash', 'domains', 'range', 'progress', 'labs']) o[v] = text(document.getElementById('view-' + v));
      o.cc = text(document.querySelector('[data-currency="cc"]').closest('.cert, .cert-card, .card') || document.querySelector('[data-currency="cc"]').parentElement.parentElement);
      for (const k of Object.keys(LESSONS)) { openLesson(k); o['lesson ' + k] = document.querySelector('#lessonContent .l-eyebrow').textContent; o['linked ' + k] = String(document.querySelectorAll('#lessonContent .l-eyebrow .gloss').length); closeLesson(); }
      return o; }); await ctx.close(); return t; };
  const now = await read('index.html'), old = await read('v110.html');
  ok('T: the check finds old labels in v1.10.0 (checker discriminates)', ['dash', 'domains', 'range', 'cc'].every(v => bad(old[v]).length > 0), ['dash', 'domains', 'range', 'cc'].map(v => bad(old[v]).length));
  for (const v of ['dash', 'domains', 'range', 'progress', 'labs', 'cc']) ok(`T ${v}: no old domain name, outline date or topic key`, now[v].length > 20 && bad(now[v]).length === 0, bad(now[v]).join(' '));
  for (const k of Object.keys(now).filter(k => k.startsWith('lesson '))) { const key = k.slice(7);
    ok(`T ${k}: carries the new domain label, with no glossary link inside it`, now[k] === labelOf(key) + ' · Lesson' && now['linked ' + key] === '0', now[k]); }
  const { ctx, page } = await open();
  const g = await page.evaluate(() => Object.keys(GLOSSARY).map(s => { openTerm(s); const t = document.getElementById('termContent').textContent; closeTerm(); return [s, GLOSSARY[s].d, t]; }));
  const wrong = g.filter(([, d, t]) => d === null ? /exam/.test(t.split('Example')[0].split('Where it fits')[1] || '') : d === 'beyond' ? !t.includes('Not on the ISC2 CC exam outline') : !t.includes(`${LAYOUT[d][0]}, on the ISC2 CC exam`));
  ok('T glossary: every term names its new domain, or says it is beyond the CC', g.length > 90 && wrong.length === 0, wrong.map(w => w[0]).join());
  const want = { incidentresponse: 'd5', phishing: 'd2', nat: 'beyond', rto: 'd2', zerotrust: 'd4', encryption: 'd5' };
  ok('T glossary: moved terms are where their topics are', Object.entries(want).every(([s, d]) => g.find(x => x[0] === s)[1] === d));
  const cur = await page.evaluate(async () => { await checkOutlines(true); const b = document.querySelector('.cur-badge[data-currency="cc"]'); return { text: b.textContent, cls: b.className, note: !!b.parentElement.parentElement.querySelector('.cur-note') }; });
  ok('T outline check: the CC reads as current, with no "newer outline" warning', /^Current/.test(cur.text) && /2026-09-01/.test(cur.text) && !cur.note, cur);
  await ctx.close();
  const o = await open({ file: 'v110.html' });
  ok('T outline check: … and a phone still on v1.10.0 is told to update', await o.page.evaluate(async () => { await checkOutlines(true); const b = document.querySelector('.cur-badge[data-currency="cc"]'); return /^Update/.test(b.textContent) && /v1\.11\.0/.test(b.parentElement.parentElement.querySelector('.cur-note').textContent); }));
  await o.ctx.close();
}

/* ══ B. ARC off: the Domains page, pinned ═══════════════════════════════════
   Replaces the comparisons with v1.7.1 and v1.8.3, which ended when this release
   changed the page on purpose. */
{
  const { ctx, page } = await open();
  const html = await page.evaluate(() => { selectDomain(1); return document.getElementById('view-domains').outerHTML; }) + '\n';
  await ctx.close();
  if (process.argv.includes('--write-baseline')) { writeFileSync(BASELINE, html); console.log('baseline written'); }
  const want = readFileSync(BASELINE, 'utf8');
  let i = 0; while (i < want.length && want[i] === html[i]) i++;
  ok('B: ARC off, the Domains page is exactly the pinned v1.11.0 page', html === want, `differs at ${i}: ${html.slice(i, i + 80)}`);
}

/* ══ W. Phone widths ════════════════════════════════════════════════════════ */
for (const width of [300, 320, 360, 390, 1280]) {
  const { ctx, page } = await open({ width });
  for (let i = 0; i < 6; i++) {
    const w = await page.evaluate(i => { selectDomain(i); const vw = document.documentElement.clientWidth;
      const out = [...document.querySelectorAll('.dom-tab, .dom-panel.active *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > vw + 0.5 || r.left < -0.5); });
      return { scroll: document.documentElement.scrollWidth, vw, out: out.length, h: document.querySelector('.dom-panel.active h3').getBoundingClientRect().height }; }, i);
    ok(`W @${width} domain ${i + 1}: nothing runs off the screen`, w.scroll <= w.vw && w.out === 0 && w.h > 10, w);
  }
  const d = await page.evaluate(() => { switchView('dash'); render(); const vw = document.documentElement.clientWidth; return { scroll: document.documentElement.scrollWidth, vw, bad: [...document.querySelectorAll('#dashDomains .d-row')].filter(r => { const b = r.querySelector('b').getBoundingClientRect(), p = r.querySelector('.d-pct').getBoundingClientRect(); return b.right > p.left + 0.5 || p.right > vw; }).length }; });
  ok(`W @${width} Command: long domain names clear the percentage`, d.scroll <= d.vw && d.bad === 0, d);
  const l = await page.evaluate(() => { openLesson('d5_0'); const r = document.createRange(); r.selectNodeContents(document.querySelector('#lessonContent .l-eyebrow')); const x = document.getElementById('lessonClose').getBoundingClientRect();
    return [...r.getClientRects()].filter(a => a.right > x.left && a.left < x.right && a.bottom > x.top && a.top < x.bottom).length; });
  ok(`W @${width} lesson: the longer label stays clear of the close button`, l === 0, l);
  await ctx.close();
}

await browser.close(); server.close();
ok('no page errors', errors.length === 0, errors.join(' | '));
console.log('\nExam outline of 1 Sep 2026');
console.log('─'.repeat(58));
console.log(`  ${pass} checks passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('  PASS\n');
