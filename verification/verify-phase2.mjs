/**
 * Phases 2 and 3 — the ARC modules in Domains 2-5. v1.8.0: five pilots, each
 * gated by a Range trainer. v1.10.0: seven topics that had no lesson (§P1, §P10).
 * v1.12.0: eight exam topics that were missing (§P1, §P10).
 * v1.14.0: the nine networking topics (§P1, §P10).
 * v1.15.0: the five AI Security topics (§P1, §P10). One of them waits for two topics.
 * Functional suite; the width sweep for the same gates lives in
 * verify-mobile-ui.mjs §6.
 *
 * House rules (same as verify-step-a.mjs):
 *   - Every assertion must FAIL when the thing it names is removed — each has a
 *     fault in fault-inject.mjs (P*).
 *   - Prove the precondition first.
 *   - Two submissions, not one: a wrong answer must fail AND a right one pass,
 *     both entered through the real DOM and scored from what is on screen.
 *   - Read results in the same task as the action when the browser can race you.
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = process.env.APP_ROOT || import.meta.dirname + '/../';
const REPO = join(import.meta.dirname, '..');
const PORT = Number(process.env.PORT_BASE || 8831);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };

// The last release before Phase 2 — the "ARC off is identical" reference.
const V171_COMMIT = '00f6414';
let V171 = null;
try { V171 = execFileSync('git', ['-C', REPO, 'show', `${V171_COMMIT}:index.html`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}

const server = createServer((req, res) => {
  const n = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  if (n === 'v171.html' && V171) { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(V171); }
  let b; try { b = readFileSync(ROOT + n); } catch { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': TYPES[n.slice(n.lastIndexOf('.'))] || 'application/octet-stream' });
  res.end(b);
}).listen(PORT);
const BASE = `http://127.0.0.1:${PORT}/`;

let pass = 0, fail = 0; const fails = [];
const ok = (n, c, d) => { if (c) pass++; else { fail++; fails.push(n + (d ? ` — ${d}` : '')); if (process.env.FAULT_FAST) console.log('  ✗ ' + fails.at(-1)); } };
const tap = async (page, sel, name) => {
  const loc = page.locator(sel);
  const n = await loc.count() && await loc.first().isVisible() && await loc.first().isEnabled();
  ok(`${name} — control ${sel} is there to press`, !!n);
  if (n) await loc.first().click();
  return !!n;
};

const P2 = {
  ir: 'isc2.cc.d2.incident-response', lp: 'isc2.cc.d3.least-privilege', sub: 'isc2.cc.d4.subnetting',
  sa: 'isc2.cc.d5.security-awareness', log: 'isc2.cc.d5.logging-monitoring',
};
// v1.10.0. A module may name one other prerequisite besides the root.
const KEYS3 = { d2_4: 'isc2.cc.d2.triage-escalation', d2_5: 'isc2.cc.d2.rto-rpo', d3_3: 'isc2.cc.d3.separation-of-duties',
  d3_4: 'isc2.cc.d3.privileged-accounts', d3_5: 'isc2.cc.d3.access-models', d5_3: 'isc2.cc.d5.system-hardening', d5_4: 'isc2.cc.d5.encryption-fundamentals' };
// v1.12.0: exam topics that were missing.
const KEYS4 = { cc_grc: 'isc2.cc.grc-planning', cc_metrics: 'isc2.cc.measuring-effectiveness', cc_identity_lifecycle: 'isc2.cc.identity-lifecycle',
  cc_cloud_models: 'isc2.cc.cloud-models', cc_shared_responsibility: 'isc2.cc.shared-responsibility', cc_threat_intel: 'isc2.cc.threat-actors-intelligence',
  cc_security_testing: 'isc2.cc.security-testing', cc_asset_lifecycle: 'isc2.cc.asset-lifecycle' };
// v1.13.0: topics that had only a plain lesson.
const KEYS5 = { d2_0: 'isc2.cc.business-continuity', d2_1: 'isc2.cc.disaster-recovery', d2_2: 'isc2.cc.backups',
  d3_0: 'isc2.cc.subjects-objects', d3_2: 'isc2.cc.physical-logical-access', d5_0: 'isc2.cc.data-handling' };
// v1.14.0: the networking topics.
const KEYS6 = { d4_0: 'isc2.cc.osi-model', d4_2: 'isc2.cc.core-protocols', d4_3: 'isc2.cc.network-hardware', d4_5: 'isc2.cc.firewalls-segmentation', d4_6: 'isc2.cc.vpns',
  d4_11: 'isc2.cc.zero-trust', cc_wireless: 'isc2.cc.wireless-security', cc_embedded: 'isc2.cc.embedded-systems', cc_defense_in_depth: 'isc2.cc.defense-in-depth' };
// v1.15.0: AI Security. Not on the CC outline, so nothing here counts toward readiness (verify-outline.mjs, section Z).
const KEYS7 = { ai_attacks: 'aegis.ai.attacks', ai_data_output: 'aegis.ai.data-and-output', ai_agents: 'aegis.ai.agents',
  ai_offense_defense: 'aegis.ai.offense-and-defense', ai_risk: 'aegis.ai.risk-management' };
// v1.17.0: Security+ Topics. Not on the CC outline either (verify-outline.mjs, section U).
const KEYS8 = { sp_malware: 'aegis.secplus.malware', sp_network_attacks: 'aegis.secplus.network-attacks', sp_web_attacks: 'aegis.secplus.web-attacks', sp_account_attacks: 'aegis.secplus.account-attacks' };
/* v1.18.0: the other five. Network access control stands in Beyond the CC. */
const KEYS9 = { sp_ways_in: 'aegis.secplus.ways-in', sp_weaknesses: 'aegis.secplus.weaknesses', sp_devices: 'aegis.secplus.device-protection', d4_9: 'aegis.secplus.network-access-control', sp_email_data: 'aegis.secplus.email-data-decoys' };
/* v1.19.0: watching and investigating. Packet analysis stands in Beyond the CC. */
const KEYS10 = { sp_monitoring: 'aegis.secplus.monitoring-tools', sp_records: 'aegis.secplus.records-and-hunting', sp_evidence: 'aegis.secplus.evidence', d4_7: 'aegis.secplus.packet-analysis' };
/* v1.20.0: fixing, signing in and automating */
const KEYS11 = { sp_scoring: 'aegis.secplus.scoring-findings', sp_single_signon: 'aegis.secplus.single-sign-on', sp_passkeys: 'aegis.secplus.passkeys', sp_automation: 'aegis.secplus.automation' };
const LATER = { ...KEYS3, ...KEYS4, ...KEYS5, ...KEYS6, ...KEYS7, ...KEYS8, ...KEYS9, ...KEYS10, ...KEYS11 };
const NEEDS = { d2_4: P2.ir, d3_4: P2.lp, cc_grc: 'isc2.cc.d1.governance', cc_metrics: 'isc2.cc.d1.risk-lifecycle', cc_identity_lifecycle: P2.lp,
  cc_shared_responsibility: KEYS4.cc_cloud_models, cc_asset_lifecycle: KEYS3.d5_3, d2_1: KEYS3.d2_5, d3_2: 'isc2.cc.d1.control-types',
  d4_3: KEYS6.d4_0, d4_5: KEYS6.d4_2, d4_6: KEYS3.d5_4, d4_11: KEYS6.d4_5, cc_embedded: KEYS6.d4_5, cc_defense_in_depth: 'isc2.cc.d1.control-types',
  ai_attacks: 'isc2.cc.d1.cia-triad', ai_data_output: 'isc2.cc.d1.cia-triad',
  ai_agents: [P2.lp, KEYS7.ai_attacks], ai_offense_defense: P2.sa, ai_risk: 'isc2.cc.d1.risk-lifecycle',
  sp_malware: 'isc2.cc.d1.cia-triad', sp_network_attacks: KEYS6.d4_2, sp_web_attacks: KEYS6.d4_2, sp_account_attacks: P2.log,
  sp_ways_in: P2.sa, sp_weaknesses: KEYS3.d5_3, sp_devices: [KEYS3.d5_3, KEYS8.sp_malware], d4_9: ['isc2.cc.network-hardware', KEYS6.cc_wireless], sp_email_data: [P2.sa, 'isc2.cc.data-handling'],
  sp_monitoring: P2.log, sp_records: [KEYS10.sp_monitoring, 'isc2.cc.d2.triage-escalation'], sp_evidence: P2.ir, d4_7: [KEYS6.d4_2, KEYS3.d5_4],
  sp_scoring: ['isc2.cc.security-testing', 'isc2.cc.d5.system-hardening'], sp_single_signon: 'isc2.cc.identity-lifecycle', sp_passkeys: 'aegis.secplus.account-attacks', sp_automation: ['isc2.cc.d5.system-hardening', P2.ir] };
const needsOf = key => [].concat(NEEDS[key] || []);
const D1 = ['isc2.cc.d1.cia-triad', 'isc2.cc.d1.authn-nonrep-privacy', 'isc2.cc.d1.control-types',
  'isc2.cc.d1.code-of-ethics', 'isc2.cc.d1.risk-lifecycle', 'isc2.cc.d1.governance'];
const KEYS = { d2_3: P2.ir, d3_1: P2.lp, d4_1: P2.sub, d5_1: P2.sa, d5_2: P2.log };

const browser = await chromium.launch();
const errors = [];

async function open({ width = 390, height = 844, file = 'index.html' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(() => {
    try { if (!sessionStorage.getItem('__seeded')) { localStorage.setItem('aegis.state.v1', JSON.stringify({ lastSeenVersion: '__returning__' })); sessionStorage.setItem('__seeded', '1'); } } catch {}
  });
  ctx.setDefaultTimeout(5000);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + file);
  await page.evaluate(() => { state.lastSeenVersion = APP_VERSION; closeWhatsNew(); state.lastWelcomeSeen = today(); save(); });
  return { ctx, page };
}
const arcOn = page => page.evaluate(async () => { arcCfg().enabled = true; save(); await loadArcCorpus(); syncArcButtons(); render(); });
/* FSM states from the engine's own initialState(); the CIA root is mastered so
   every Phase 2 module's only prerequisite is met. */
const setup = (page, cfg = {}) => page.evaluate(cfg => {
  const a = arcCfg(); a.fsm = {}; a.cards = {}; a.log = [];
  const fsm = { 'isc2.cc.d1.cia-triad': 'MASTERED', ...(cfg.fsm || {}) };
  for (const [id, st] of Object.entries(fsm)) if (st) a.fsm[id] = { ...ARC.engine.initialState('LOCKED'), state: st, ...((cfg.extra || {})[id] || {}) };
  const now = Date.now();
  for (const [id, hrs] of Object.entries(cfg.overdueH || {})) { const c = fsrsNew(new Date()); c.due = new Date(now - hrs * 3600e3).toISOString(); a.cards[id] = c; }
  if (cfg.objectives) state.objectives = cfg.objectives;
  if ('lastWelcomeSeen' in cfg) state.lastWelcomeSeen = cfg.lastWelcomeSeen;
  if (cfg.drills) state.drills = cfg.drills;
  save(); render();
}, cfg);
const st = (page, id) => page.evaluate(id => arcCfg().fsm[id]?.state, id);
const resultText = page => page.evaluate(() => document.querySelector('#arcContent .scn-feedback')?.innerText || '');
const spec = (page, id, which = 'gate') => page.evaluate(([id, w]) => {
  const m = arcModule(id); return w === 'gate' ? m.gate : m.drills.find(d => d.interval_tier === w);
}, [id, which]);

/* ---- drive any widget through the real DOM ---- */
async function fill(page, sp, answer) {
  const vp = sp.validation_payload, met = vp.accuracy_metric;
  if (met === 'bucket_assignment') {
    // answer: {itemText: bucket}; items not in answer are left unclassified
    const rows = page.locator('#arcWidget .arc-item');
    const n = await rows.count();
    for (let i = 0; i < n; i++) {
      const txt = (await rows.nth(i).locator('.ai-txt').innerText()).trim();
      if (answer[txt] && await rows.nth(i).locator('select').count()) await rows.nth(i).locator('select').selectOption(answer[txt]);
    }
  } else if (met === 'kendall_tau') {
    // click-sort with the ↑ buttons until the on-screen order equals `answer`
    for (let t = 0; t < answer.length; t++) {
      for (let guard = 0; guard < 10; guard++) {
        const order = await page.$$eval('#arcWidget .arc-order li > span:first-child', xs => xs.map(x => x.textContent));
        const at = order.indexOf(answer[t]);
        if (at <= t) break;
        const b = page.locator(`#arcWidget [data-mv="${at}:-1"]`);
        if (!(await b.count())) { ok('fill: reorder control present', false, `no ↑ at ${at}`); return; }
        await b.click();
      }
    }
  } else if (met === 'set_f1') {
    for (const v of answer) { const c = page.locator(`#arcWidget [data-pick="${v.replace(/"/g, '\\"')}"]`); if (await c.count()) await c.check(); else ok('fill: option present', false, v); }
  } else if (met === 'correct_slot_ratio') {
    for (let i = 0; i < answer.length; i++) { const f = page.locator(`#arcWidget .arc-in[data-slot="${i}"]`); if (await f.count()) await f.fill(answer[i]); else ok('fill: slot present', false, String(i)); }
  } else if (met === 'keyword_density') {
    await page.fill('#arcWidget .arc-free', answer);
  }
}
const perfect = sp => {
  const vp = sp.validation_payload;
  switch (vp.accuracy_metric) {
    case 'bucket_assignment': return Object.fromEntries(Object.entries(vp.buckets).flatMap(([b, xs]) => xs.map(x => [x, b])));
    case 'kendall_tau': return vp.correct.slice();
    case 'set_f1': return vp.correct_set.slice();
    case 'correct_slot_ratio': return vp.accept.map(a => a[0]);
    default: return vp.required_keywords.join(' ');
  }
};
const wrong = sp => {
  const vp = sp.validation_payload;
  switch (vp.accuracy_metric) {
    case 'bucket_assignment': { const names = Object.keys(vp.buckets);   // every item in the next bucket over
      return Object.fromEntries(Object.entries(vp.buckets).flatMap(([b, xs]) => xs.map(x => [x, names[(names.indexOf(b) + 1) % names.length]]))); }
    case 'kendall_tau': return vp.correct.slice().reverse();
    case 'set_f1': return vp.distractors.slice();
    case 'correct_slot_ratio': return vp.accept.map(() => '0.0.0.0');
    default: return 'nothing relevant at all written in this answer box';
  }
};
async function submitGate(page, answer, { conf = 3, hint = false } = {}) {
  const sp = await page.evaluate(() => ARC_UI.module.gate);
  await fill(page, sp, answer);
  if (hint) await tap(page, '#arcHint', 'reveal a hint');
  if (!(await tap(page, `#arcConf [data-conf="${conf}"]`, 'record confidence'))) return { enabled: false, text: await resultText(page), screen: await page.locator('#arcContent').innerText() };
  const enabled = await page.locator('#arcSubmit').isEnabled();
  if (enabled) await page.click('#arcSubmit');
  return { enabled, text: await resultText(page), screen: await page.locator('#arcContent').innerText() };
}
const cont = async page => { if (!await tap(page, '#arcNext', 'Continue after a result')) console.log('    [debug] no Continue:', (await page.locator('#arcContent').innerText()).slice(0, 400)); };

/* ══ P0. Corpus: every module loads, every Domain 2-5 key is mapped ════════ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  const c = await page.evaluate(() => ({ status: ARC.status, ids: ARC.modules.map(m => m.id), dropped: ARC.dropped,
    map: ARC_OBJECTIVE_MAP, all: arcAllModuleIds(), d1: arcDomain1ModuleIds(),
    corpus: ARC.engine.validateCorpus ? ARC.engine.validateCorpus(ARC.modules) : null }));
  ok('P0: corpus ready, nothing dropped', c.status === 'ready' && !c.dropped.length, JSON.stringify(c.dropped));
  for (const [k, id] of Object.entries({ ...KEYS, ...LATER })) {
    ok(`P0: ${k} maps to ${id}`, c.map[k] === id, c.map[k]);
    ok(`P0: ${id} loaded`, c.ids.includes(id));
  }
  ok('P0: arcAllModuleIds sees all 63', c.all.length === 63 && c.ids.length === 63, String(c.all.length));
  ok('P0: arcDomain1ModuleIds is exactly the six D1 modules', JSON.stringify(c.d1) === JSON.stringify(D1), JSON.stringify(c.d1));
  const btns = await page.$$eval('#domPanels .arc-btn', bs => bs.map(b => b.dataset.arc));
  for (const id of Object.values({ ...KEYS, ...LATER })) ok(`P0: ARC button rendered for ${id}`, btns.includes(id));
  ok('P0: corpus DAG valid (validateCorpus)', Array.isArray(c.corpus) && c.corpus.length === 0, JSON.stringify(c.corpus));
  await ctx.close();
}

/* ══ P0b. A Phase 2 module whose prerequisite cannot resolve must not load ══ */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  // serve d3-01 with a prerequisite that has no module (the V11 trap the brief names)
  await page.route('**/modules/d3-01-least-privilege.arc-module.json', async route => {
    const m = JSON.parse(readFileSync(ROOT + 'modules/d3-01-least-privilege.arc-module.json', 'utf8'));
    m.prerequisites = ['isc2.cc.d3.subjects-objects'];
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
  });
  await page.goto(BASE + 'index.html');
  await page.evaluate(() => { state.lastSeenVersion = APP_VERSION; closeWhatsNew(); });
  await arcOn(page);
  const r = await page.evaluate(id => ({ loaded: !!arcModule(id), dropped: ARC.dropped.map(d => d.id + ': ' + d.why), status: ARC.status,
    corpus: ARC.engine.validateCorpus(ARC.modules), btn: document.querySelector(`#domPanels [data-arc="${id}"]`)?.textContent }), P2.lp);
  ok('P0b: a module with an unresolvable prerequisite is not loaded', r.loaded === false, JSON.stringify(r));
  ok('P0b: … it is reported as dropped, naming the prerequisite', r.dropped.some(d => /least-privilege.*subjects-objects/.test(d)), JSON.stringify(r.dropped));
  ok('P0b: … the corpus that did load still validates (V11)', r.corpus.length === 0, JSON.stringify(r.corpus));
  ok('P0b: … its ARC button says unavailable instead of opening a dead end', r.btn === 'unavailable', String(r.btn));
  ok('P0b: … and the rest still load (degraded, not unavailable)', r.status === 'degraded');
  await ctx.close();
}

/* ══ P1. Each module, full loop through the real DOM, wrong then right ══════ */
for (const [key, id] of Object.entries({ ...KEYS, ...LATER })) {
  const { ctx, page } = await open();
  await arcOn(page);
  await setup(page, { fsm: Object.fromEntries(needsOf(key).map(n => [n, 'MASTERED'])) });
  const short = id.split('.').pop();
  // enter through the module's own ARC button on the Domains tab
  await page.evaluate(k => { switchView('domains'); selectDomain(AREAS.indexOf(areaOfTopic(k))); }, key);
  await tap(page, `#domPanels [data-arc="${id}"]`, `${short}: ARC button`);
  ok(`${short}: LOCKED with prerequisite met → Begin`, await st(page, id) === undefined || await st(page, id) === 'LOCKED');
  await tap(page, '#arcStatusGo', `${short}: Begin`);
  ok(`${short}: Phase 0 prequestion shown`, /guess first/i.test(await page.locator('#arcContent').innerText()) && await st(page, id) === 'PHASE_0_PREQUESTION', await st(page, id));
  await tap(page, '#arcPQ .choice', `${short}: answer prequestion`);
  ok(`${short}: the explanation comes before the reading`, await st(page, id) === 'PHASE_0_PREQUESTION' && await page.locator('#arcWhy').count() === 1 && await page.locator('#arcRead').count() === 0);
  await tap(page, '#arcGuessNext', `${short}: on to the reading`);
  ok(`${short}: Phase 1 reading`, await st(page, id) === 'PHASE_1_CHUNK');
  await tap(page, '#arcRead', `${short}: I've read it`);
  ok(`${short}: at the gate`, await st(page, id) === 'PHASE_2_GATE');
  const gate = await spec(page, id);
  // WRONG
  const w = await submitGate(page, wrong(gate));
  ok(`${short}: wrong submission is accepted for scoring`, w.enabled, w.text);
  ok(`${short}: wrong submission → "Not yet"`, /not yet/i.test(w.text), w.text);
  ok(`${short}: wrong submission leaves the module at the gate`, await st(page, id) === 'PHASE_2_GATE', await st(page, id));
  const wl = await page.evaluate(id => arcCfg().log.filter(e => e.module_id === id && e.site === 'gate').at(-1), id);
  ok(`${short}: wrong submission scored from the screen as failing`, wl && wl.passed === false, JSON.stringify(wl));
  await cont(page);
  // RIGHT
  const r = await submitGate(page, perfect(gate));
  // a cleared gate goes straight on to Phase 3 (no result screen in between)
  ok(`${short}: right submission → the Phase 3 screen`, /phase 3/i.test(r.screen) && !/not yet/i.test(r.screen), r.screen.slice(0, 200));
  ok(`${short}: right submission advances to synthesis`, await st(page, id) === 'PHASE_3_SYNTHESIS', await st(page, id));
  await tap(page, '#arcRefl', `${short}: reflection done`);
  ok(`${short}: consolidation pending`, await st(page, id) === 'CONSOLIDATION_PENDING');
  // the next day
  await page.evaluate(id => { closeArc(); arcCfg().fsm[id].consolidation_until = Date.now() - 1; save(); openArcModule(id); }, id);
  ok(`${short}: consolidation resolved by the clock into Phase 4`, await st(page, id) === 'PHASE_4_SPACED_QUEUE', await st(page, id));
  const drill = await page.evaluate(id => arcDrillFor(id), id);
  await fill(page, drill, perfect(drill));
  await tap(page, '#arcDrill', `${short}: submit drill`);
  ok(`${short}: drill recalled through the DOM`, /recalled/i.test(await resultText(page)), await resultText(page));
  ok(`${short}: drill scheduled a card`, await page.evaluate(id => !!arcCfg().cards[id], id));
  await ctx.close();
}

/* ══ P2. IR gate: click-sort right passes, reversed scores 0 ════════════════ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  await setup(page, { fsm: { [P2.ir]: 'PHASE_2_GATE' } });
  await page.evaluate(id => openArcModule(id), P2.ir);
  const g = await spec(page, P2.ir);
  ok('P2: IR gate is kendall_tau with five steps', g.validation_payload.accuracy_metric === 'kendall_tau' && g.validation_payload.correct.length === 5);
  const initial = await page.$$eval('#arcWidget .arc-order li > span:first-child', xs => xs.map(x => x.textContent));
  ok('P2: the widget does not start in the answer order (precondition)', initial.join('|') !== g.validation_payload.correct.join('|'));
  await submitGate(page, g.validation_payload.correct.slice().reverse());
  const rev = await page.evaluate(id => arcCfg().log.filter(e => e.module_id === id && e.site === 'gate').at(-1), P2.ir);
  ok('P2: reversed order scores 0', rev && rev.raw_accuracy === 0 && rev.correct_count === 0, JSON.stringify(rev));
  ok('P2: reversed order fails', rev && rev.passed === false && await st(page, P2.ir) === 'PHASE_2_GATE');
  await cont(page);
  await submitGate(page, g.validation_payload.correct);
  const right = await page.evaluate(id => arcCfg().log.filter(e => e.module_id === id && e.site === 'gate').at(-1), P2.ir);
  ok('P2: click-sorted into the right order scores 1.0 and passes', right && right.raw_accuracy === 1 && right.passed === true, JSON.stringify(right));
  ok('P2: … and advances', await st(page, P2.ir) === 'PHASE_3_SYNTHESIS');
  // one adjacent swap is still a miss on a perfect-order gate
  await setup(page, { fsm: { [P2.ir]: 'PHASE_2_GATE' } });
  await page.evaluate(id => openArcModule(id), P2.ir);
  const sw = g.validation_payload.correct.slice(); [sw[2], sw[3]] = [sw[3], sw[2]];
  const t = await submitGate(page, sw);
  ok('P2: eradicate/restore swapped fails (perfect order required)', /not yet/i.test(t.text) && /9 of 10/.test(t.text), t.text);
  await ctx.close();
}

/* ══ P3. Subnet (SKILL): fluency guard — perfect passes; over-time, hinted, one wrong slot fail ═ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  const g = await (async () => { await setup(page); return spec(page, P2.sub); })();
  ok('P3: subnet module is SKILL with a perfect-set gate (V13)', await page.evaluate(id => arcModule(id).profile, P2.sub) === 'SKILL'
    && g.pass_threshold.min_correct === g.pass_threshold.item_count && g.pass_threshold.item_count >= 4, JSON.stringify(g.pass_threshold));
  ok('P3: expected_duration_s is phone-realistic (>= 180 s)', g.expected_duration_s >= 180, String(g.expected_duration_s));
  const ans = perfect(g);
  const fresh = async () => { await setup(page, { fsm: { [P2.sub]: 'PHASE_2_GATE' } }); await page.evaluate(id => { closeArc(); openArcModule(id); }, P2.sub); };
  // the rule is stated on screen before the attempt
  await fresh();
  ok('P3: the skill-gate rule is shown on the gate', await page.locator('#arcSkillRule').isVisible() &&
    /no hint/.test(await page.locator('#arcSkillRule').innerText()), await page.locator('#arcContent').innerText());
  ok('P3: slots carry their labels', (await page.$$eval('#arcWidget .arc-slot span', xs => xs.map(x => x.textContent))).join('|') === g.validation_payload.slot_labels.join('|'));
  // 1. perfect, unhinted, in time → passes
  const p = await submitGate(page, ans, { conf: 4 });
  ok('P3: perfect, unhinted, in-time answer clears', /phase 3/i.test(p.screen) && await st(page, P2.sub) === 'PHASE_3_SYNTHESIS', p.text);
  // 2. same answers, over time → fails
  await fresh();
  await page.evaluate(E => { ARC_UI.startedAt = Date.now() - (E + 5) * 1000; }, g.expected_duration_s);
  const o = await submitGate(page, ans, { conf: 4 });
  ok('P3: the same answers over time fail', /not yet/i.test(o.text) && await st(page, P2.sub) === 'PHASE_2_GATE', o.text);
  ok('P3: … and the screen says why (fluency, time)', await page.locator('#arcNotFluent').count() === 1 && /minutes/.test(await page.locator('#arcNotFluent').innerText()));
  // 3. same answers, with a hint → fails
  await fresh();
  const h = await submitGate(page, ans, { conf: 4, hint: true });
  ok('P3: the same answers with a hint fail', /not yet/i.test(h.text) && await st(page, P2.sub) === 'PHASE_2_GATE', h.text);
  ok('P3: … and the screen says a hint was used', /used a hint/.test(await page.locator('#arcNotFluent').innerText().catch(() => '')));
  // 4. one wrong slot → fails (and it is NOT a fluency message)
  await fresh();
  const one = ans.slice(); one[1] = '172.16.45.192';
  const x = await submitGate(page, one, { conf: 4 });
  ok('P3: one wrong slot fails', /not yet/i.test(x.text) && /3 of 4/.test(x.text) && await st(page, P2.sub) === 'PHASE_2_GATE', x.text);
  ok('P3: … with no fluency note (it was not right)', await page.locator('#arcNotFluent').count() === 0);
  // 5. the SKILL module still has its prequestion (has_prequestion passed to the engine)
  await setup(page, { fsm: { [P2.sub]: 'LOCKED' } });
  await page.evaluate(id => { closeArc(); openArcModule(id); }, P2.sub);
  await tap(page, '#arcGo', 'subnet Begin');
  ok('P3: SKILL module enters Phase 0 prequestion', await st(page, P2.sub) === 'PHASE_0_PREQUESTION', await st(page, P2.sub));
  await ctx.close();
}

/* ══ P4. SOC gate: findings scored, commands never; free-play terminal intact ═ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  await setup(page, { fsm: { [P2.log]: 'PHASE_2_GATE' }, drills: {} });
  await page.evaluate(id => openArcModule(id), P2.log);
  const g = await spec(page, P2.log);
  ok('P4: the gate hosts an embedded terminal', await page.locator('#arcTerm #arcTermBody .term-input').count() === 1);
  ok('P4: the gate terminal has no mission checklist', await page.locator('#arcTerm .mtask, #arcContent .mtask').count() === 0);
  ok('P4: the slots sit below the terminal', await page.evaluate(() => {
    const t = document.getElementById('arcTerm').getBoundingClientRect(), s = document.querySelector('#arcWidget .arc-slot').getBoundingClientRect();
    return s.top >= t.bottom - 0.5; }));
  // type real commands in the gate terminal
  const term = page.locator('#arcTermBody .term-input:not([disabled])');
  await term.click();
  for (const cmd of ['cat /var/log/auth.log', 'grep "Failed password" /var/log/auth.log', 'sha256sum notes.txt']) {
    await page.locator('#arcTermBody .term-input:not([disabled])').fill(cmd);
    await page.locator('#arcTermBody .term-input:not([disabled])').press('Enter');
  }
  const out = await page.locator('#arcTermBody').innerText();
  ok('P4: the gate terminal runs commands (cat shows the log)', /Failed password for root from 203\.0\.113\.66/.test(out));
  ok('P4: the gate terminal does NOT print the free-play commentary that gives the findings', !/indicator of compromise|Five failed logins|MISSION COMPLETE/.test(out), out.slice(-300));
  ok('P4: commands in the gate terminal record no drills.terminal', await page.evaluate(() => !state.drills.terminal));
  // commands typed + wrong IP → fails
  const bad = perfect(g); bad[0] = '10.0.0.5';
  const w = await submitGate(page, bad);
  ok('P4: wrong IP fails, even after investigating in the terminal', /not yet/i.test(w.text) && await st(page, P2.log) === 'PHASE_2_GATE', w.text);
  await cont(page);
  // type NOTHING, answer correctly → passes (commands are not scored)
  ok('P4: after Continue the workspace is fresh (no commands carried over)', !/Failed password/.test(await page.locator('#arcTermBody').innerText()));
  const r = await submitGate(page, perfect(g));
  ok('P4: no commands typed + right findings → passes', /phase 3/i.test(r.screen) && await st(page, P2.log) === 'PHASE_3_SYNTHESIS', r.text);
  ok('P4: the gate recorded no drills.terminal at any point', await page.evaluate(() => !state.drills.terminal));
  await page.evaluate(() => closeArc());

  // free-play SOC Terminal, unchanged: mission completes and records cleared
  const week0 = await page.evaluate(() => state.weekCount);
  await page.evaluate(() => openTrainer('terminal'));
  const fp = cmd => page.locator('#termBody .term-input:not([disabled])').fill(cmd).then(() => page.locator('#termBody .term-input:not([disabled])').press('Enter'));
  ok('P4: free-play mission checklist present with 3 tasks', await page.locator('#termTasks .mtask').count() === 3);
  await fp('ls');
  await fp('grep "Failed password" /var/log/auth.log');
  ok('P4: free-play still teaches the finding after grep', /indicator of compromise/.test(await page.locator('#termBody').innerText()));
  await fp('sha256sum notes.txt');
  const fpOut = await page.locator('#termBody').innerText();
  ok('P4: free-play mission completes', /MISSION COMPLETE/.test(fpOut), fpOut.slice(-200));
  ok('P4: free-play mission records drills.terminal (cleared ✓)', await page.evaluate(() => state.drills.terminal === true));
  ok('P4: free-play checklist all ticked', await page.locator('#termTasks .mtask.done').count() === 3);
  ok('P4: free-play counted once in the week', await page.evaluate(() => state.weekCount) === week0 + 1);
  ok('P4: free-play keeps focus on the new prompt line', await page.evaluate(() => document.activeElement?.matches('#termBody .term-input:not([disabled])')));
  await ctx.close();
}

/* ══ P5. Least privilege: a dangerous grant fails, the exact set passes ══════ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  await setup(page, { fsm: { [P2.lp]: 'PHASE_2_GATE' } });
  await page.evaluate(id => openArcModule(id), P2.lp);
  const g = await spec(page, P2.lp);
  const one = [...g.validation_payload.correct_set, 'Delete audit logs'];
  const a = await submitGate(page, one);
  const la = await page.evaluate(id => arcCfg().log.filter(e => e.module_id === id && e.site === 'gate').at(-1), P2.lp);
  ok('P5: all needed + one dangerous permission → F1 below threshold', la && la.raw_accuracy < 1 && la.passed === false, JSON.stringify(la));
  ok('P5: … fails, and the screen names the extra grant', /not yet/i.test(a.text) && /plus 1 that should not be there/.test(a.text), a.text);
  await cont(page);
  const all = [...g.validation_payload.correct_set, ...g.validation_payload.distractors];
  const b = await submitGate(page, all);
  ok('P5: granting everything fails', /not yet/i.test(b.text), b.text);
  await cont(page);
  const c = await submitGate(page, g.validation_payload.correct_set);
  ok('P5: the exact needed set passes', /phase 3/i.test(c.screen) && await st(page, P2.lp) === 'PHASE_3_SYNTHESIS', c.text);
  await ctx.close();
}

/* ══ P6. Phishing: every message must be classified; half is refused, not scored ═ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  await setup(page, { fsm: { [P2.sa]: 'PHASE_2_GATE' } });
  await page.evaluate(id => openArcModule(id), P2.sa);
  const g = await spec(page, P2.sa);
  const items = Object.values(g.validation_payload.buckets).flat();
  ok('P6: at least 8 messages, two buckets', items.length >= 8 && Object.keys(g.validation_payload.buckets).length === 2, String(items.length));
  const full = perfect(g);
  const half = Object.fromEntries(Object.entries(full).slice(0, Math.floor(items.length / 2)));
  await fill(page, g, half);
  await page.click('#arcConf [data-conf="3"]');
  ok('P6: half-classified → Submit stays disabled', !(await page.locator('#arcSubmit').isEnabled()));
  ok('P6: … and the screen says every part needs an answer', /Answer every part/.test(await page.locator('#arcReady').innerText()));
  // defence in depth: even if the button were forced, the submission is refused, not scored
  const forced = await page.evaluate(id => { const before = arcCfg().log.length, att = arcFsm(id).gate_attempts; const r = arcSubmitGate();
    return { r, logged: arcCfg().log.length - before, att: arcFsm(id).gate_attempts - att }; }, P2.sa);
  ok('P6: a forced half-classified submission is refused', !!forced.r.error && !forced.r.scored, JSON.stringify(forced.r));
  ok('P6: … nothing logged and no attempt burned', forced.logged === 0 && forced.att === 0, JSON.stringify(forced));
  await fill(page, g, full);
  ok('P6: fully classified → Submit enabled', await page.locator('#arcSubmit').isEnabled());
  await page.click('#arcSubmit');
  ok('P6: fully and correctly classified passes', await st(page, P2.sa) === 'PHASE_3_SYNTHESIS' && /phase 3/i.test(await page.locator('#arcContent').innerText()));
  await ctx.close();
}

/* ══ P7. Meters isolation: Domain 2-5 never move a Domain 1 percentage ═══════ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  const NEW = [...Object.values(P2), ...Object.values(LATER)];
  const allNew = Object.fromEntries(NEW.map(id => [id, 'MASTERED']));
  await setup(page, { fsm: { 'isc2.cc.d1.cia-triad': null, ...allNew },
    objectives: Object.fromEntries(Object.keys({ ...KEYS, ...LATER }).map(k => [k, true])) });
  await page.evaluate(() => switchView('dash'));
  const m = await page.evaluate(() => { const c = document.getElementById('arcMeters'); return c ? { ...c.dataset, split: c.querySelector('#arcmDetail').textContent } : null; });
  ok('P7: precondition — every Domain 2-5 module MASTERED, every D1 module LOCKED', await page.evaluate(([p2, d1]) =>
    p2.every(id => arcCfg().fsm[id]?.state === 'MASTERED') && d1.every(id => (arcCfg().fsm[id]?.state || 'LOCKED') === 'LOCKED'), [NEW, D1]));
  ok('P7: meters card is drawn', !!m);
  ok('P7: Reading stays 0', m && m.reading === '0', JSON.stringify(m));
  ok('P7: ARC stays 0', m && m.arc === '0', JSON.stringify(m));
  ok('P7: Overall stays 0', m && m.overall === '0', JSON.stringify(m));
  ok('P7: denominators stay 6', m && /0\/6 mastered, 0\/6 gate-cleared/.test(m.split), m && m.split);
  ok('P7: the functions agree', await page.evaluate(() => arcDomain1ModuleIds().length === 6 && arcReadingPct() === 0 && arcOverallPct() === 0 && arcGateClearedCount() === 0));
  // and the positive control: one D1 module mastered moves it to 17%
  await setup(page, { fsm: { ...allNew } });
  await page.evaluate(() => switchView('dash'));
  ok('P7: positive control — CIA mastered alone reads 17% overall', await page.evaluate(() => document.getElementById('arcMeters').dataset.overall) === '17');
  await ctx.close();
}

/* ══ P8. Today card, consolidation exits, overdue gate see Domain 2-5 ═════════ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  const d1Done = Object.fromEntries(D1.map(id => [id, 'MASTERED']));
  const pick = () => page.evaluate(() => { const p = arcWelcomePick(); return { kind: p.kind, id: p.id, title: p.title }; });
  // mid-loop on a D5 module
  await setup(page, { fsm: { ...d1Done, [P2.log]: 'PHASE_2_GATE' } });
  const p1 = await pick();
  ok('P8: Today card resumes a Domain 5 module mid-loop', p1.kind === 'resume' && p1.id === P2.log, JSON.stringify(p1));
  // nothing in flight, D1 all mastered → next unstarted is a Domain 2-5 module
  await setup(page, { fsm: { ...d1Done } });
  const p2 = await pick();
  ok('P8: Today card offers a Domain 2-5 module as next', p2.kind === 'next' && !!p2.id && !D1.includes(p2.id), JSON.stringify(p2));
  // through the real DOM: the card shows on entering Command and opens it
  await setup(page, { fsm: { ...d1Done, [P2.sa]: 'PHASE_1_CHUNK' }, lastWelcomeSeen: null });
  await page.evaluate(() => switchView('progress'));
  await page.click('.tab[data-view="dash"]');
  ok('P8: the Today card names the Domain 5 module', /Security Awareness/.test(await page.locator('#welcomeCard').innerText().catch(() => '')));
  await tap(page, '#wcGo', 'Today card go');
  ok('P8: … and opens it', await page.evaluate(() => ARC_UI.moduleId) === P2.sa);
  await page.evaluate(() => closeArc());
  // consolidation exit points at a Domain 2-5 module
  await setup(page, { fsm: { ...d1Done, [P2.ir]: 'CONSOLIDATION_PENDING' }, extra: { [P2.ir]: { consolidation_until: Date.now() + 3600e3 } } });
  await page.evaluate(id => openArcModule(id), P2.ir);
  const exitMid = await page.getAttribute('#arcExits [data-exit="module"]', 'data-mid').catch(() => null);
  ok('P8: consolidation exit offers another Domain 2-5 module', exitMid && !D1.includes(exitMid) && exitMid !== P2.ir, String(exitMid));
  await page.evaluate(() => closeArc());
  // overdue gate counts Domain 2-5 cards
  await setup(page, { fsm: { [P2.lp]: 'PHASE_4_SPACED_QUEUE', [P2.sa]: 'PHASE_4_SPACED_QUEUE', [P2.sub]: 'PHASE_4_SPACED_QUEUE', [P2.ir]: 'LOCKED' },
    overdueH: { [P2.lp]: 2, [P2.sa]: 2, [P2.sub]: 2 } });
  const og = await page.evaluate(() => arcOverdueBlocksNewMaterial());
  ok('P8: three overdue Domain 2-5 reviews pause new material', og.blocked === true, JSON.stringify(og));
  await page.evaluate(id => openArcModule(id), P2.ir);
  ok('P8: … the Begin button is disabled with the reason shown', !(await page.locator('#arcGo').isEnabled()) && await page.locator('#arcBlocked').count() === 1);
  await page.evaluate(() => closeArc());
  await ctx.close();
}

/* ══ P10. Batches 1 and 2 (v1.10.0, v1.12.0): what each new gate must and must not accept ═════ */
{
  const { ctx, page } = await open();
  await arcOn(page);
  const K = LATER, last = id => page.evaluate(id => arcCfg().log.filter(e => e.module_id === id && e.site === 'gate').at(-1), id);
  const at = async id => { await page.evaluate(() => closeArc()); await setup(page, { fsm: { [id]: 'PHASE_2_GATE' } }); await page.evaluate(id => openArcModule(id), id); return spec(page, id); };
  // order: a topic that names an earlier one waits for it
  for (const [key, need] of Object.keys(NEEDS).flatMap(k => needsOf(k).map(n => [k, n]))) {
    const id = K[key], s = id.split('.').pop();
    const rest = Object.fromEntries(needsOf(key).filter(n => n !== need).map(n => [n, 'MASTERED']));   // only this one is in the way
    await page.evaluate(() => closeArc());
    for (const state of [null, 'PHASE_2_GATE', 'CONSOLIDATION_PENDING']) {
      await setup(page, { fsm: { ...rest, [need]: state }, extra: { [need]: { consolidation_until: Date.now() + 3600e3 } } });
      ok(`P10 ${s}: not open while ${need.split('.').pop()} is ${state || 'untouched'}`, await page.evaluate(id => !arcPrereqsMet(id), id));
    }
    await page.evaluate(id => openArcStatus(id), id);
    const title = await page.evaluate(n => arcModule(n).content.title, need);
    ok(`P10 ${s}: the page names the topic that opens it`, (await page.locator('#arcStand').innerText()).includes(title), await page.locator('#arcStand').innerText());
    await tap(page, '#arcReread', `P10 ${s}: Read the lesson`);
    await tap(page, '#arcPQ .choice', `P10 ${s}: guess`); await tap(page, '#arcGuessNext', `P10 ${s}: on`);
    ok(`P10 ${s}: … and its lesson can still be read`, /Worked example/.test(await page.locator('#arcContent').textContent()) && [undefined, 'LOCKED'].includes(await st(page, id)));
    await setup(page, { fsm: { ...rest, [need]: 'PHASE_4_SPACED_QUEUE' } });
    ok(`P10 ${s}: open once the 24-hour wait is over`, await page.evaluate(id => arcPrereqsMet(id), id));
  }
  // a topic that waits for two says so for both
  {
    await page.evaluate(() => closeArc()); await setup(page, {}); await page.evaluate(id => openArcStatus(id), K.ai_agents);
    const text = await page.locator('#arcStand').innerText(), titles = await page.evaluate(n => n.map(x => arcModule(x).content.title), needsOf('ai_agents'));
    ok('P10 agents: with neither topic done, the page names both', titles.length === 2 && titles.every(t => text.includes(t)), text);
  }
  // sorting gates: exactly one miss is allowed, two are not
  for (const id of [K.d2_4, K.d3_4, K.d3_5, K.d5_4, K.cc_grc, K.cc_cloud_models, K.cc_shared_responsibility, K.cc_threat_intel, K.cc_security_testing, K.cc_asset_lifecycle, K.d2_0, K.d3_0, K.d3_2, K.d5_0,
    K.d4_0, K.d4_3, K.d4_5, K.d4_6, K.cc_wireless, K.cc_embedded, K.ai_attacks, K.ai_data_output, K.ai_offense_defense, K.ai_risk, ...Object.values(KEYS8), ...Object.values(KEYS9), ...Object.values(KEYS10).filter(id => id !== KEYS10.sp_evidence), ...Object.values(KEYS11)]) {
    const s = id.split('.').pop(), g = await at(id), good = perfect(g), names = Object.keys(g.validation_payload.buckets), items = Object.keys(good);
    ok(`P10 ${s}: at least three categories, so naming a mix-up gives nothing away`, names.length >= 3);
    const miss = n => Object.fromEntries(items.map((x, i) => [x, i < n ? names[(names.indexOf(good[x]) + 1) % names.length] : good[x]]));
    const two = await submitGate(page, miss(2));
    ok(`P10 ${s}: two misses fail`, /not yet/i.test(two.text) && await st(page, id) === 'PHASE_2_GATE', two.text);
    await at(id);
    await submitGate(page, miss(1));
    ok(`P10 ${s}: one miss passes`, await st(page, id) === 'PHASE_3_SYNTHESIS', JSON.stringify(await last(id)));
  }
  // set gates: exactly the right set. One wrong extra, one missing, or everything ticked all fail
  for (const id of [K.d3_3, K.d5_3, K.cc_identity_lifecycle, K.d2_2, K.d4_2, K.d4_11, K.cc_defense_in_depth, K.ai_agents]) {
    const s = id.split('.').pop(), g = await at(id), vp = g.validation_payload;
    for (const [name, pick] of [['one wrong extra', [...vp.correct_set, vp.distractors[0]]], ['one missing', vp.correct_set.slice(1)], ['everything ticked', [...vp.correct_set, ...vp.distractors]]]) {
      await at(id);
      const x = await submitGate(page, pick);
      ok(`P10 ${s}: ${name} fails`, /not yet/i.test(x.text) && await st(page, id) === 'PHASE_2_GATE', x.text);
    }
    await at(id);
    await submitGate(page, vp.correct_set);
    ok(`P10 ${s}: the exact set passes`, await st(page, id) === 'PHASE_3_SYNTHESIS');
  }
  // AI agents: the three settings a hurried person picks can never be part of a pass, one by one
  {
    const vp = (await at(K.ai_agents)).validation_payload;
    for (const [name, re] of [['a shared account', /shared account/], ['access to all records', /all customer records/], ['an agent that judges its own risk', /decides for itself/], ['a log it can shorten', /shorten its own log/], ['blaming the builder', /company that built the agent/]]) {
      const bad = vp.distractors.filter(d => re.test(d));
      ok(`P10 agents: ${name} is offered as a wrong option`, bad.length === 1 && !vp.correct_set.some(c => re.test(c)), bad.join());
      await at(K.ai_agents);
      const x = await submitGate(page, [...vp.correct_set, ...bad]);
      ok(`P10 agents: ${name} fails the gate`, /not yet/i.test(x.text) && await st(page, K.ai_agents) === 'PHASE_2_GATE', x.text);
    }
  }
  // AI in defense: the key follows from the three written rules, read from the facts in each case
  {
    const g = await at(K.ai_offense_defense), key = Object.entries(g.validation_payload.buckets).flatMap(([b, xs]) => xs.map(x => [x, b]));
    const rule = x => !/(the tool|It) wants to/i.test(x) ? 'Check through another channel' : /whole/.test(x) || /erase/.test(x) ? 'An analyst decides' : 'The tool may act alone';
    ok('P10 AI defense: the prompt states three rules', (g.prompt.match(/\n• Rule/g) || []).length === 3);
    ok('P10 AI defense: the key is what the rules say', key.length === 9 && key.every(([x, b]) => rule(x) === b), JSON.stringify(key.filter(([x, b]) => rule(x) !== b)));
    ok('P10 AI defense: how sure the tool is never decides', key.some(([x, b]) => /only fairly sure/.test(x) && b === 'The tool may act alone') && key.some(([x, b]) => /99 percent sure/.test(x) && b === 'An analyst decides'));
  }
  // disaster recovery: of all 120 orders, only one starts nothing before what it needs, read from the prompt
  {
    const g = await at(K.d2_1), steps = g.validation_payload.correct, name = s => s.replace('Start the ', '');
    const line = n => g.prompt.split('\n').filter(l => l.startsWith('•')).find(l => l.startsWith(`• The ${n} `)) || '';
    const needs = Object.fromEntries(steps.map(s => [s, steps.filter(o => o !== s && line(name(s)).replace(`The ${name(s)}`, '').includes(name(o)))]));
    const orders = a => a.length < 2 ? [a] : a.flatMap((x, i) => orders(a.filter((_, j) => j !== i)).map(r => [x, ...r]));
    const works = orders(steps).filter(o => o.every((x, i) => needs[x].every(n => o.indexOf(n) < i)));
    ok('P10 recovery: every system has its line in the prompt', steps.length === 5 && steps.every(s => line(name(s))), JSON.stringify(needs));
    ok('P10 recovery: exactly one of the 120 orders works, and it is the key', orders(steps).length === 120 && works.length === 1 && works[0].join() === steps.join(), JSON.stringify(works));
    for (let i = 0; i < 4; i++) {
      await at(K.d2_1);
      const a = steps.slice(); [a[i], a[i + 1]] = [a[i + 1], a[i]];
      const x = await submitGate(page, a);
      ok(`P10 recovery: systems ${i + 1} and ${i + 2} swapped fails`, /not yet/i.test(x.text) && await st(page, K.d2_1) === 'PHASE_2_GATE', x.text);
    }
  }
  // scoring: every answer is worked out from the clinic's four written rules
  {
    const g = await at(K.sp_scoring), b = g.validation_payload.buckets, all = Object.entries(b).flatMap(([k, v]) => v.map(x => [k, x]));
    const rules = g.prompt.split('\n').filter(l => /^\d\./.test(l));
    ok('P10 scoring: the four rules stand in the prompt', rules.length === 4 && /known to use.* and the system can be reached.*today/.test(rules[0]) && /known to use.* but the system can't be reached.*this week/.test(rules[1]) && /No attacks are known, but the system can be reached.* can't treat without it.*this week/.test(rules[2]) && /Everything else.*next regular update/.test(rules[3]), rules.join(' / '));
    const facts = x => ({ attacked: /KEV catalog|were broken into|Criminals are using|attackers used/.test(x), quiet: /no attacks are known/i.test(x), open: /from home|public page/.test(x), shut: /only inside the building|not connected to anything/.test(x), vital: /can't treat/.test(x) });
    const f = all.map(([k, x]) => [k, x, facts(x)]);
    ok('P10 scoring: each finding says whether it is attacked and whether it can be reached, and never both ways', f.length === 10 && f.every(([, , y]) => y.attacked !== y.quiet && y.open !== y.shut), JSON.stringify(f.filter(([, , y]) => y.attacked === y.quiet || y.open === y.shut)));
    const due = y => y.attacked ? (y.open ? 'Today' : 'This week') : y.open && y.vital ? 'This week' : 'Next regular update';
    ok('P10 scoring: the rules give every answer of the key', f.every(([k, , y]) => due(y) === k), f.filter(([k, , y]) => due(y) !== k).map(x => x[1]).join(' | '));
    ok('P10 scoring: each of the rules decides at least one finding', new Set(f.map(([, , y]) => y.attacked ? (y.open ? 1 : 2) : y.open && y.vital ? 3 : 4)).size === 4);
    // the trap: the score. Sorted by score alone, the most urgent would be others
    const score = x => +x.match(/^Score (\d+\.\d)/)[1], byScore = f.slice().sort((p, q) => score(q[1]) - score(p[1]));
    ok('P10 scoring: the three highest scores are not the three for today', byScore.slice(0, 3).every(([k]) => k !== 'Today'), byScore.slice(0, 3).map(x => x[0]).join());
    const wrong = {}; byScore.forEach(([, x], i) => { const k = i < 3 ? 'Today' : i < 7 ? 'This week' : 'Next regular update'; wrong[x] = k; });
    await at(K.sp_scoring); const r = await submitGate(page, wrong);
    ok('P10 scoring: sorting by score fails', /not yet/i.test(r.text) && await st(page, K.sp_scoring) === 'PHASE_2_GATE', r.text);
    await at(K.sp_scoring); await submitGate(page, perfect(g));
    ok('P10 scoring: the answers from the rules pass', await st(page, K.sp_scoring) === 'PHASE_3_SYNTHESIS');
  }
  // evidence: the moment at which each source is lost, worked out from the facts in the prompt
  {
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const g = await at(K.sp_evidence), key = g.validation_payload.correct, lines = g.prompt.split('\n').filter(l => l.startsWith('•'));
    const hour = (day, h) => (day - 29) * 24 + h, now = hour(29, 16), pm = (h, half) => +h % 12 + (half === 'pm' ? 12 : 0);
    const line = re => { const l = lines.filter(x => re.test(x)); return l.length === 1 ? l[0] : ''; };
    const cam = line(/^• The camera/).match(/exactly (three) days after .* (\d+) June, (\d+) (am|pm)/), router = line(/^• The router/).match(/for (\d+) minutes.* made (\d+) minutes ago/);
    const lost = {
      "The router's list of connections": router && now + (+router[1] - +router[2]) / 60,
      'The working memory of the laptop': /about one more hour/.test(line(/^• The working memory/)) && now + 1,
      'The camera recording': cam && hour(+cam[2], pm(cam[3], cam[4])) + 72,
      "The online service's sign-in log": /as soon as June is over.* tomorrow/.test(line(/^• The online service/)) && hour(31, 0),
      "The laptop's hard disk": /without power/.test(line(/^• The laptop's hard disk/)) && Infinity };
    ok('P10 evidence: it is Monday, 29 June, 4 pm, and every source has its line', /Monday, 29 June, 4 pm/.test(g.prompt) && lines.length === 5 && key.length === 5 && key.every(k => typeof lost[k] === 'number' && lost[k] > now), JSON.stringify(lost));
    const byLoss = key.slice().sort((a, b) => lost[a] - lost[b]);
    ok('P10 evidence: the order of loss is the key, and no two are lost at once', same(byLoss, key) && new Set(Object.values(lost)).size === 5, JSON.stringify(lost));
    // the trap: sorted by how long each is KEPT, the order would be another one
    const kept = { "The router's list of connections": +router[1] / 60, 'The working memory of the laptop': 1, 'The camera recording': 72, "The online service's sign-in log": 32, "The laptop's hard disk": Infinity };
    const wrong = key.slice().sort((a, b) => kept[a] - kept[b]);
    ok('P10 evidence: the figures as they are printed lead to another order', !same(wrong, key), wrong.join(' | '));
    ok('P10 evidence: the prompt does not list the sources in the order of the key', !same(lines.map(l => key.findIndex(k => l.includes(k.replace('The working memory of the laptop', 'The working memory').replace("The online service's sign-in log", 'The online service').replace('The camera recording', 'The camera')))), [0, 1, 2, 3, 4]));
    for (const [name, a] of [['sorted by the printed figures', wrong], ...[0, 1, 2, 3].map(i => [`with sources ${i + 1} and ${i + 2} swapped`, key.map((k, j) => j === i ? key[i + 1] : j === i + 1 ? key[i] : k)])]) {
      await at(K.sp_evidence); const x = await submitGate(page, a);
      ok(`P10 evidence: ${name} fails`, /not yet/i.test(x.text) && await st(page, K.sp_evidence) === 'PHASE_2_GATE', x.text);
    }
    await at(K.sp_evidence); await submitGate(page, key);
    ok('P10 evidence: the exact order passes', await st(page, K.sp_evidence) === 'PHASE_3_SYNTHESIS');
  }
  // backups: every copy on the list is settled by the three stated points
  {
    const g = await at(K.d2_2), vp = g.validation_payload;
    const early = t => /Made on (Friday|Saturday|Sunday)|Made on Monday at 06:00/.test(t), tested = t => /test restore worked/.test(t), reach = t => /has been connected|shared folder on the shop|connected server/.test(t);
    const all = [...vp.correct_set, ...vp.distractors], can = all.filter(t => early(t) && tested(t) && !reach(t));
    ok('P10 backups: the key follows from the three points', all.length === 11 && can.slice().sort().join() === vp.correct_set.slice().sort().join(), can.join(' | '));
  }
  // firewall: every answer worked out from the rule list in the prompt, first match wins
  {
    const g = await at(K.d4_5), WHO = ['the office', 'guest Wi-Fi', 'a customer at home', 'the web server'], low = s => s.toLowerCase();
    const rules = [...g.prompt.matchAll(/• Rule (\d): (allow|deny) (.+)/g)].map(([, n, , t]) => { const [from, to = ''] = t.split(' to '), port = (t.match(/port (\d+)/) || [])[1];
      return { n, who: /everything else/.test(t) ? WHO : from === 'anyone' ? WHO : WHO.filter(w => low(from).includes(low(w))), to: /web server/.test(to) ? 'web server' : /database/.test(to) ? 'database' : null, port }; });
    const hits = t => { const [, who, to, port] = t.match(/^(.+) to the (web server|database), port (\d+)$/); return rules.filter(r => r.who.some(w => low(w) === low(who)) && (!r.to || r.to === to) && (!r.port || r.port === port)).map(r => 'Rule ' + r.n); };
    const key = Object.entries(g.validation_payload.buckets).flatMap(([b, xs]) => xs.map(x => [x, b]));
    ok('P10 firewall: five rules read from the prompt, each with a caller', rules.length === 5 && rules.every(r => r.who.length), JSON.stringify(rules));
    ok('P10 firewall: the key is the first rule that matches', key.length === 10 && key.every(([x, b]) => hits(x)[0] === b), JSON.stringify(key.filter(([x, b]) => hits(x)[0] !== b)));
    ok('P10 firewall: order matters, because at least two lines match a later rule too, besides the last one', key.filter(([x]) => hits(x).length > 2).length >= 2);
  }
  // devices and network access control: every answer worked out from the numbered rules, first match wins
  for (const [name, id, n, facts, groups, twice] of [
    ['devices', K.sp_devices, 10, x => [/on the block list/.test(x), /from the stick|from a USB stick/.test(x), /approved/i.test(x) && /matching file|file matches/.test(x), true], ['Block', 'Block', 'Let it run', 'Sandbox first'], 1],
    ['network access', K.d4_9, 10, x => [/reported (it )?as stolen/.test(x), !/company (laptop|tablet|phone|computer)/i.test(x), /updates are missing|lacks three updates|protection is switched off/.test(x), /signs in on (her|his|it)/i.test(x), true], ['No access', 'Guest network', 'Repair network', 'Staff network', 'No access'], 2]]) {
    const g = await at(id), key = Object.entries(g.validation_payload.buckets).flatMap(([b, xs]) => xs.map(x => [x, b])), rules = [...g.prompt.matchAll(/^(\d)\. .+: (.+)\.$/gm)];
    const says = { 'block it': 'Block', 'let it run': 'Let it run', 'test it in the sandbox first': 'Sandbox first' }, word = t => says[t] || t[0].toUpperCase() + t.slice(1);
    ok(`P10 ${name}: the rules in the prompt lead to these groups, in this order`, JSON.stringify(rules.map(r => word(r[2]))) === JSON.stringify(groups) && rules.every((r, i) => +r[1] === i + 1), JSON.stringify(rules.map(r => r[2])));
    ok(`P10 ${name}: the key is the first rule that fits`, key.length === n && key.every(([x, b]) => groups[facts(x).indexOf(true)] === b), JSON.stringify(key.filter(([x, b]) => groups[facts(x).indexOf(true)] !== b)));
    ok(`P10 ${name}: order matters, because ${twice === 1 ? 'a case fits' : 'at least two cases fit'} a later rule with another answer`, key.filter(([x, b]) => facts(x).slice(0, -1).some((f, i) => f && groups[i] !== b)).length >= twice);
  }
  // zero trust: the key follows from the three points, and the place never helps
  {
    const g = await at(K.d4_11), vp = g.validation_payload, all = [...vp.correct_set, ...vp.distractors];
    const accounts = t => /accounts clerk|head of accounts/i.test(t.split('.')[0]), proof = t => /Password and (phone code|security key)/.test(t), device = t => /Company laptop, every update installed/.test(t);
    ok('P10 zero trust: the prompt states three points and says there are no others', (g.prompt.match(/\n•/g) || []).length === 3 && /no other points/.test(g.prompt));
    const can = all.filter(t => accounts(t) && proof(t) && device(t));
    ok('P10 zero trust: the key follows from the three points', all.length === 11 && can.slice().sort().join() === vp.correct_set.slice().sort().join(), can.join(' | '));
    ok('P10 zero trust: each point alone keeps somebody out', [accounts, proof, device].every(f => all.some(t => !f(t) && [accounts, proof, device].filter(h => h !== f).every(h => h(t)))));
    ok('P10 zero trust: people inside the building are refused, and people outside are let in', vp.distractors.filter(t => /head office|server room|building/.test(t)).length >= 3 && vp.correct_set.some(t => /at home/.test(t)) && vp.correct_set.some(t => /café/.test(t)));
  }
  // the hardening baseline is a list the learner has to read line by line
  await at(K.d5_3);
  const lines = await page.evaluate(() => { const q = document.querySelector('#arcContent .q-text'), r = document.createRange(); r.selectNodeContents(q);
    return { bullets: (ARC_UI.module.gate.prompt.match(/\n•/g) || []).length, rendered: (q.innerText.match(/\n•/g) || []).length }; });
  ok('P10 hardening: each baseline line starts on its own line', lines.bullets === 6 && lines.rendered === 6, JSON.stringify(lines));
  // RTO/RPO: worked out from the prompt, not copied from the module's own key
  const g = await at(K.d2_5), h = t => { const [a, b] = t.split(':').map(Number); return a + b / 60; };
  const [, b1, b2] = g.prompt.match(/at (\d\d:\d\d) and (\d\d:\d\d)/), [, f] = g.prompt.match(/fails at (\d\d:\d\d)/), [, up] = g.prompt.match(/again at (\d\d:\d\d)/), [, rpo, rto] = g.prompt.match(/RPO of (\d+) hours and an RTO of (\d+) hours/);
  const lost = h(f) - h(b1), down = h(up) - h(f), gap = Math.max(h(b2) - h(b1), 24 - h(b2) + h(b1));
  const derived = [String(lost), lost <= +rpo ? 'yes' : 'no', String(down), down <= +rto ? 'yes' : 'no', String(gap)];
  ok('P10 rto: the key agrees with the arithmetic in the prompt', derived.every((x, i) => g.validation_payload.accept[i].includes(x)), JSON.stringify(derived));
  for (let i = 0; i < 5; i++) {
    await at(K.d2_5);
    const a = derived.slice(); a[i] = a[i] === 'yes' ? 'no' : a[i] === 'no' ? 'yes' : '24';
    const x = await submitGate(page, a);
    ok(`P10 rto: finding ${i + 1} wrong fails`, /not yet/i.test(x.text) && /4 of 5/.test(x.text), x.text);
    ok(`P10 rto: … naming only the idea`, x.screen.includes(i === 2 || i === 3 ? 'Downtime against its target' : 'Data loss against its target') && !/met\?/i.test(x.screen), x.screen.slice(-300));
  }
  await at(K.d2_5);
  await submitGate(page, derived.map(x => /\d/.test(x) ? x + ' hours' : x.toUpperCase()));
  ok('P10 rto: "9 hours" and "YES" are accepted', await st(page, K.d2_5) === 'PHASE_3_SYNTHESIS', JSON.stringify(await last(K.d2_5)));
  // the monthly report: again worked out from the prompt
  {
    const m = await at(K.cc_metrics), num = re => m.prompt.match(re).slice(1).map(Number);
    const [done, all] = num(/14 days: (\d+) of (\d+)/), [target] = num(/at least (\d+)%/), [now, before] = num(/email: (\d+)%\. Last month: (\d+)%/), [n] = num(/90 days: (\d+)\./), [limit] = num(/passes (\d+)\./);
    const share = done / all * 100, want = [String(share), share >= target ? 'yes' : 'no', String(before - now), n > limit ? 'yes' : 'no', 'C'];
    ok('P10 metrics: the key agrees with the arithmetic in the prompt', want.every((x, i) => m.validation_payload.accept[i].includes(x.toLowerCase())), JSON.stringify(want));
    const label = ['Laptop patching against its target', 'Laptop patching against its target', 'How a rate changed', 'Risk indicators and their limits', 'Risk indicators and their limits'];
    for (let i = 0; i < 5; i++) {
      await at(K.cc_metrics);
      const a = want.slice(); a[i] = ['80', 'yes', '13', 'no', 'D'][i];
      const x = await submitGate(page, a);
      ok(`P10 metrics: finding ${i + 1} wrong fails`, /not yet/i.test(x.text) && /4 of 5/.test(x.text), x.text);
      ok('P10 metrics: … naming only the idea', x.screen.includes(label[i]) && !/target met\?|act on line C|most clearly/i.test(x.screen), x.screen.slice(-300));
    }
    await at(K.cc_metrics);
    await submitGate(page, ['90%', 'NO', '3 points', 'Yes', 'c']);
    ok('P10 metrics: "90%", "3 points" and "c" are accepted', await st(page, K.cc_metrics) === 'PHASE_3_SYNTHESIS', JSON.stringify(await last(K.cc_metrics)));
  }
  // no gate, old or new, may name a yes/no finding by itself after a miss
  const alone = await page.evaluate(() => ARC.modules.filter(m => m.gate.validation_payload.accuracy_metric === 'correct_slot_ratio' && m.gate.revisit).flatMap(m => m.gate.validation_payload.accept
    .map((a, i) => [a.includes('yes') || a.includes('no'), m.gate.revisit[i]]).filter(([yn, r]) => yn && m.gate.revisit.filter(x => x === r).length < 2).map(([, r]) => `${m.id}: ${r}`)));
  ok('P10: a yes/no finding always shares its idea with another one', alone.length === 0, alone.join());
  await ctx.close();
}

/* ══ P9. ARC off: Range and Command identical to v1.7.1 ══════════════════════
   v1.11.0 moved AEGIS to the Sep 2026 outline. The Domains page changed on
   purpose and is pinned in verify-outline.mjs. Range and Command may differ only
   by the labels below, each of which must be there to replace. */
const RELABEL = { range: [
  ['<span class="pill">D5</span><span class="lvl b">', '<span class="pill">D2</span><span class="lvl b">'],   // phishing
  ['<span class="pill">D2</span><span class="lvl i">', '<span class="pill">D5</span><span class="lvl i">'],   // incident response
  ['Domain 5 · Security Ops<', 'Domain 5 · Security Ops &amp; IR<'], ['Domain 2 · BC/DR/IR', 'Domain 5 · Security Ops &amp; IR'],
  ['Domain 3 · Access Controls<', 'Domain 3 · Identity &amp; Access<'], ['Domain 5 · Awareness', 'Domain 2 · Awareness'],
], dash: [
  ['<b>BC, DR &amp; Incident Response</b>', '<b>Security Governance</b>'], ['<b>Access Controls Concepts</b>', '<b>Identity &amp; Access Management</b>'],
  ['<b>Network Security</b>', '<b>Networking &amp; Cloud Security</b>'], ['<b>Security Operations</b>', '<b>Security Operations &amp; Incident Response</b>'],
] };
{
  ok('P9: v1.7.1 reference is available from git history (else P9 proves nothing)', !!V171);
  if (V171) {
    const views = async file => {
      const { ctx, page } = await open({ file });
      const v = await page.evaluate(() => { switchView('dash'); render(); switchView('domains'); selectDomain(1);
        return { dom: document.getElementById('view-domains').outerHTML, range: document.getElementById('view-range').outerHTML,
          dash: document.getElementById('view-dash').outerHTML, arcBtns: document.querySelectorAll('.arc-btn').length, fetched: ARC.status }; });
      await ctx.close(); return v;
    };
    const old = await views('v171.html'), neu = await views('index.html');
    ok('P9: ARC off — no ARC buttons', neu.arcBtns === 0);
    ok('P9: ARC off — corpus never fetched', neu.fetched === 'idle', neu.fetched);
    for (const [v, list] of Object.entries(RELABEL)) for (const [o, n] of list) {
      ok(`P9: v1.7.1 ${v} holds the old label "${o}" once (precondition)`, old[v].split(o).length === 2, old[v].split(o).length - 1);
      old[v] = old[v].replace(o, n);
    }
    ok('P9: ARC off — Range markup identical to v1.7.1, bar the relabelled domains', old.range === neu.range, `${old.range.length} vs ${neu.range.length}`);
    ok('P9: ARC off — Command markup identical to v1.7.1, bar the relabelled domains', old.dash === neu.dash, `${old.dash.length} vs ${neu.dash.length}`);
  }
}

await browser.close();
server.close();
ok('no page errors', errors.length === 0, errors.join(' | '));
console.log('\nPhases 2 and 3 — ARC modules in Domains 2-5');
console.log('─'.repeat(58));
console.log(`  ${pass} checks passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('  PASS\n');
