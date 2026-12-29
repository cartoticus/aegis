/**
 * v1.11.0 — the move to ISC2's CC outline of 1 Sep 2026.
 *
 * The risk is saved progress: until v1.10.0 a topic's key was its POSITION, so
 * moving a topic would have handed its tick to another one. These checks compare
 * against the real v1.10.0 app, rendered from git history.
 *
 * v1.12.0 — eight missing topics arrive. The same checks run against v1.11.0 too,
 * and section R covers the readings that open while ARC is off.
 *
 * v1.13.0 — six topics that had a plain lesson get ARC. Section X checks that the
 * lesson still opens, that it answers the guess, and that readiness does not move.
 *
 * v1.13.1 — section M: every Cert Map edition, and the Check for updates button.
 *
 * v1.14.0 — the last nine topics, three of them new. Section Y checks that only
 * Domain 4 moves, by exactly its share, and that nothing is listed as missing.
 *
 * v1.15.0 — a second section that does not count: AI Security. Section Z checks that
 * no readiness number moves, whatever is done there.
 *
 * v1.16.0 — the Security+ SY0-801 map. Section V checks it against its own typed-out
 * copy of the reviewed levels, and that it moves no number and saves nothing.
 *
 * v1.17.0 — a third section that does not count: Security+ Topics (section U).
 * v1.18.0 — four more topics there, and a reading for d4_9 in Beyond the CC.
 * v1.19.0 — three more topics there, under headings, and a reading for d4_7.
 * v1.20.0 — four more, on fixing, signing in and automating.
 *
 *   node verification/verify-outline.mjs                   # test
 *   node verification/verify-outline.mjs --write-baseline  # re-pin the Domains page,
 *                                                          # only when it changes on purpose
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = process.env.APP_ROOT || import.meta.dirname + '/../';
const REPO = join(import.meta.dirname, '..');
const PORT = Number(process.env.PORT_BASE || 8893);
const BASELINE = join(import.meta.dirname, 'baseline', 'domains-arc-off.html');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const V110_COMMIT = '77c6384';   // v1.10.0, the last release on the Oct 2025 outline
const V110 = execFileSync('git', ['-C', REPO, 'show', `${V110_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V111_COMMIT = '93af406';   // v1.11.0, the last release before the eight topics
const V111 = execFileSync('git', ['-C', REPO, 'show', `${V111_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V112_COMMIT = '1b22980';   // v1.12.0: the last release that showed Security+ SY0-701, and before the six modules
const V112 = execFileSync('git', ['-C', REPO, 'show', `${V112_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V113_COMMIT = 'e72a833';   // v1.13.0: the last release with the old CySA+, CCSP and CISM editions
const V113 = execFileSync('git', ['-C', REPO, 'show', `${V113_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V114_COMMIT = '2939975';   // v1.14.0: the last release before the AI Security section
const V114 = execFileSync('git', ['-C', REPO, 'show', `${V114_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V115_COMMIT = '7c33113';   // v1.15.0: the last release before the Security+ map
const V115 = execFileSync('git', ['-C', REPO, 'show', `${V115_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V116_COMMIT = 'bd9e1a2';   // v1.16.0: the last release before the Security+ Topics
const V116 = execFileSync('git', ['-C', REPO, 'show', `${V116_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V117_COMMIT = 'd497599';   // v1.17.0: the last release before the second half of the Security+ Topics
const V117 = execFileSync('git', ['-C', REPO, 'show', `${V117_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const V118_COMMIT = 'de61f04';   // v1.18.0: the last release before the headings and the topics on watching and investigating
const V118 = execFileSync('git', ['-C', REPO, 'show', `${V118_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });
const V119_COMMIT = '0fd565e';   // v1.19.0: the last release before the topics on fixing, signing in and automating
const V119 = execFileSync('git', ['-C', REPO, 'show', `${V119_COMMIT}:index.html`], { encoding: 'utf8', maxBuffer: 1 << 24 });

const server = createServer((req, res) => {
  const n = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  let b; try { b = n === 'v110.html' ? V110 : n === 'v111.html' ? V111 : n === 'v112.html' ? V112 : n === 'v113.html' ? V113 : n === 'v114.html' ? V114 : n === 'v115.html' ? V115 : n === 'v116.html' ? V116 : n === 'v117.html' ? V117 : n === 'v118.html' ? V118 : n === 'v119.html' ? V119 : readFileSync(ROOT + n); } catch { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': TYPES[n.slice(n.lastIndexOf('.'))] || 'application/octet-stream' });
  res.end(b);
}).listen(PORT);
const BASE = `http://127.0.0.1:${PORT}/`;
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, d) => { if (c) pass++; else { fail++; fails.push(n + (d !== undefined && d !== '' ? ` — ${typeof d === 'string' ? d : JSON.stringify(d)}` : '')); if (process.env.FAULT_FAST) console.log('  ✗ ' + fails.at(-1)); } };
/* One section that cannot go on must not hide what the others found. */
const part = async f => { try { await f(); } catch (e) { ok('a section ran to its end', false, String(e.message).split('\n')[0]); } };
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
  d2: ['Domain 2 · Security Governance', 'cc_grc cc_metrics d2_0 d2_1 d2_2 d2_5 d5_1', 0],
  d3: ['Domain 3 · Identity & Access Management', 'd3_0 d3_1 cc_identity_lifecycle d3_2 d3_3 d3_4 d3_5', 0],
  d4: ['Domain 4 · Networking & Cloud Security', 'd4_0 d4_1 d4_2 d4_3 d4_5 d4_6 d4_11 cc_wireless cc_cloud_models cc_shared_responsibility cc_embedded cc_defense_in_depth', 0],
  d5: ['Domain 5 · Security Operations & Incident Response', 'cc_threat_intel d5_0 d5_2 d2_3 d2_4 cc_security_testing d5_3 cc_asset_lifecycle d5_4', 0],
  beyond: ['Beyond the CC', 'd4_4 d4_7 d4_8 d4_9 d4_10 d4_12 d4_13 d4_14 d5_5', 0],
  ai: ['AI Security', 'ai_attacks ai_data_output ai_agents ai_offense_defense ai_risk', 0],
  secplus: ['Security+ Topics', 'sp_malware sp_network_attacks sp_web_attacks sp_account_attacks sp_ways_in sp_weaknesses sp_devices sp_email_data sp_monitoring sp_records sp_evidence sp_scoring sp_single_signon sp_passkeys sp_automation', 0],
};
const UNCOUNTED = ['beyond', 'ai', 'secplus'];
const KEYS = Object.values(LAYOUT).flatMap(l => l[1].split(' '));
const CC = Object.entries(LAYOUT).filter(([k]) => !UNCOUNTED.includes(k)).flatMap(([, l]) => l[1].split(' '));
const labelOf = k => Object.values(LAYOUT).find(l => l[1].split(' ').includes(k))[0];
const rows = page => page.evaluate(() => { selectDomain(0); return [...document.querySelectorAll('#domPanels .obj')].map(o => ({ key: o.dataset.obj, text: o.querySelector('span').textContent, on: o.querySelector('input').checked, panel: +o.closest('.dom-panel').dataset.idx })); });
const ticks = list => Object.fromEntries(list.map(k => [k, true]));

/* ══ K. Every tick stays on its own topic ═══════════════════════════════════ */
const ALL39 = [6, 6, 6, 15, 6].flatMap((n, d) => Array.from({ length: n }, (_, i) => `d${d + 1}_${i}`));
for (const [from, file] of [['v1.10.0', 'v110.html'], ['v1.11.0', 'v111.html']]) for (const [name, list] of [['every topic ticked', ALL39], ['d2_3, d5_1 and d4_7 ticked', ['d2_3', 'd5_1', 'd4_7']], ['nothing ticked', []]]) await part(async () => {
  const seed = { objectives: ticks(list) };
  const a = await open({ file, seed }), b = await open({ seed });
  const [old, now] = [await rows(a.page), await rows(b.page)];
  await a.ctx.close(); await b.ctx.close();
  ok(`K ${name}: ${from} shows 39 topics, ${list.length} ticked (precondition)`, old.length === 39 && old.filter(r => r.on).length === list.length, [old.length, old.filter(r => r.on).length]);
  const on = r => r.filter(x => x.on).map(x => x.text).sort();
  ok(`K ${from}, ${name}: the same topics are ticked, by name`, same(on(old), on(now)), on(now).filter(t => !on(old).includes(t)));
  ok(`K ${from}, ${name}: each key still means the same topic, beside thirty-one new ones`, now.length === 70 && old.every(o => now.find(n => n.key === o.key)?.text === o.text));
});

/* ══ S. The rest of a v1.10.0 save is not touched ═══════════════════════════ */
await part(async () => {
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
  ok('S: 63 modules checked (precondition)', mods.length === 63, mods.length);
  for (const x of mods) {
    ok(`T ${x.k}: ARC button sits on its own topic, in the right domain`, x.row === x.k && Object.values(LAYOUT)[x.panel][1].split(' ').includes(x.k), x);
    ok(`T ${x.k}: status page and module carry the new domain label`, x.s === labelOf(x.k) && x.m === labelOf(x.k), [x.s, x.m]);
    ok(`T ${x.k}: the text stored in the module agrees`, (' · ' + labelOf(x.k)).endsWith(' · ' + x.stored), x.stored);
  }
  ok('M: the Today card\'s order follows the domains, and the two readings in Beyond the CC come last of all', same(mods.map(x => x.k), [...KEYS.filter(k => !['d4_7', 'd4_9'].includes(k) && mods.some(x => x.k === k)), 'd4_7', 'd4_9']), mods.map(x => x.k));
  ok('M: the Domain 1 meters still read the six d1 modules only', await page.evaluate(() => { const i = arcDomain1ModuleIds(); return i.length === 6 && i.every(x => x.startsWith('isc2.cc.d1.')); }));
  await ctx.close();
});

/* ══ L. The approved layout ═════════════════════════════════════════════════ */
await part(async () => {
  const { ctx, page } = await open();
  const r = await rows(page);
  ok('L: 70 topics, each exactly once', r.length === 70 && new Set(r.map(x => x.key)).size === 70 && new Set(r.map(x => x.text)).size === 70, r.length);
  for (const [i, [id, [label, keys]]] of Object.entries(LAYOUT).entries())
    ok(`L ${id}: holds its topics in order`, same(r.filter(x => x.panel === i).map(x => x.key), keys.split(' ')), r.filter(x => x.panel === i).map(x => x.key).join(' '));
  const soon = await page.evaluate(() => AREAS.map((a, i) => { const p = document.querySelectorAll('.dom-panel')[i], s = p.querySelector('.soon');
    return { id: a.id, label: areaLabel(a), n: s ? s.querySelectorAll('li').length : 0, controls: s ? s.querySelectorAll('input,button,a,.obj').length : 0, says: !!s && /not in AEGIS yet/.test(s.textContent) }; }));
  for (const s of soon) ok(`L ${s.id}: ${LAYOUT[s.id][2]} missing topics listed, with nothing to tick or press`, s.n === LAYOUT[s.id][2] && s.controls === 0 && (s.n === 0 || s.says) && s.label === LAYOUT[s.id][0], s);
  ok('L: nothing is listed as missing, and no empty box is left behind', soon.reduce((t, s) => t + s.n, 0) === 0 && await page.evaluate(() => !document.querySelector('.soon') && !/not in AEGIS yet/.test(document.getElementById('view-domains').textContent)));
  ok('L: every topic on the CC outline has ARC', await page.evaluate(() => DOMAINS.flatMap(d => d.learn).every(t => ARC_OBJECTIVE_MAP[t[0]])));
  const dup = await page.evaluate(() => { const words = t => t.toLowerCase().split(/\W+/).filter(w => w.length > 4), have = AREAS.flatMap(a => a.learn.map(l => l[1])); return DOMAINS.flatMap(d => d.missing || []).filter(m => have.some(h => { const a = words(m), b = words(h); return a.filter(w => b.includes(w)).length === a.length; })); });
  ok('L: nothing AEGIS teaches is still listed as missing', dup.length === 0, dup);
  // the difficulty filter still works on moved topics
  const f = await page.evaluate(() => { document.querySelector('.lvl-chip[data-lvl="a"]').click(); const v = [...document.querySelectorAll('#domPanels li[data-lvl]')].filter(l => !l.classList.contains('hidden')).map(l => l.dataset.lvl); document.querySelector('.lvl-chip[data-lvl="all"]').click(); return v; });
  ok('L: "Advanced only" shows the six advanced topics', f.length === 6 && f.every(x => x === 'a'), f);
  await ctx.close();
});

/* ══ P. Readiness ═══════════════════════════════════════════════════════════ */
await part(async () => {
  const pct = async seed => { const { ctx, page } = await open({ seed }); const r = await page.evaluate(() => ({ all: overallPct(), d: DOMAINS.map(domainPct), ring: document.getElementById('ringPct').textContent, rows: document.querySelectorAll('#dashDomains .d-row').length, quizCard: document.getElementById('progCards').textContent })); await ctx.close(); return r; };
  const zero = await pct({}), beyond = await pct({ objectives: ticks(LAYOUT.beyond[1].split(' ')), domQuiz: { beyond: 100 } }), topics = await pct({ objectives: ticks(CC) });
  ok('P: nothing ticked reads 0% (precondition)', zero.all === 0 && zero.ring === '0%', zero);
  ok('P: all nine Beyond the CC topics and their quiz add nothing', same([beyond.all, beyond.d], [0, [0, 0, 0, 0, 0]]), beyond);
  ok('P: … nor do they count as a passed quiz', /0\/5/.test(beyond.quizCard), beyond.quizCard);
  ok('P: all 41 CC topics fill the topic share, so missing topics count in nothing', same(topics.d, [70, 70, 70, 70, 70]), topics.d);
  // since v1.14.0 no topic is missing, so the rule needs an example of its own
  const { ctx: c2, page: p2 } = await open({ seed: { objectives: ticks(CC) } });
  const ex = await p2.evaluate(() => { const before = DOMAINS.map(domainPct); DOMAINS[3].missing = ['An example', 'Another example'];
    document.getElementById('domSelect').innerHTML = document.getElementById('domPanels').innerHTML = ''; buildDomains(); const b = document.querySelector('.soon');
    const r = { before, after: DOMAINS.map(domainPct), n: b ? b.querySelectorAll('li').length : 0, says: !!b && /not in AEGIS yet/.test(b.textContent), controls: b ? b.querySelectorAll('input,button,a,.obj').length : -1 }; delete DOMAINS[3].missing; return r; });
  await c2.close();
  ok('P: a topic that is only listed as missing never lowers a percentage', ex.n === 2 && ex.before[3] === 70 && same(ex.before, ex.after), ex);
  ok('P: … and it is shown with nothing to tick or press', ex.n === 2 && ex.says && ex.controls === 0, ex);
  ok('P: the Command screen lists five domains', zero.rows === 5, zero.rows);
  const full = await pct({ objectives: ticks(CC), drills: { ethicsjudge: true, phish: true, acl: true, subnet: true, ir: true }, domQuiz: { d1: 80, governance: 80, iam: 80, netcloud: 80, secops: 80 } });
  ok('P: topics, drills and quizzes together reach 100% in each domain', same(full.d, [100, 100, 100, 100, 100]), full.d);
  const old = await pct({ domQuiz: { d1: 100, d2: 100, d3: 100, d4: 100, d5: 100 } });
  ok('Q: of five old quiz passes only Domain 1 counts', same(old.d, [15, 0, 0, 0, 0]) && /1\/5/.test(old.quizCard), old);
});

/* ══ Q. Quizzes ═════════════════════════════════════════════════════════════ */
await part(async () => {
  const { ctx, page } = await open({ seed: { domQuiz: { d2: 100 } } });
  const n = await page.evaluate(() => { const c = {}; QUIZ.forEach(q => (c[q.d] = (c[q.d] || 0) + 1)); return c; });
  ok('Q: all 98 questions have a home, and every domain can fill a six-question quiz', same(Object.keys(n).sort(), ['ai', 'beyond', 'd1', 'd2', 'd3', 'd4', 'd5', 'secplus']) && Object.entries(n).every(([k, v]) => k === 'beyond' || v >= 6) && Object.values(n).reduce((a, b) => a + b) === 98, n);
  ok('Q: the AI quiz has the seven questions the brief asks for, or more', n.ai >= 7, n.ai);
  ok('Q: the Security+ quiz has thirty questions, and Beyond the CC has six', n.secplus === 30 && n.beyond === 6, [n.secplus, n.beyond]);
  const taken = await page.evaluate(() => { const out = {}; for (const a of AREAS) { document.querySelector(`[data-drill="quiz"][data-dom="${a.id}"]`).click();
    const seen = [], labels = new Set(); while (quiz.i < quiz.order.length) { const q = QUIZ[quiz.order[quiz.i]]; seen.push(q.d); labels.add(document.querySelector('#quizWrap .q-domain').textContent); quiz.score++; quiz.i++; renderQ(); }
    out[a.id] = { seen: [...new Set(seen)], n: seen.length, labels: [...labels], end: document.getElementById('quizWrap').textContent }; } return { out, saved: state.domQuiz }; });
  for (const [id, t] of Object.entries(taken.out)) {
    ok(`Q ${id}: asks only its own questions, under its own label`, same(t.seen, [id]) && same(t.labels, [LAYOUT[id][0]]) && t.n === 6, t);
    ok(`Q ${id}: the result ${UNCOUNTED.includes(id) ? 'claims no domain' : 'counts toward its domain'}`, UNCOUNTED.includes(id) ? !/Counts toward/.test(t.end) : t.end.includes(`Counts toward Domain ${id[1]} completion`), t.end);
  }
  ok('Q: new scores are saved under new names, beside the old one', same(taken.saved, { d2: 100, d1: 100, governance: 100, iam: 100, netcloud: 100, secops: 100, beyond: 100, ai: 100, secplus: 100 }), taken.saved);
  const mixed = await page.evaluate(() => { const s = new Set(); for (let i = 0; i < 60; i++) { initQuiz(); quiz.order.forEach(q => s.add(QUIZ[q].d)); } return [...s].sort(); });
  ok('Q: the mixed exam covers the five domains and nothing beyond them', same(mixed, ['d1', 'd2', 'd3', 'd4', 'd5']), mixed);
  await ctx.close();
});

/* ══ T. No old label, and no key, on any screen ═════════════════════════════ */
await part(async () => {
  const STALE = [/BC, DR & Incident Response/, /BC\/DR/, /Access Controls Concepts/, /Domain 3 · Access Controls/, /Network Security\b/, /Domain 4 · Network(?!ing)/, /Security Operations(?! & Incident)(?=$|\n)/m, /Oct(ober)?\.? (1, )?2025/, /\bd[1-5]_\d+\b/, /\bcc_[a-z]+/, /\bai_[a-z]+/, /\bsp_[a-z]+/];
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
  const wrong = g.filter(([, d, t]) => d === null ? /exam/.test(t.split('Example')[0].split('Where it fits')[1] || '') : UNCOUNTED.includes(d) ? !t.includes('Not on the ISC2 CC exam outline') : !t.includes(`${LAYOUT[d][0]}, on the ISC2 CC exam`));
  ok('T glossary: every term names its new domain, or says it is beyond the CC', g.length > 90 && wrong.length === 0, wrong.map(w => w[0]).join());
  const want = { incidentresponse: 'd5', phishing: 'd2', nat: 'beyond', rto: 'd2', zerotrust: 'd4', encryption: 'd5' };
  ok('T glossary: moved terms are where their topics are', Object.entries(want).every(([s, d]) => g.find(x => x[0] === s)[1] === d));
  const cur = await page.evaluate(async () => { await checkOutlines(true); const b = document.querySelector('.cur-badge[data-currency="cc"]'); return { text: b.textContent, cls: b.className, note: !!b.parentElement.parentElement.querySelector('.cur-note') }; });
  ok('T outline check: the CC reads as current, with no "newer outline" warning', /^Current/.test(cur.text) && /2026-09-01/.test(cur.text) && !cur.note, cur);
  await ctx.close();
  const o = await open({ file: 'v110.html' });
  ok('T outline check: … and a phone still on v1.10.0 is told to update', await o.page.evaluate(async () => { await checkOutlines(true); const b = document.querySelector('.cur-badge[data-currency="cc"]'); return /^Update/.test(b.textContent) && /v1\.11\.0/.test(b.parentElement.parentElement.querySelector('.cur-note').textContent); }));
  await o.ctx.close();
});

/* ══ S. Security+ SY0-801 (v1.12.1) ═════════════════════════════════════════ */
await part(async () => {
  const card = page => page.evaluate(() => { const b = document.querySelector('.cur-badge[data-currency="secplus"]'), c = b.closest('.cert'); return { text: c.textContent, badge: b.textContent, note: (c.querySelector('.cur-note') || {}).textContent || '', edition: c.querySelector('.cur-v').textContent, link: c.querySelector('.cur-foot a').href }; });
  const old = await open({ file: 'v112.html' });
  await old.page.evaluate(() => checkOutlines(true));
  const was = await card(old.page);
  ok('S: v1.12.0 showed SY0-701 (precondition)', /SY0-701/.test(was.edition), was.edition);
  ok('S: a phone still on v1.12.0 is told about SY0-801', /^Update · SY0-801/.test(was.badge) && /June 11, 2027/.test(was.note), was);
  await old.ctx.close();

  const { ctx, page } = await open();
  await page.evaluate(() => checkOutlines(true));
  const now = await card(page);
  ok('S: online, SY0-801 is the edition and reads as current', now.edition === 'SY0-801 (V8)' && /^Current ✓ · as of 2026-11-17/.test(now.badge) && !now.note, now);
  ok('S: the card names the attacks domain, not mitigations', /Vulnerabilities & Attacks/.test(now.text) && !/Mitigations/.test(now.text));
  ok('S: the card gives the SY0-701 end date and does not claim full coverage', /11 June 2027/.test(now.text) && /Of the 27 SY0-801 objectives, it covers 8 mostly, 13 partly and 6 only a little\./.test(now.text) && !/AEGIS aligned to/.test(now.text), now.text);
  ok('S: the link goes to the V8 page', /\/security\/v8\/$/.test(now.link), now.link);
  const both = await page.evaluate(() => CERTS.flatMap(t => t.items).map(c => [c.key, c.outline, c.asOf, (outlineRemote.certs[c.key] || {}).outline, (outlineRemote.certs[c.key] || {}).asOf]));
  // CISSP is ahead on purpose since v1.13.1: the list holds the outline of 15 April 2027 (section M)
  const differ = both.filter(([, o, d, ro, rd]) => o !== ro || d !== rd);
  ok('S: the app and outline-versions.json agree on every certification but CISSP', both.length === 8 && same(differ.map(x => x[0]), ['cissp']), differ);
  ok('S: only the CC claims that AEGIS is aligned to it', await page.evaluate(() => [...document.querySelectorAll('.cert')].filter(c => /AEGIS aligned to/.test(c.textContent)).map(c => c.querySelector('h4').textContent).join()) === 'ISC2 Certified in Cybersecurity (CC)');
  await ctx.close();

  const off = await open();
  await off.page.route('**/outline-versions.json*', r => r.abort());
  await off.page.reload();
  await off.page.evaluate(() => checkOutlines(true));
  ok('S: the version list really was unreachable (precondition)', await off.page.evaluate(() => outlineRemote === null || outlineRemote === undefined));
  const o = await card(off.page);
  ok('S: with no connection the built-in edition is SY0-801', o.edition === 'SY0-801 (V8)' && o.badge === 'as of 2026-11-17', o);
  await off.ctx.close();

  const cols = await (async () => { const w = await open({ width: 1280 }); const n = await w.page.evaluate(() => { document.querySelector('[data-view="certs"]').click(); const g = document.querySelector('.cert-grid'); return getComputedStyle(g).gridTemplateColumns.split(' ').length; }); await w.ctx.close(); return n; })();
  ok('S 1280px: the Cert Map keeps two columns on a wide screen', cols === 2, cols);
  for (const width of [300, 320, 360, 390]) {
    const w = await open({ width });
    const fit = await w.page.evaluate(() => { document.querySelector('[data-view="certs"]').click();
      const s = document.querySelector('.cur-scope'), r = s.getBoundingClientRect(), c = s.closest('.cert').getBoundingClientRect(); return { h: r.height, in: r.left >= c.left && r.right <= c.right && s.scrollWidth <= s.clientWidth, page: document.documentElement.scrollWidth <= innerWidth }; });
    ok(`S ${width}px: the SY0-701 line stays inside the card, and the Cert Map does not scroll sideways`, fit.h > 0 && fit.in && fit.page, fit);
    await w.ctx.close();
  }
});

/* ══ M. Cert Map editions and the update button (v1.13.1) ═══════════════════ */
await part(async () => {
  const cards = page => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.cur-badge')].map(b => { const c = b.closest('.cert'); return [b.dataset.currency, { edition: c.querySelector('.cur-v').textContent, badge: b.textContent, note: (c.querySelector('.cur-note') || {}).textContent || '', scope: (c.querySelector('.cur-scope') || {}).textContent || '', text: c.textContent }]; })));
  // the clock is fixed, so these keep passing after April 2027
  const at = async (day, file = 'index.html') => { const o = await open({ file }); await o.page.clock.setFixedTime(new Date(day + 'T12:00:00Z')); await o.page.evaluate(() => checkOutlines(true)); const c = await cards(o.page); await o.ctx.close(); return c; };
  const NEW = { cysa: ['CS0-004 (V4)', '2026-06-23'], ccsp: ['Exam outline — effective Aug 1, 2026', '2026-08-01'], cism: ['Content outline — effective Nov 3, 2026', '2026-11-03'] };
  const old = await at('2026-12-24', 'v113.html'), now = await at('2026-12-24');
  ok('M: v1.13.0 showed the three old editions (precondition)', old.cysa.edition === 'CS0-003' && /2022/.test(old.ccsp.edition) && /2022/.test(old.cism.edition));
  for (const [k, [edition, day]] of Object.entries(NEW)) {
    ok(`M ${k}: a phone still on v1.13.0 is told about the new edition`, old[k].badge === 'Update · ' + edition && /Update the app/.test(old[k].note), old[k]);
    ok(`M ${k}: the new edition reads as current`, now[k].edition === edition && now[k].badge === 'Current ✓ · as of ' + day && !now[k].note, now[k]);
  }
  ok('M cysa: the card says when CS0-003 ends', /22 December 2026/.test(now.cysa.scope) && /23 March 2027/.test(now.cysa.scope), now.cysa.scope);
  ok('M oscp: same edition, and the card gives the scaled pass mark', /^Current/.test(now.oscp.badge) && /1 December 2026/.test(now.oscp.scope) && /100 to 500, and 400 passes/.test(now.oscp.scope), now.oscp);
  ok('M: the three corrected requirements show', /~4 yrs as a SOC/.test(now.cysa.text) && /≥3 of the 4 domains/.test(now.cism.text) && /None \(solid networking/.test(now.oscp.text));
  ok('M cissp: before 15 April 2027 the 2024 outline is the exam and the new one is upcoming', /Apr 15, 2024/.test(now.cissp.edition) && /^Upcoming · .*Apr 15, 2027/.test(now.cissp.badge) && /Exams before that date use the April 15, 2024 outline/.test(now.cissp.note), now.cissp);
  const eve = await at('2027-04-14'), day = await at('2027-04-15');
  ok('M cissp: the badge turns from Upcoming to Update on 15 April 2027', /^Upcoming/.test(eve.cissp.badge) && /^Update/.test(day.cissp.badge), [eve.cissp.badge, day.cissp.badge]);

  const off = await open();
  await off.page.route('**/outline-versions.json*', r => r.abort());
  await off.page.reload(); await off.page.evaluate(() => checkOutlines(true));
  const o = await cards(off.page);
  ok('M: with no connection the built-in editions are the new ones', Object.entries(NEW).every(([k, [e, d]]) => o[k].edition === e && o[k].badge === 'as of ' + d), o);
  await off.ctx.close();
});
for (const width of [300, 320, 360, 390, 768, 1280]) await part(async () => {
  const { ctx, page } = await open({ width });
  const m = await page.evaluate(async () => { document.querySelector('[data-view="certs"]').click(); await checkOutlines(true);
    const box = s => document.querySelector(s).getBoundingClientRect(), b = box('#checkOutlinesBtn'), p = box('#currencyBar p'), s = box('#outlineStatus'), c = box('#currencyBar');
    return { btn: b.left, text: p.left, status: s.left, statusH: s.height, below: b.top >= p.bottom, in: b.right <= c.right && s.right <= c.right, page: document.documentElement.scrollWidth <= innerWidth }; });
  ok(`M ${width}px: Check for updates lines up with ${width < 1280 ? 'the text above it' : 'its status line'}`, m.statusH > 0 && m.in && m.page && Math.abs(m.btn - m.status) < 1 && (width === 1280 || (m.below && Math.abs(m.btn - m.text) < 1)), m);
  await ctx.close();
});

/* ══ B. ARC off: the Domains page, pinned ═══════════════════════════════════
   Replaces the comparisons with v1.7.1 and v1.8.3, which ended when this release
   changed the page on purpose. */
await part(async () => {
  const { ctx, page } = await open();
  const html = await page.evaluate(() => { selectDomain(1); return document.getElementById('view-domains').outerHTML; }) + '\n';
  await ctx.close();
  if (process.argv.includes('--write-baseline')) { writeFileSync(BASELINE, html); console.log('baseline written'); }
  const want = readFileSync(BASELINE, 'utf8');
  let i = 0; while (i < want.length && want[i] === html[i]) i++;
  ok('B: ARC off, the Domains page is exactly the pinned v1.20.0 page', html === want, `differs at ${i}: ${html.slice(i, i + 80)}`);
});

/* ══ V. A v1.11.0 save: only the sums change, and only as promised ══════════ */
await part(async () => {
  const had = CC.filter(k => !k.startsWith('cc_'));
  const seed = { objectives: ticks(had), domQuiz: { d1: 100, governance: 100, iam: 100, netcloud: 100, secops: 100 }, drills: { ethicsjudge: true, phish: true, acl: true, subnet: true, ir: true } };
  const read = async file => { const { ctx, page } = await open({ file, seed }); const r = await page.evaluate(() => ({ d: DOMAINS.map(domainPct), done: DOMAINS.map(d => d.learn.filter(t => state.objectives[t[0]]).length), all: DOMAINS.map(d => d.learn.length), saved: state })); await ctx.close(); return r; };
  const a = await read('v111.html'), b = await read('index.html');
  ok('V: v1.11.0 reads 100% everywhere (precondition)', same(a.d, [100, 100, 100, 100, 100]), a.d);
  ok('V: the topic counts are 6, 7, 7, 12 and 9', same(b.all, [6, 7, 7, 12, 9]), b.all);
  ok('V: each percentage falls by exactly its share of new topics', b.d.every((p, i) => Math.abs(p - (30 + 70 * a.all[i] / b.all[i])) <= 0.5), b.d);
  ok('V: Domain 1 does not move', b.d[0] === 100, b.d);
  ok('V: the quiz passes and drills still count', same([b.saved.domQuiz, b.saved.drills], [seed.domQuiz, seed.drills]) && b.d[1] > 70);
});

/* ══ R. ARC off: a topic without a lesson opens its reading ═════════════════ */
const ONLY_READING = { d5_2: 'd5-02-logging-monitoring', d2_3: 'd2-03-incident-response', d2_4: 'd2-04-triage-escalation', d2_5: 'd2-05-rto-rpo', d3_3: 'd3-03-separation-of-duties', d3_4: 'd3-04-privileged-accounts', d3_5: 'd3-05-access-models', d5_3: 'd5-03-system-hardening', d5_4: 'd5-04-encryption-fundamentals',
  cc_grc: 'cc-grc-planning', cc_metrics: 'cc-measuring-effectiveness', cc_identity_lifecycle: 'cc-identity-lifecycle', cc_cloud_models: 'cc-cloud-models', cc_shared_responsibility: 'cc-shared-responsibility', cc_threat_intel: 'cc-threat-actors-intelligence', cc_security_testing: 'cc-security-testing', cc_asset_lifecycle: 'cc-asset-lifecycle',
  d4_5: 'cc-firewalls-segmentation', d4_6: 'cc-vpns', d4_11: 'cc-zero-trust', cc_wireless: 'cc-wireless-security', cc_embedded: 'cc-embedded-systems', cc_defense_in_depth: 'cc-defense-in-depth',
  ai_attacks: 'ai-attacks', ai_data_output: 'ai-data-and-output', ai_agents: 'ai-agents', ai_offense_defense: 'ai-offense-defense', ai_risk: 'ai-risk-management',
  sp_malware: 'secplus-malware', sp_network_attacks: 'secplus-network-attacks', sp_web_attacks: 'secplus-web-attacks', sp_account_attacks: 'secplus-account-attacks',
  sp_ways_in: 'secplus-ways-in', sp_weaknesses: 'secplus-weaknesses', sp_devices: 'secplus-device-protection', sp_email_data: 'secplus-email-data-decoys', d4_9: 'secplus-network-access-control',
  sp_monitoring: 'secplus-monitoring-tools', sp_records: 'secplus-records-and-hunting', sp_evidence: 'secplus-evidence', d4_7: 'secplus-packet-analysis',
  sp_scoring: 'secplus-scoring-findings', sp_single_signon: 'secplus-single-sign-on', sp_passkeys: 'secplus-passkeys', sp_automation: 'secplus-automation' };
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('aegis.state.v1')));
const goTo = (page, k) => page.evaluate(k => { window.scrollTo = () => {}; /* no smooth scroll to wait out */ selectDomain(AREAS.indexOf(areaOfTopic(k))); }, k);
const learn = k => `#domPanels .learn-btn[data-lesson="${k}"]`;
const shown = page => page.evaluate(() => ({ open: document.getElementById('lessonOverlay').classList.contains('show'), text: document.getElementById('lessonContent').textContent, done: document.getElementById('lessonDone').textContent, body: !!document.getElementById('readingBody') }));
await part(async () => {
  const { ctx, page } = await open();
  const asked = []; page.on('request', r => { if (/\/(modules|arc)\//.test(r.url())) asked.push(r.url().split('/').pop()); });
  const b = await page.evaluate(() => [...document.querySelectorAll('#domPanels .learn-btn')].map(x => [x.dataset.lesson, x.classList.contains('reading')]));
  ok('R: 19 lessons and 45 readings have a Learn button', b.length === 64 && same(b.filter(x => x[1]).map(x => x[0]).sort(), Object.keys(ONLY_READING).sort()), b.length);
  // drawings: every line of a code block is a line on the screen (v1.19.0: they had run together since v1.6.0)
  const drawn = readdirSync(ROOT + 'modules').filter(f => f.endsWith('.arc-module.json')).map(f => JSON.parse(readFileSync(ROOT + 'modules/' + f, 'utf8'))).map(m => [m.id, m.content.reading_markdown]).filter(([, t]) => t.includes('```'));
  ok('R: five readings have a drawing (precondition)', drawn.length === 5, drawn.map(x => x[0]));
  for (const [id, t] of drawn) {
    const src = t.match(/```\n([\s\S]*?)\n```/)[1].split('\n');
    const got = await page.evaluate(t => { const d = document.createElement('div'); d.className = 'lesson-content'; d.innerHTML = arcMd(t); document.body.append(d); const p = d.querySelector('pre'), cs = getComputedStyle(p), r = { lines: p.textContent.replace(/\n$/, '').split('\n'), tall: (p.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / parseFloat(cs.lineHeight) }; d.remove(); return r; }, t);
    ok(`R ${id}: the drawing keeps its lines`, same(got.lines, src) && got.tall > src.length - 0.6, [got.tall, src.length]);
  }
  for (const [k, file] of Object.entries(ONLY_READING)) {
    const m = JSON.parse(readFileSync(ROOT + 'modules/' + file + '.arc-module.json', 'utf8'));
    await goTo(page, k); await page.evaluate(() => save());
    const before = await saved(page), n = asked.length;
    ok(`R ${k}: nothing is fetched before the tap`, n === 0 || !asked.includes(file + '.arc-module.json'));
    await page.click(learn(k));
    await page.waitForSelector('#readingBody').catch(() => {});
    const s = await shown(page);
    ok(`R ${k}: the reading opens under its own domain`, s.body && s.text.includes(m.content.title) && /Worked example/.test(s.text) && s.text.startsWith(labelOf(k) + ' · Lesson'), s.text.slice(0, 120));
    ok(`R ${k}: only the list and this one file were fetched`, same(asked.slice(n).sort(), ['index.json', file + '.arc-module.json'].sort()), asked.slice(n));
    const vp = m.gate.validation_payload, secret = [m.content.prequestion.prompt, ...m.content.prequestion.options.filter(o => o !== 'Not sure' && o.length > 30), m.content.prequestion.why, m.gate.prompt.split('\n')[0], ...(m.gate.hints || []), ...Object.values(vp.buckets || {}).flat(), ...(vp.correct_set || []), ...(vp.distractors || []), ...(vp.slot_labels || []), ...m.drills.map(d => d.prompt)];
    ok(`R ${k}: no guess, gate or answer is in it`, secret.length > 8 && !secret.some(x => s.text.includes(x)) && await page.evaluate(() => !document.querySelector('#lessonContent :is(.choice,input,select,#arcPQ,#arcWidget)')), secret.find(x => s.text.includes(x)));
    ok(`R ${k}: opening it saves nothing`, same(await saved(page), before) && await page.evaluate(() => { save(); return true; }) && same(await saved(page), before));
    await page.click('#lessonDone');
    const after = await saved(page), diff = Object.keys({ ...before, ...after }).filter(x => !same(before[x], after[x])).sort();
    ok(`R ${k}: the learner's tick is all that is recorded`, after.objectives[k] === true && Object.keys(after.objectives).length === Object.keys(before.objectives || {}).length + 1 && same(after.arc, before.arc) && same(after.srs, before.srs) && diff.every(x => ['objectives', 'weekCount', 'streak', 'lastActive', 'activity', 'days', 'weekStart', 'lastDay'].includes(x)), diff);
    ok(`R ${k}: the button now says Reread`, /Reread/.test(await page.locator(learn(k)).innerText()));
  }
  ok('R: the engine never started', await page.evaluate(() => ARC.status) === 'idle' && !asked.includes('arc-core.mjs'));
  await ctx.close();
});
await part(async () => { // the download fails, in each way it can
  const { ctx, page } = await open(); const k = 'cc_grc', F = '**/modules/cc-grc-planning.arc-module.json';
  await goTo(page, k); await page.evaluate(() => save());
  const before = await saved(page);
  for (const [name, glob, how] of [['the file is missing', F, r => r.fulfill({ status: 404, body: 'x' })], ['the list is missing', '**/modules/index.json', r => r.abort()], ['the file is cut short', F, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"isc2.cc.grc' })],
    ['the wrong file arrives', F, r => r.fulfill({ status: 200, contentType: 'application/json', body: readFileSync(ROOT + 'modules/cc-cloud-models.arc-module.json') })]]) {
    await page.route(glob, how);
    await page.click(learn(k)); await page.waitForSelector('#readingRetry').catch(() => {});
    const s = await shown(page);
    ok(`R failed, ${name}: it says so`, s.open && !s.body && /could not be downloaded/.test(s.text) && /Nothing has been marked/.test(s.text), s.text);
    ok(`R failed, ${name}: the button only closes`, s.done === 'Close');
    await page.click('#lessonDone');
    ok(`R failed, ${name}: no tick, nothing saved`, same(await saved(page), before) && !(await shown(page)).open);
    await page.unroute(glob);
  }
  await page.route(F, r => r.abort()); await page.click(learn(k)); await page.waitForSelector('#readingRetry').catch(() => {}); await page.unroute(F);
  await page.click('#readingRetry').catch(() => {}); await page.waitForSelector('#readingBody').catch(() => {});
  ok('R failed: Try again works once the file is back', (await shown(page)).body);
  await page.click('#lessonClose');
  // a slow file must not land on another lesson, or on a closed one
  let go; const gate = new Promise(r => (go = r));
  await page.route(F, async r => { await gate; r.continue(); });
  await page.click(learn(k));
  ok('R slow: it says it is loading, with nothing to tick', /Loading/.test((await shown(page)).text) && (await shown(page)).done === 'Close');
  await page.click('#lessonClose'); await page.evaluate(() => openLesson('d5_0'));
  const mine = (await shown(page)).text; go(); await page.waitForTimeout(400);
  ok('R slow: a late file does not replace the lesson opened since', (await shown(page)).text === mine);
  await page.click('#lessonDone');
  const o = (await saved(page)).objectives;
  ok('R slow: … and the tick goes to the lesson on screen', o.d5_0 === true && !o.cc_grc, o);
  await ctx.close();
});
await part(async () => { // ARC on: one way in, through the guess. ARC on but not loading: the reading is still there
  const { ctx, page } = await open({ seed: { arc: { enabled: true, fsm: {}, cards: {}, log: [] } } });
  await page.waitForFunction(() => ARC.status === 'ready');
  const vis = () => page.evaluate(() => [...document.querySelectorAll('#domPanels .learn-btn')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.dataset.lesson));
  await goTo(page, 'cc_cloud_models');
  const on = await vis();
  ok('R ARC on: the 45 use their ARC button only, and lessons keep Learn', on.length === 19 && !on.some(k => ONLY_READING[k]), on);
  await page.evaluate(() => openLesson('cc_cloud_models'));
  ok('R ARC on: … and no other route skips the guess', await page.evaluate(() => document.getElementById('arcOverlay').classList.contains('show') && !document.getElementById('lessonOverlay').classList.contains('show')));
  await page.evaluate(() => { closeArc(); switchView('progress'); }); await page.click('#arcToggle'); await goTo(page, 'cc_cloud_models');
  ok('R: switching ARC off brings the 45 Learn buttons back', (await vis()).length === 64);
  await ctx.close();
  const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c2.addInitScript(() => localStorage.setItem('aegis.state.v1', JSON.stringify({ lastSeenVersion: '__x', arc: { enabled: true, fsm: {}, cards: {}, log: [] } })));
  await c2.route('**/modules/index.json', r => r.abort());
  const p2 = await c2.newPage(); await p2.goto(BASE + 'index.html'); await p2.waitForFunction(() => ARC.status === 'unavailable');
  ok('R ARC cannot start: the 45 Learn buttons stay', await p2.evaluate(() => { selectDomain(1); return [...document.querySelectorAll('.learn-btn.reading')].filter(b => getComputedStyle(b).display !== 'none').length; }) === 45);
  await c2.close();
});
await part(async () => { // offline, through the real service worker
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); ctx.setDefaultTimeout(15000);
  await ctx.addInitScript(() => { if (!localStorage.getItem('aegis.state.v1')) localStorage.setItem('aegis.state.v1', JSON.stringify({ lastSeenVersion: '__x' })); });
  const page = await ctx.newPage(); await page.goto(BASE); await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => !!navigator.serviceWorker.controller && !!(await caches.match('./modules/cc-asset-lifecycle.arc-module.json'))).catch(() => {});
  await ctx.setOffline(true); await page.reload().catch(() => {});
  await page.evaluate(() => { closeWhatsNew(); if (document.getElementById('explainerOverlay').classList.contains('show')) closeExplainer(); closeWhatsNew(); });
  await goTo(page, 'cc_asset_lifecycle'); await page.click(learn('cc_asset_lifecycle')); await page.waitForSelector('#readingBody').catch(() => {});
  ok('R offline: a reading saved on the device opens', (await shown(page)).body, (await shown(page)).text.slice(0, 200));
  await page.click('#lessonClose');
  await page.evaluate(async () => { for (const n of await caches.keys()) for (const q of await (await caches.open(n)).keys()) if (q.url.includes('cc-asset')) await (await caches.open(n)).delete(q); });
  await page.click(learn('cc_asset_lifecycle')); await page.waitForSelector('#readingRetry').catch(() => {});
  ok('R offline: one that is not saved says why', /You are offline/.test((await shown(page)).text), (await shown(page)).text.slice(0, 200));
  await ctx.close();
});
for (const width of [300, 320, 360, 390]) await part(async () => {
  const { ctx, page } = await open({ width });
  for (const k of Object.keys(ONLY_READING).filter((_, i) => width === 300 || i % 3 === 0)) {
    await goTo(page, k); await page.click(learn(k)); await page.waitForSelector('#readingBody').catch(() => {});
    const g = await page.evaluate(() => { const vw = innerWidth, modal = document.querySelector('#lessonOverlay .lesson-modal'), x = document.getElementById('lessonClose').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(document.querySelector('#lessonContent .l-eyebrow'));
      return { side: modal.scrollWidth - modal.clientWidth, out: [...document.querySelectorAll('#lessonContent *')].filter(e => e.getBoundingClientRect().right > vw + 0.5).length, page: document.documentElement.scrollWidth - vw, len: document.getElementById('readingBody')?.textContent.length || 0,
        hit: [...r.getClientRects()].filter(a => a.right > x.left && a.bottom > x.top && a.top < x.bottom).length }; });
    ok(`R @${width} ${k}: the reading fits the screen, clear of the close button`, g.len > 1500 && g.side <= 1 && g.out === 0 && g.page <= 0 && g.hit === 0, g);
    await page.click('#lessonClose');
  }
  await ctx.close();
});

/* ══ X. Six plain lessons that gained ARC (v1.13.0) ═════════════════════════ */
// what each lesson has to say so that its opening guess is answered, in the plain lesson and in the ARC reading
const SIX = {
  d2_0: ['business-continuity', /not just the servers/, /losing any one of these can stop it/],
  d2_1: ['disaster-recovery', /can't always come back first.*start with whatever needs nothing else/s, /Dependencies choose the route/],
  d2_2: ['backups', /at least one copy must be offline or impossible to change/, /every drive the infected computer can write to/],
  d3_0: ['subjects-objects', /a user, a program, a device\. It doesn't have to be a person/, /Subjects are often not people/],
  d3_2: ['physical-logical-access', /password alone doesn't protect a stolen laptop.*encrypted/s, /remove the disk.*encryption/s],
  d5_0: ['data-handling', /its most sensitive part decides/, /The most sensitive part wins/],
};
await part(async () => {
  // readiness: the same save reads the same, part done and all done
  const quizzes = { d1: 100, governance: 70, iam: 100, secops: 90 }, drills = { phish: true, ir: true };
  for (const [name, list] of [['all six ticked', Object.keys(SIX)], ['two ticked', ['d2_1', 'd5_0', 'd1_0']], ['everything ticked', KEYS]]) {
    const read = async file => { const { ctx, page } = await open({ file, seed: { objectives: ticks(list), domQuiz: quizzes, drills } }); const r = await page.evaluate(() => ({ all: overallPct(), d: DOMAINS.map(domainPct), n: DOMAINS.map(d => d.learn.length), ring: document.getElementById('ringPct').textContent, on: Object.keys(state.objectives) })); await ctx.close(); return r; };
    const a = await read('v112.html'), b = await read('index.html');
    const rest = x => [x.d, x.n].map(l => l.filter((_, i) => i !== 3));   // Domain 4 grew in v1.14.0, see section Y
    ok(`X ${name}: readiness outside Domain 4 is what v1.12.0 showed`, a.all > 0 && same(rest(a), rest(b)) && same(a.on, b.on), [a, b]);
  }
});
await part(async () => {
  // ARC off: the plain lesson still opens, and nothing is fetched
  const { ctx, page } = await open();
  const asked = []; page.on('request', r => { if (/\/(modules|arc)\//.test(r.url())) asked.push(r.url()); });
  for (const [k, [, plain]] of Object.entries(SIX)) {
    await goTo(page, k); await page.click(learn(k));
    const s = await shown(page);
    ok(`X ${k}, ARC off: the plain lesson opens at once`, s.open && !s.body && s.text.includes(await page.evaluate(k => LESSONS[k].title, k)) && /Worked example/.test(s.text), s.text.slice(0, 120));
    ok(`X ${k}: the plain lesson answers its guess`, plain.test(s.text), s.text.slice(0, 400));
    await page.click('#lessonClose');
  }
  ok('X ARC off: no module was fetched', asked.length === 0, asked);
  await ctx.close();
});
await part(async () => {
  // ARC on, with all six already ticked: ticks stay, ARC starts from nothing, and the guess leads to the plain lesson
  const { ctx, page } = await open({ seed: { objectives: ticks(Object.keys(SIX)), arc: { enabled: true, fsm: {}, cards: {}, log: [] } } });
  await page.waitForFunction(() => ARC.status === 'ready');
  for (const [k, [m, plain, reading]] of Object.entries(SIX)) {
    const id = 'isc2.cc.' + m;
    const r = await page.evaluate(([k, id]) => ({ tick: state.objectives[k], st: arcCfg().fsm[id]?.state || 'none', mapped: ARC_OBJECTIVE_MAP[k], text: arcModule(id)?.content.reading_markdown || '' }), [k, id]);
    ok(`X ${k}, ARC on: still ticked, and not started in ARC`, r.tick === true && ['none', 'LOCKED'].includes(r.st) && r.mapped === id, r);
    ok(`X ${k}: the ARC reading answers the guess too`, reading.test(r.text));
    await goTo(page, k); await page.click(learn(k));
    ok(`X ${k}, ARC on: Learn opens the guess first`, await page.locator('#lessonContent .choice').count() === 4);
    await page.locator('#lessonContent .choice').first().click();
    await page.locator('#lessonContent button', { hasText: 'Now read the lesson' }).click();
    ok(`X ${k}, ARC on: … and then the plain lesson`, plain.test((await shown(page)).text));
    await page.click('#lessonClose');
  }
  await ctx.close();
});
await part(async () => {
  // the corrections Wayne approved: what must be said, and what must no longer be said
  const { ctx, page } = await open();
  const t = await page.evaluate(() => ({ l: Object.fromEntries(Object.entries(LESSONS).map(([k, v]) => { const d = document.createElement('div'); d.innerHTML = v.html; return [k, d.textContent]; })), q: QUIZ.find(q => /3-2-1/.test(q.q)).e }));
  ok('X backups: a backup does not undo a theft', /can't undo a theft/.test(t.l.d2_2) && !/single reason paying/.test(t.l.d2_2));
  ok('X 3-2-1 question: ransomware needs an offline or unchangeable copy', /For ransomware, one copy must also be offline or impossible to change/.test(t.q) && !/resilience against/.test(t.q), t.q);
  ok('X physical access: cameras record, and stop nobody', /Cameras record who came in, but on their own they don't stop anyone/.test(t.l.d3_2) && !/guards, cameras/.test(t.l.d3_2));
  ok('X data handling: a legal hold pauses destruction', /legal hold/.test(t.l.d5_0));
  ok('X data handling: the way to wipe depends on the disk', /suits that type of disk/.test(t.l.d5_0) && !/crypto-erase, wiping, shredding/.test(t.l.d5_0));
  await ctx.close();
});

/* ══ Y. The nine networking topics (v1.14.0) ════════════════════════════════ */
const THREE = {
  d4_0: ['osi-model', /your MAC address never leaves your own network/, /MAC addresses\*\* say who hands it to whom \*on this stretch\*/],
  d4_2: ['core-protocols', /a port is a convention, not proof/, /The list is a convention, not a lock/],
  d4_3: ['network-hardware', /two computers on the same switch and the same subnet normally talk directly, and the firewall never sees/, /The firewall is never asked/],
};
await part(async () => {
  const D4 = ['d4_0', 'd4_1', 'd4_2', 'd4_3', 'd4_5', 'd4_6', 'd4_11', 'cc_cloud_models', 'cc_shared_responsibility'], OLD = KEYS.filter(k => !['cc_wireless', 'cc_embedded', 'cc_defense_in_depth'].includes(k));
  const fsm = { 'isc2.cc.d4.subnetting': { state: 'PHASE_4_SPACED_QUEUE', gate_attempts: 1, cumulative_attempts: 1, consecutive_failures: 0, pacing_flag: false, repetitions: 2, lapses: 0, has_lapsed: false, previously_mastered: false, consolidation_until: null, interval_days: 6 } };
  const cards = { 'isc2.cc.d4.subnetting': { due: new Date(Date.now() + 6 * 864e5).toISOString(), last_review: new Date().toISOString(), stability: 6, difficulty: 5, reps: 3, lapses: 0, state: 'review' } };
  for (const [name, list] of [['nothing ticked', []], ['four of Domain 4 ticked', ['d4_0', 'd4_1', 'd4_5', 'cc_cloud_models', 'd1_0']], ['all of Domain 4 ticked', D4], ['everything ticked', OLD]]) {
    const seed = { objectives: ticks(list), domQuiz: { d1: 100, netcloud: 90, secops: 50 }, drills: { subnet: true }, arc: { enabled: false, fsm, cards, log: [] } };
    const read = async file => { const { ctx, page } = await open({ file, seed }); const x = await page.evaluate(() => { save(); return { all: overallPct(), d: DOMAINS.map(domainPct), n: DOMAINS.map(d => d.learn.length), done: DOMAINS.map(d => d.learn.filter(t => state.objectives[t[0]]).length), s: JSON.parse(localStorage.getItem('aegis.state.v1')) }; }); await ctx.close(); return x; };
    const a = await read('v113.html'), b = await read('index.html'), not4 = l => l.filter((_, i) => i !== 3);
    ok(`Y ${name}: v1.13.0 has 9 topics in Domain 4, this version 12, and nothing else grew`, a.n[3] === 9 && b.n[3] === 12 && same(not4(a.n), not4(b.n)), [a.n, b.n]);
    ok(`Y ${name}: every tick is still there`, same(a.done, b.done) && same(a.s.objectives, b.s.objectives), [a.done, b.done]);
    ok(`Y ${name}: no domain but 4 moves`, same(not4(a.d), not4(b.d)), [a.d, b.d]);
    const fall = 70 * a.done[3] / 9 - 70 * a.done[3] / 12;
    ok(`Y ${name}: Domain 4 falls by exactly the share of the new topics`, Math.abs((a.d[3] - b.d[3]) - fall) <= 1 && (list.length === 0 || b.d[3] < a.d[3]), [a.d[3], b.d[3], fall]);
    ok(`Y ${name}: overall readiness falls by 4 points at most`, a.all - b.all >= 0 && a.all - b.all <= 4, [a.all, b.all]);
    ok(`Y ${name}: ARC states, review dates, quiz scores and drills are the same`, same([a.s.arc.fsm, a.s.arc.cards, a.s.domQuiz, a.s.drills], [b.s.arc.fsm, b.s.arc.cards, b.s.domQuiz, b.s.drills]) && same(b.s.arc.cards, cards));
  }
});
await part(async () => { // ARC off: the three with a plain lesson still open that
  const { ctx, page } = await open();
  const asked = []; page.on('request', r => { if (/\/(modules|arc)\//.test(r.url())) asked.push(r.url()); });
  for (const [k, [, plain]] of Object.entries(THREE)) {
    await goTo(page, k); await page.click(learn(k)); const s = await shown(page);
    ok(`Y ${k}, ARC off: the plain lesson opens at once, and answers its guess`, s.open && !s.body && plain.test(s.text), s.text.slice(0, 300));
    await page.click('#lessonClose');
  }
  ok('Y ARC off: no module was fetched for them', asked.length === 0, asked);
  await ctx.close();
});
await part(async () => { // ARC on: the guess, then the plain lesson
  const { ctx, page } = await open({ seed: { arc: { enabled: true, fsm: {}, cards: {}, log: [] } } });
  await page.waitForFunction(() => ARC.status === 'ready');
  for (const [k, [m, plain, reading]] of Object.entries(THREE)) {
    ok(`Y ${k}: the ARC reading answers the guess too`, reading.test(await page.evaluate(id => arcModule(id)?.content.reading_markdown || '', 'isc2.cc.' + m)));
    await goTo(page, k); await page.click(learn(k));
    ok(`Y ${k}, ARC on: Learn opens the guess first`, await page.locator('#lessonContent .choice').count() === 4);
    await page.locator('#lessonContent .choice').first().click();
    await page.locator('#lessonContent button', { hasText: 'Now read the lesson' }).click();
    ok(`Y ${k}, ARC on: … and then the plain lesson`, plain.test((await shown(page)).text));
    await page.click('#lessonClose');
  }
  await ctx.close();
});
await part(async () => { // the four corrections, and no screen that still calls a topic missing
  const { ctx, page } = await open();
  const t = await page.evaluate(() => { const l = k => { const d = document.createElement('div'); d.innerHTML = LESSONS[k].html; return d.textContent; };
    return { osi: l('d4_0'), ports: l('d4_2'), hw: l('d4_3'), zt: GLOSSARY.zerotrust.aka, ztna: GLOSSARY.ztna, all: Object.fromEntries(Object.entries(GLOSSARY).map(([k, g]) => [k, [g.t, ...g.aka].map(x => x.toLowerCase())])), page: document.body.textContent }; });
  ok('Y OSI: TLS runs on top of TCP and has no layer of its own', /TLS encryption runs on top of TCP and doesn't fit neatly into one OSI layer/.test(t.osi) && !/Layer 6\/7/.test(t.osi));
  ok('Y ports: a port is no proof, and no claim is made about the exam', /any program can use any port/.test(t.ports) && !/and the exam/.test(t.ports));
  ok('Y hardware: the firewall is not on the path between two neighbours', /A firewall judges only what passes through it/.test(t.hw));
  ok('Y glossary: ZTNA has an entry of its own and is no longer another name for Zero Trust', !t.zt.includes('ZTNA') && /Zero Trust Network Access/.test(t.ztna?.def || ''));
  ok('Y glossary: an older or narrower thing is not given as another name', !t.all.wpa3?.includes('wpa2') && !t.all.ot?.includes('ics') && !!t.all.wpa3 && !!t.all.ot);
  const names = Object.values(t.all).flat(); ok('Y glossary: no name leads to two entries', names.length === new Set(names).size, names.filter((x, i) => names.indexOf(x) !== i));
  ok('Y: no screen says that ARC covers only part of the outline', !/26 (more topics|objectives)/.test(t.page) && /Every topic on the CC outline/.test(t.page));
  await ctx.close();
});

/* ══ Z. The AI Security section (v1.15.0) ═══════════════════════════════════ */
const AI = LAYOUT.ai[1].split(' '), NEW_TERMS = ['llm', 'promptinjection', 'jailbreaking', 'datapoisoning', 'hallucination', 'bias', 'automationbias', 'explainability', 'aiagent', 'deepfake', 'falsepositive', 'airmf'];
await part(async () => { // readiness is the same, number for number, as in v1.14.0
  const quizzes = { d1: 100, governance: 90, iam: 100, netcloud: 90, secops: 100 }, drills = { ethicsjudge: true, phish: true, acl: true, subnet: true, ir: true };
  const { ctx: c0, page: p0 } = await open({ file: 'v114.html' }); const oldTerms = await p0.evaluate(() => Object.keys(GLOSSARY)); await c0.close();
  const mastered = l => Object.fromEntries(l.map(k => [k, true]));
  const fsm = Object.fromEntries(['attacks', 'data-and-output', 'agents', 'offense-and-defense', 'risk-management'].map(m => ['aegis.ai.' + m, { state: 'MASTERED', gate_attempts: 1, cumulative_attempts: 1, consecutive_failures: 0, pacing_flag: false, repetitions: 5, lapses: 0, has_lapsed: false, previously_mastered: true, consolidation_until: null, interval_days: 70 }]));
  const PROFILES = {
    'an empty save': [{}, {}],
    'a full save': [{ objectives: ticks(CC), domQuiz: quizzes, drills, termsMastered: mastered(oldTerms) }, {}],
    'half the terms, two domains': [{ objectives: ticks(CC.slice(0, 13)), domQuiz: { d1: 80 }, termsMastered: mastered(oldTerms.slice(0, 45)) }, {}],
    'all five AI topics, and nothing else': [{}, { objectives: ticks(AI), domQuiz: { ai: 100 }, termsMastered: mastered(NEW_TERMS), arc: { enabled: true, fsm, cards: {}, log: [] } }],
    'a full save with all of AI Security': [{ objectives: ticks(CC), domQuiz: quizzes, drills, termsMastered: mastered(oldTerms) }, { objectives: ticks([...CC, ...AI]), domQuiz: { ...quizzes, ai: 100 }, termsMastered: mastered([...oldTerms, ...NEW_TERMS]), arc: { enabled: true, fsm, cards: {}, log: [] } }],
  };
  const read = async (file, seed) => { const { ctx, page } = await open({ file, seed }); if (seed.arc) await page.waitForFunction(() => ARC.status === 'ready');
    const r = await page.evaluate(() => { render(); return { all: overallPct(), ring: document.getElementById('ringPct').textContent, vocab: vocabPct(), d: DOMAINS.map(domainPct), rows: document.querySelectorAll('#dashDomains .d-row').length, quiz: document.getElementById('progCards').textContent.match(/\d\/5/)[0], n: Object.keys(state.objectives).length }; }); await ctx.close(); return r; };
  for (const [name, [base, extra]] of Object.entries(PROFILES)) {
    const a = await read('v114.html', base), b = await read('index.html', { ...base, ...extra }), num = x => [x.all, x.ring, x.vocab, x.d, x.rows, x.quiz];
    ok(`Z ${name}: every readiness number is what v1.14.0 showed`, same(num(a), num(b)), [num(a), num(b)]);
    if (/full/.test(name)) ok(`Z ${name}: it reads 100% (precondition)`, b.all === 100 && b.vocab === 100, b);
    if (/all/.test(name) && extra.objectives) ok(`Z ${name}: the AI ticks are in the save (precondition)`, b.n >= 5);
  }
  // the Domain 1 meters
  const meters = async withAI => { const { ctx, page } = await open({ seed: { objectives: ticks(withAI ? AI : []), arc: { enabled: true, fsm: { 'isc2.cc.d1.cia-triad': fsm['aegis.ai.attacks'], ...(withAI ? fsm : {}) }, cards: {}, log: [] } } }); await page.waitForFunction(() => ARC.status === 'ready');
    const t = await page.evaluate(() => { render(); const v = document.getElementById('view-dash').cloneNode(true); return [...v.querySelectorAll('*')].filter(e => !e.children.length && /^\d+\s*%$/.test(e.textContent.trim())).map(e => e.textContent.trim()); }); await ctx.close(); return t; };
  const [m0, m1] = [await meters(false), await meters(true)];
  ok('Z meters: the Domain 1 meters show something (precondition)', m0.length > 6 && m0.some(x => x !== '0%'), m0);
  ok('Z meters: mastering all five AI topics moves no percentage on the Command screen', same(m0, m1), [m0, m1]);
});
await part(async () => {
  const { ctx, page } = await open(), o = await open({ file: 'v114.html' });
  const r = await page.evaluate(() => AREAS.map(a => [a.id, a.counts !== false, countsForCC(a)]));
  ok('Z: five sections count, and three do not', same(r.filter(x => x[2]).map(x => x[0]), ['d1', 'd2', 'd3', 'd4', 'd5']) && same(r.filter(x => !x[2]).map(x => x[0]), ['beyond', 'ai', 'secplus']), r);
  // Beyond the CC: the same markup, tab included
  // two rows differ, because they have a reading and so a Learn button: network access control (v1.18.0) and packet analysis (v1.19.0)
  const beyond = p => p.evaluate(() => { const x = document.querySelectorAll('.dom-panel')[5].cloneNode(true), lis = ['d4_7', 'd4_9'].map(k => x.querySelector(`.obj[data-obj="${k}"]`).closest('li')), learn = lis.flatMap(li => [...li.querySelectorAll('.learn-btn')].map(b => b.dataset.lesson)), name = lis.map(li => li.querySelector('.obj span').textContent).join(' | '); lis.forEach(li => li.remove());
    return { rest: [document.querySelectorAll('.dom-tab')[5].innerHTML, x.innerHTML], learn, name }; });
  const [bNow, bOld] = [await beyond(page), await beyond(o.page)];
  ok('Z: Beyond the CC looks exactly as it did, except for the two topics with a new reading', same(bNow.rest, bOld.rest) && /Beyond the CC/.test(bNow.rest[0]) && bNow.name === bOld.name && bOld.learn.length === 0 && same(bNow.learn, ['d4_7', 'd4_9']), [bNow.learn, bOld.learn]);
  // the difference a term makes: Beyond the CC's terms still count, as they always did
  const v = p => p.evaluate(() => { state.termsMastered = { nat: true, dpi: true, rto: true }; const x = vocabPct(); state.termsMastered = {}; return x; });
  ok('Z: terms of Beyond the CC still count in the vocabulary share', await v(page) === await v(o.page) && await v(page) > 0, [await v(page), await v(o.page)]);
  const where = await page.evaluate(() => { openTerm('nat'); const t = document.getElementById('termContent').textContent; closeTerm(); return t; });
  ok('Z: … and say what they said', /Not on the ISC2 CC exam outline\. Useful for the certifications after it\./.test(where), where);
  await o.ctx.close();
  // the new section's own words
  const s = await page.evaluate(() => { selectDomain(6); const p = document.querySelector('.dom-panel.active'); return { tab: document.querySelector('.dom-tab.active').textContent, text: p.textContent, drill: !!p.querySelector('.lp-drill') }; });
  ok('Z: the section says that it does not count, and that Security+ tests AI', /do not count toward your CC readiness\. Security\+ SY0-801 does test AI security\./.test(s.text) && /It does not count toward readiness/.test(s.text) && /AI Security/.test(s.tab) && /NOT ON THE CC OUTLINE/.test(s.tab), s);
  ok('Z: … and never calls itself a domain', !/Domain \d/.test(s.text) && !/Pass this domain/.test(s.text));
  // glossary
  const g = await page.evaluate(() => Object.entries(GLOSSARY).filter(([, x]) => x.d === 'ai').map(([k]) => { openTerm(k); const t = document.getElementById('termContent').textContent; closeTerm(); return [k, t]; }));
  ok('Z glossary: twelve AI terms', same(g.map(x => x[0]).sort(), [...NEW_TERMS].sort()), g.map(x => x[0]));
  ok('Z glossary: none is labelled as on the CC exam', g.length > 0 && g.every(([, t]) => /Not on the ISC2 CC exam outline\. Security\+ SY0-801 does test AI security\./.test(t) && !/, on the ISC2 CC exam/.test(t)), g.map(x => x[1].slice(0, 200))[0]);
  // "bias" used to match the plural of BIA (business impact analysis)
  ok('Z glossary: "bias" leads to its own entry, not to BIA', await page.evaluate(() => { const d = document.createElement('p'); d.textContent = 'Look for bias. Do a BIA.'; linkifyGlossary(d); return [...d.querySelectorAll('.gloss')].map(x => x.dataset.term).join(); }) === 'bias,bia');
  // the notes in the five domains lead to the section
  for (let i = 0; i < 5; i++) {
    await page.evaluate(i => { window.scrollTo = () => {}; selectDomain(i); }, i);
    ok(`Z note ${i + 1}: the AI note is still there, with a link`, await page.locator('.dom-panel.active .ai-note .ai-link').count() === 1 && /AI in this domain/.test(await page.locator('.dom-panel.active .ai-note').first().innerText().then(t => t.replace(/AI IN THIS DOMAIN/, 'AI in this domain'))));
    await page.locator('.dom-panel.active .ai-link').click();
    ok(`Z note ${i + 1}: the link opens AI Security`, await page.evaluate(() => document.querySelector('.dom-panel.active h3').textContent === 'AI Security' && document.querySelector('.dom-tab.active').textContent.startsWith('AI Security')));
  }
  ok('Z: no other section has the link', await page.locator('.ai-link').count() === 5);
  // a tick is saved, and stays off the sums
  await page.evaluate(() => { selectDomain(6); });
  await page.locator('.obj[data-obj="ai_risk"] input').check();
  ok('Z: a tick is saved and changes no percentage', await page.evaluate(() => state.objectives.ai_risk === true && overallPct() === 0));
  await ctx.close();
});
await part(async () => { // no reading calls a draft final, and every source is the final edition
  const mods = ['ai-attacks', 'ai-data-and-output', 'ai-agents', 'ai-offense-defense', 'ai-risk-management'].map(f => JSON.parse(readFileSync(ROOT + 'modules/' + f + '.arc-module.json', 'utf8')));
  const text = mods.map(m => m.content.reading_markdown).join('\n'), risk = mods[4].content.reading_markdown;
  ok('Z sources: the risk reading names AI RMF 1.0 and says that the newer version is a draft', /AI RMF 1\.0/.test(risk) && /newer version exists as a draft, so this lesson uses 1\.0/.test(risk));
  ok('Z sources: no reading names a draft document', !/2\.0|SI RMF|2400-102/.test(text), text.match(/.{20}(2\.0|SI RMF|2400-102).{20}/)?.[0]);
  ok('Z sources: NIST\'s framework is called voluntary, never a law', /\*\*voluntary\*\*/.test(risk) && /isn't a law/.test(risk));
  ok('Z sources: nobody is taught to spot a fake by its flaws', /Don't build your defense on that/.test(mods[3].content.reading_markdown));
});

/* ══ U. The Security+ Topics section (v1.17.0) ══════════════════════════════ */
const SP = LAYOUT.secplus[1].split(' '), SP_TERMS = ['virus', 'worm', 'trojan', 'logicbomb', 'rootkit', 'spyware', 'keylogger', 'fileless', 'botnet', 'spoofing', 'csrf', 'directorytraversal', 'bufferoverflow', 'credentialstuffing', 'mfafatigue', 'sessionhijacking', 'ioc', 'privilegeescalation',
  'quishing', 'wateringhole', 'supplychainattack', 'lotl', 'zeroday', 'shadowit', 'racecondition', 'vmescape', 'sideloading', 'allowlist', 'sandbox', 'edr', 'mdm', 'dot1x', 'tacacs', 'captiveportal', 'spf', 'dkim', 'dmarc', 'honeypot', 'honeytoken',
  'syslog', 'snmp', 'flowrecord', 'packetcapture', 'portmirroring', 'monitoringagent', 'scap', 'metadata', 'threathunting', 'volatiledata', 'forensicimage', 'writeblocker', 'chainofcustody', 'legalhold', 'ediscovery', 'rootcause',
  'cve', 'cvss', 'kev', 'compensatingcontrol', 'vdp', 'bugbounty', 'ldap', 'federation', 'identityprovider', 'saml', 'oidc', 'oauth', 'passkey', 'securitykey', 'simswapping', 'cicd', 'soar', 'api'];
const SPLUS = [...SP, 'd4_9', 'd4_7'];   // network access control and packet analysis are taught for Security+ too, but stay in Beyond the CC
await part(async () => { // readiness is the same, number for number, as in v1.16.0
  const { ctx: c0, page: p0 } = await open({ file: 'v116.html' }); const old = await p0.evaluate(() => Object.fromEntries(Object.entries(GLOSSARY).map(([k, g]) => [k, g.d]))); await c0.close();
  const mastered = l => Object.fromEntries(l.map(k => [k, true])), ccTerms = Object.keys(old);
  const quizzes = { d1: 100, governance: 90, iam: 100, netcloud: 90, secops: 100 }, drills = { ethicsjudge: true, phish: true, acl: true, subnet: true, ir: true };
  const fsm = Object.fromEntries(['malware', 'network-attacks', 'web-attacks', 'account-attacks', 'ways-in', 'weaknesses', 'device-protection', 'network-access-control', 'email-data-decoys', 'monitoring-tools', 'packet-analysis', 'records-and-hunting', 'evidence', 'scoring-findings', 'single-sign-on', 'passkeys', 'automation'].map(m => ['aegis.secplus.' + m, { state: 'MASTERED', gate_attempts: 1, cumulative_attempts: 1, consecutive_failures: 0, pacing_flag: false, repetitions: 5, lapses: 0, has_lapsed: false, previously_mastered: true, consolidation_until: null, interval_days: 70 }]));
  const extra = { domQuiz: { secplus: 100, beyond: 100 }, arc: { enabled: true, fsm, cards: {}, log: [] } };
  const PROFILES = {
    'an empty save': [{}, {}],
    'a full save': [{ objectives: ticks(CC), domQuiz: quizzes, drills, termsMastered: mastered(ccTerms) }, {}],
    'half the terms, two domains': [{ objectives: ticks(CC.slice(0, 13)), domQuiz: { d1: 80 }, termsMastered: mastered(ccTerms.slice(0, 45)) }, {}],
    'every Security+ topic, and nothing else': [{}, { objectives: ticks(SPLUS), termsMastered: mastered(SP_TERMS), ...extra }],
    'a full save with every Security+ topic': [{ objectives: ticks(CC), domQuiz: quizzes, drills, termsMastered: mastered(ccTerms) }, { objectives: ticks([...CC, ...SPLUS]), termsMastered: mastered([...ccTerms, ...SP_TERMS]), ...extra, domQuiz: { ...quizzes, secplus: 100, beyond: 100 } }],
  };
  const read = async (file, seed) => { const { ctx, page } = await open({ file, seed }); if (seed.arc) await page.waitForFunction(() => ARC.status === 'ready');
    const r = await page.evaluate(() => { render(); return { nums: [overallPct(), document.getElementById('ringPct').textContent, vocabPct(), DOMAINS.map(domainPct), document.querySelectorAll('#dashDomains .d-row').length, document.getElementById('progCards').textContent.match(/\d\/5/)[0]], n: Object.keys(state.objectives).length }; }); await ctx.close(); return r; };
  for (const [name, [base, more]] of Object.entries(PROFILES)) {
    const a = await read('v116.html', base), b = await read('index.html', { ...base, ...more });
    ok(`U ${name}: every readiness number is what v1.16.0 showed`, same(a.nums, b.nums), [a.nums, b.nums]);
    if (/^a full/.test(name)) ok(`U ${name}: it reads 100% (precondition)`, b.nums[0] === 100 && b.nums[2] === 100, b);
    if (more.objectives) ok(`U ${name}: the ticks are in the save (precondition)`, b.n >= 17, b.n);
  }
  const meters = async on => { const { ctx, page } = await open({ seed: { objectives: ticks(on ? SPLUS : []), arc: { enabled: true, fsm: { 'isc2.cc.d1.cia-triad': fsm['aegis.secplus.malware'], ...(on ? fsm : {}) }, cards: {}, log: [] } } }); await page.waitForFunction(() => ARC.status === 'ready');
    const t = await page.evaluate(() => { render(); return [...document.querySelectorAll('#view-dash *')].filter(e => !e.children.length && /^\d+\s*%$/.test(e.textContent.trim())).map(e => e.textContent.trim()); }); await ctx.close(); return t; };
  const [m0, m1] = [await meters(false), await meters(true)];
  ok('U meters: mastering every Security+ topic moves no percentage on the Command screen', m0.length > 6 && m0.some(x => x !== '0%') && same(m0, m1), [m0, m1]);
  // the words
  const { ctx, page } = await open();
  const old17 = await open({ file: 'v117.html', seed: { objectives: { d4_9: true, d4_8: true } } }), now18 = await open({ seed: { objectives: { d4_9: true, d4_8: true } } });
  const ticked = p => p.evaluate(() => [...document.querySelectorAll('#domPanels .obj input:checked')].map(i => i.closest('.obj').querySelector('span').textContent));
  const [t17, t18] = [await ticked(old17.page), await ticked(now18.page)];
  ok('U: a tick on network access control in an older save stays where it was', t17.length === 2 && t17.some(t => /Network Access Control|NAC|802\.1X/.test(t)) && same(t17, t18), [t17, t18]);
  await old17.ctx.close(); await now18.ctx.close();
  const seed18 = { objectives: { d4_7: true, sp_email_data: true, d1_0: true } }, old18 = await open({ file: 'v118.html', seed: seed18 }), now19 = await open({ seed: seed18 });
  const at18 = p => p.evaluate(() => [...document.querySelectorAll('#domPanels .obj input:checked')].map(i => [i.closest('.dom-panel').dataset.idx, i.closest('.obj').querySelector('span').textContent]));
  const [a18, a19] = [await at18(old18.page), await at18(now19.page)];
  ok('U: a tick on packet analysis in an older save stays where it was, in Beyond the CC', a18.length === 3 && a18.some(([i, t]) => i === '5' && /Packet analysis/.test(t)) && same(a18, a19), [a18, a19]);
  await old18.ctx.close(); await now19.ctx.close();
  const seed19 = { objectives: { sp_evidence: true, d4_7: true, d1_0: true } }, old19 = await open({ file: 'v119.html', seed: seed19 }), now20 = await open({ seed: seed19 });
  const [b19, b20] = [await at18(old19.page), await at18(now20.page)];
  ok('U: ticks in a v1.19.0 save stay where they were', b19.length === 3 && b19.some(([i, t]) => i === '7' && /Evidence/.test(t)) && same(b19, b20), [b19, b20]);
  await old19.ctx.close(); await now20.ctx.close();
  // the headings (v1.19.0, the fourth since v1.20.0): only here, each above the topics that belong to it
  const heads = () => page.evaluate(() => [...document.querySelectorAll('.dom-panel')].map(p => [...p.querySelectorAll('.obj-list > li')].map(li => li.classList.contains('hidden') ? null : li.classList.contains('obj-group') ? '# ' + li.textContent : li.querySelector('.obj').dataset.obj).filter(Boolean)));
  const all = await heads();
  ok('U headings: four, each above its own topics', same(all[7], ['# Attacks and weaknesses', ...SP.slice(0, 6), '# Protection', ...SP.slice(6, 8), '# Watching and investigating', ...SP.slice(8, 11), '# Fixing, signing in and automating', ...SP.slice(11)]), all[7]);
  ok('U headings: no other tab has one', all.filter((p, i) => i !== 7).every(p => p.length > 0 && !p.some(x => x.startsWith('#'))));
  await page.evaluate(() => { selectDomain(7); document.querySelector('.lvl-chip[data-lvl="b"]').click(); });
  const beg = (await heads())[7];
  ok('U headings: a filter hides the headings that have no topic left', same(beg, ['# Attacks and weaknesses', 'sp_malware', 'sp_ways_in']) && await page.locator('#domPanels .dom-panel.active .obj-group:visible').count() === 1, beg);
  await page.evaluate(() => document.querySelector('.lvl-chip[data-lvl="all"]').click());
  ok('U headings: … and showing everything brings them back', same((await heads())[7], all[7]));
  const s = await page.evaluate(() => { selectDomain(7); const p = document.querySelector('.dom-panel.active'); return { tab: document.querySelector('.dom-tab.active').textContent, text: p.textContent }; });
  ok('U: the section says that it does not count, that CC learners can skip it, and that it is not enough', /do not count toward your CC readiness\. If you study only for the CC, you can skip them\./.test(s.text) && /do not cover that exam by themselves/.test(s.text) && /It does not count toward readiness/.test(s.text) && /Security\+ Topics/.test(s.tab) && /NOT ON THE CC OUTLINE/.test(s.tab), s);
  ok('U: … and never calls itself a domain', !/Domain \d/.test(s.text) && !/Pass this domain/.test(s.text));
  const g = await page.evaluate(() => Object.fromEntries(Object.entries(GLOSSARY).map(([k, x]) => { openTerm(k); const t = document.getElementById('termContent').textContent; closeTerm(); return [k, [x.d, t]]; })));
  ok('U glossary: 73 new terms, all in this section', same(Object.keys(g).filter(k => !(k in old)).sort(), [...SP_TERMS].sort()) && SP_TERMS.every(k => g[k][0] === 'secplus'), Object.keys(g).filter(k => !(k in old)));
  ok('U glossary: none is labelled as on the CC exam', SP_TERMS.every(k => /Not on the ISC2 CC exam outline\. Useful for Security\+ SY0-801\./.test(g[k][1]) && !/, on the ISC2 CC exam/.test(g[k][1])));
  ok('U glossary: every older term stays in its section', ccTerms.length === 113 && ccTerms.every(k => g[k][0] === old[k]), ccTerms.filter(k => g[k]?.[0] !== old[k]));
  // quiz questions and glossary entries go into the page as raw HTML, so no attack text may be markup
  const raw = await page.evaluate(() => JSON.stringify([QUIZ, GLOSSARY]).match(/<(?!\/?(b|i|br|code)\b)[a-z!\/][^>]{0,30}/gi) || []);
  ok('U: no question or glossary entry holds a tag other than plain formatting', raw.length === 0, raw);
  await page.evaluate(() => { selectDomain(7); }); await page.locator('.obj[data-obj="sp_malware"] input').check();
  ok('U: a tick is saved and changes no percentage', await page.evaluate(() => state.objectives.sp_malware === true && overallPct() === 0));
  await ctx.close();
});

/* ══ V. The Security+ SY0-801 map (v1.16.0) ═════════════════════════════════ */
/* Reviewed levels, typed out here so the test does not take them from the app. */
const M801 = { Mostly: '1.1 2.5 2.6 4.2 4.3 4.4 4.5 4.8', Partly: '1.3 2.1 2.2 2.3 2.4 3.1 3.2 3.4 4.1 4.6 4.7 5.1 5.2', Little: '1.2 3.3 5.3 5.4 5.5 5.6' };
const COUNT801 = { 1: 3, 2: 6, 3: 4, 4: 8, 5: 6 };
const openMap = async page => { await page.evaluate(() => switchView('certs')); await page.locator('.secmap-open').click(); };
await part(async () => { // the content
  const { ctx, page } = await open();
  ok('V: only the Security+ card has the button', await page.evaluate(() => [...document.querySelectorAll('.secmap-open')].map(b => b.closest('.cert').querySelector('h4').textContent).join()) === 'CompTIA Security+');
  ok('V: the map starts closed (precondition)', !await page.locator('#secmapOverlay').isVisible());
  await openMap(page);
  ok('V: the button opens the map, and focus moves into it', await page.evaluate(() => document.getElementById('secmapOverlay').classList.contains('show') && document.activeElement.id === 'secmapClose'));
  const rows = await page.evaluate(() => [...document.querySelectorAll('.sm-row')].map(r => ({ id: r.dataset.obj801, shown: r.querySelector('.sm-id').textContent, dom: r.closest('.sm-dom').querySelector('h4').textContent[0], name: r.querySelector('.sm-head b').textContent, level: r.querySelector('.sm-lvl').textContent, miss: r.querySelector('.sm-miss').innerText, topics: [...r.querySelectorAll('[data-topic]')].map(b => [b.dataset.topic, b.textContent]) })));
  const want = Object.entries(COUNT801).flatMap(([d, n]) => Array.from({ length: n }, (_, i) => `${d}.${i + 1}`));
  ok('V: all 27 objectives, once each and in order', same(rows.map(r => r.shown), want), rows.map(r => r.shown));
  ok('V: each stands under its own exam domain', rows.length === 27 && rows.every(r => r.dom === r.id[0]));
  for (const [level, ids] of Object.entries(M801)) ok(`V: rated ${level} exactly as reviewed`, same(rows.filter(r => r.level === level).map(r => r.id), ids.split(' ')), rows.filter(r => r.level === level).map(r => r.id));
  ok('V: every objective has a name, a topic and a visible missing line', rows.length === 27 && rows.every(r => r.name.length > 5 && r.topics.length && /^Missing: \S.{8,}\.$/.test(r.miss)), rows.filter(r => !/^Missing: \S.{8,}\.$/.test(r.miss)));
  ok('V: the Security+ topics stand under the objectives they teach', same(Object.fromEntries(rows.map(r => [r.id, r.topics.map(t => t[0]).filter(k => k.startsWith('sp_') || k === 'd4_9' || k === 'd4_7').join(' ')]).filter(x => x[1])), { 2.1: 'sp_scoring', 2.3: 'sp_account_attacks sp_ways_in sp_web_attacks', 2.4: 'sp_web_attacks sp_weaknesses', 2.5: 'sp_malware sp_network_attacks sp_web_attacks sp_account_attacks sp_ways_in sp_records', 2.6: 'sp_account_attacks', 3.2: 'd4_9', 3.3: 'sp_email_data', 4.1: 'sp_web_attacks sp_devices sp_email_data d4_9', 4.3: 'sp_scoring', 4.4: 'sp_monitoring sp_records d4_7 sp_devices sp_email_data', 4.5: 'sp_account_attacks sp_single_signon sp_passkeys', 4.6: 'sp_automation', 4.7: 'sp_records sp_evidence', 4.8: 'sp_monitoring sp_records sp_evidence d4_7', 5.3: 'sp_ways_in', 5.6: 'sp_ways_in sp_devices' }));
  const bad = await page.evaluate(() => SECPLUS_MAP.flatMap(o => o.topics.filter((k, i) => !areaOfTopic(k) || !(LESSONS[k] || ARC_OBJECTIVE_MAP[k]) || o.topics.indexOf(k) !== i).map(k => o.id + ' ' + k)));
  ok('V: every topic exists, is listed once, and has a lesson or a reading', bad.length === 0, bad);
  ok('V: topic names are short and never a key', rows.every(r => r.topics.every(([k, t]) => t.length > 4 && t.length < 60 && !t.includes(k))), rows.flatMap(r => r.topics.map(t => t[1])).filter(t => t.length >= 60 || t.length <= 4));
  const text = await page.locator('#secmapContent').innerText();
  ok('V: it says that AEGIS is not enough, what was checked and when', /It is not enough for that exam by itself/.test(text) && /version 2\.0 of the objectives, 27 December 2026/.test(text));
  const sums = await page.evaluate(() => [...document.querySelectorAll('.sm-sum')].map(x => x.textContent));
  ok('V: each domain gives its weight and its counts', same(sums, ['16% of the exam · 1 mostly · 1 partly · 1 little', '24% of the exam · 2 mostly · 4 partly', '19% of the exam · 3 partly · 1 little', '27% of the exam · 5 mostly · 3 partly', '14% of the exam · 2 partly · 4 little']), sums);
  ok('V: no total and no percentage of coverage', (text.match(/\d+%/g) || []).length === 5 && !/readiness/i.test(text));
  ok('V: the link goes to CompTIA\'s V8 page', /\/security\/v8\/$/.test(await page.locator('#secmapContent a').getAttribute('href')));
  // closing
  await page.keyboard.press('Escape');
  ok('V: Escape closes it, and focus goes back to the button', await page.evaluate(() => !document.getElementById('secmapOverlay').classList.contains('show') && document.activeElement.classList.contains('secmap-open') && document.body.style.overflow === ''));
  for (const id of ['secmapClose', 'secmapDone']) { await openMap(page); await page.locator('#' + id).click(); ok(`V: ${id} closes it`, !await page.locator('#secmapOverlay').isVisible()); }
  // links, by keyboard once, then each one
  await page.evaluate(() => switchView('certs')); await page.locator('.secmap-open').focus(); await page.keyboard.press('Enter');
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  ok('V: the keyboard alone reaches the first topic', await page.evaluate(() => document.getElementById('view-domains').classList.contains('active') && document.activeElement.closest('.obj')?.dataset.obj === SECPLUS_MAP[0].topics[0]));
  const keys = [...new Set(rows.flatMap(r => r.topics.map(t => t[0])))], wrong = [];
  for (const k of keys) {
    const at = await page.evaluate(k => { switchView('certs'); document.querySelector('.secmap-open').click(); document.querySelector(`#secmapContent [data-topic="${k}"]`).click();
      const li = document.querySelector('#domPanels li.found'), r = li?.getBoundingClientRect();
      return !document.getElementById('secmapOverlay').classList.contains('show') && document.querySelectorAll('li.found').length === 1 && li.querySelector('.obj').dataset.obj === k && !!li.closest('.dom-panel.active') && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && document.body.style.overflow === ''; }, k);
    if (!at) wrong.push(k);
  }
  ok('V: every topic link opens that topic, in view', keys.length > 30 && wrong.length === 0, wrong);
  await page.evaluate(() => { selectDomain(0); document.querySelector('.lvl-chip[data-lvl="a"]').click(); });
  ok('V: a level filter hides the topic (precondition)', await page.evaluate(() => document.querySelector('.obj[data-obj="d1_0"]').closest('li').classList.contains('hidden')));
  await openMap(page); await page.locator('#secmapContent [data-topic="d1_0"]').first().click();
  ok('V: a link still reaches a topic that the level filter had hidden', await page.locator('.obj[data-obj="d1_0"]').isVisible());
  ok('V: with ARC off no topic shows an ARC state', await page.evaluate(() => { openSecmap(); return document.querySelectorAll('.sm-topics small').length; }) === 0);
  await ctx.close();
});
await part(async () => { // ARC on: states show, and nothing is written
  const { ctx, page } = await open({ seed: { arc: { enabled: true, fsm: {}, cards: {}, log: [] } } });
  await page.waitForFunction(() => !!arcLive());
  const st = await page.evaluate(() => { const f = arcCfg().fsm, put = (k, s) => { const id = ARC_OBJECTIVE_MAP[k]; f[id] = { ...(f[id] || {}), state: s }; };
    put('d5_4', 'MASTERED'); put('d5_0', 'PHASE_4_REVIEW'); put('d5_3', 'PHASE_1_READING'); openSecmap();
    const t = k => document.querySelector(`#secmapContent [data-topic="${k}"]`).textContent; return [t('d5_4'), t('d5_0'), t('d5_3'), t('d2_0')]; });
  ok('V: with ARC on, a topic shows where it stands', /✓ Mastered$/.test(st[0]) && /In review$/.test(st[1]) && /Started$/.test(st[2]) && !/Mastered|review|Started/.test(st[3]), st);
  await page.evaluate(() => closeSecmap());
  await ctx.setOffline(true);   // the map needs no connection
  await openMap(page); await page.locator('#secmapContent [data-topic="ai_risk"]').click();
  ok('V: with ARC on and no connection, a link opens the right topic', await page.evaluate(() => document.querySelector('li.found .obj').dataset.obj === 'ai_risk' && document.querySelector('.dom-panel.active h3').textContent === 'AI Security'));
  await ctx.close();
});
await part(async () => { // no number moves, and the save is untouched
  const nums = page => page.evaluate(() => ({ all: overallPct(), voc: vocabPct(), doms: AREAS.slice(0, 7).map(a => domainPct(a)), d1: arcDomain1ModuleIds() }));
  const full = { objectives: Object.fromEntries(Object.values(LAYOUT).flat().map(k => [k, true])), termsMastered: { cia: true, llm: true, vpn: true }, lastSeenVersion: '1.15.0' };
  for (const [name, seed] of [['empty', {}], ['full', full]]) {
    const a = await open({ file: 'v115.html', seed }), b = await open({ seed });
    const [x, y] = [await nums(a.page), await nums(b.page)];
    ok(`V ${name} save: every readiness number is as in v1.15.0`, same(x, y), [x, y]);
    const before = await b.page.evaluate(() => localStorage.getItem('aegis.state.v1'));
    await openMap(b.page); await b.page.locator('#secmapContent [data-topic="d5_4"]').first().click();
    ok(`V ${name} save: using the map writes nothing`, await b.page.evaluate(() => localStorage.getItem('aegis.state.v1')) === before && same(await nums(b.page), y));
    await a.ctx.close(); await b.ctx.close();
  }
  const readme = readFileSync(ROOT + 'README.md', 'utf8');
  ok('V: the README gives the same result, and the old "not checked" line is gone', /it covers 8 mostly,\s+13 partly and 6 only a little/.test(readme) && !/not yet been checked/.test(readme));
});
for (const width of [300, 320, 360, 390, 1280]) await part(async () => {
  const { ctx, page } = await open({ width });
  await page.evaluate(() => switchView('certs'));
  const b = await page.evaluate(() => { const b = document.querySelector('.secmap-open').getBoundingClientRect(), c = document.querySelector('.secmap-open').closest('.cert').getBoundingClientRect(); return b.height > 20 && b.left >= c.left && b.right <= c.right; });
  ok(`V @${width}: the button fits its card`, b);
  await openMap(page);
  const m = await page.evaluate(() => { const o = document.querySelector('#secmapOverlay'), c = document.getElementById('secmapContent').getBoundingClientRect(), vw = document.documentElement.clientWidth;
    const hit = (a, b) => a.right > b.left + .5 && a.left < b.right - .5 && a.bottom > b.top + .5 && a.top < b.bottom - .5, x = document.getElementById('secmapClose').getBoundingClientRect();
    const all = [...document.querySelectorAll('#secmapContent *')];
    return { scroll: o.scrollWidth <= o.clientWidth, out: all.filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > Math.min(vw, c.right) + .5 || r.left < c.left - .5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'); }).map(e => e.className || e.tagName).slice(0, 5),
      close: hit(document.getElementById('secmapTitle').getBoundingClientRect(), { left: x.left, right: x.right, top: x.top, bottom: x.bottom }) && document.getElementById('secmapTitle').scrollWidth > x.left, tap: Math.min(...[...document.querySelectorAll('.sm-topics button')].map(e => e.getBoundingClientRect().height)),
      name: Math.min(...[...document.querySelectorAll('.sm-head b')].map(e => e.getBoundingClientRect().width)) }; });
  ok(`V @${width}: the map stays on the screen and is readable`, m.scroll && m.out.length === 0 && !m.close && m.tap >= 24 && m.name > 80, m);
  await ctx.close();
});

/* ══ W. Phone widths ════════════════════════════════════════════════════════ */
for (const width of [300, 320, 360, 390, 1280]) await part(async () => {
  const { ctx, page } = await open({ width });
  for (let i = 0; i < 8; i++) {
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
});

await browser.close(); server.close();
ok('no page errors', errors.length === 0, errors.join(' | '));
console.log('\nExam outline of 1 Sep 2026');
console.log('─'.repeat(58));
console.log(`  ${pass} checks passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('  PASS\n');
