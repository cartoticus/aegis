/**
 * v1.8.1 — ways credit or data could go wrong around the engine:
 *   E1  a gate attempt keeps its hints and its clock across close / reopen / reload
 *   E2  an AEGIS update deletes only AEGIS caches (the origin is shared)
 *   E3  ticking every option on a Domain 1 review drill is not recall
 *   E4  (v1.8.2, ARC 4.3.1) a content update never creates credit
 *   E5  (v1.8.3, ARC 4.4.0) set results, ticking everything, module overrides
 *
 * E1-E3 go through the real DOM and a real service worker. Time is moved
 * with Playwright's clock, never by writing to ARC_UI, because the point of E1
 * is that the app itself has to remember when the attempt began.
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';

const ROOT = process.env.APP_ROOT || import.meta.dirname + '/../';
const PORT = Number(process.env.PORT_BASE || 8841);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = createServer((req, res) => {
  const n = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  if (n === 'blank.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<!doctype html><title>blank</title>'); }
  let b; try { b = readFileSync(ROOT + n); } catch { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': TYPES[n.slice(n.lastIndexOf('.'))] || 'application/octet-stream' });
  res.end(b);
}).listen(PORT);
const BASE = `http://127.0.0.1:${PORT}/`;

let pass = 0, fail = 0; const fails = [], errors = [];
const ok = (n, c, d) => { if (c) pass++; else { fail++; fails.push(n + (d ? ` — ${d}` : '')); if (process.env.FAULT_FAST) console.log('  ✗ ' + fails.at(-1)); } };

const SUB = 'isc2.cc.d4.subnetting', CIA = 'isc2.cc.d1.cia-triad', CTRL = 'isc2.cc.d1.control-types';
const browser = await chromium.launch();

async function open({ clock = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  ctx.setDefaultTimeout(5000);
  if (clock) await ctx.clock.install();
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + 'index.html');
  await ready(page);
  return { ctx, page };
}
const ready = page => page.evaluate(async () => {
  state.lastSeenVersion = APP_VERSION; closeWhatsNew(); document.querySelector('#explainer')?.classList.remove('show');
  state.lastWelcomeSeen = today(); arcCfg().enabled = true; save();
  await loadArcCorpus();
  while (ARC.status === 'loading') await new Promise(f => setTimeout(f, 20));   // boot() may have started it
  render();
});
/* Learner state as v1.8.0 would have saved it: no attempt record at all. */
const seed = (page, fsm) => page.evaluate(fsm => {
  const a = arcCfg(); a.fsm = {}; a.cards = {}; a.log = []; delete a.attempts;
  for (const [id, st] of Object.entries({ 'isc2.cc.d1.cia-triad': 'MASTERED', ...fsm })) a.fsm[id] = { ...ARC.engine.initialState('LOCKED'), state: st };
  save();
}, fsm);
const openMod = (page, id) => page.evaluate(id => openArcModule(id), id);
const st = (page, id) => page.evaluate(id => arcCfg().fsm[id].state, id);
const lastGate = (page, id) => page.evaluate(id => arcCfg().log.filter(e => e.module_id === id && e.site === 'gate').at(-1), id);
const hints = page => page.locator('#arcHintBody .arc-hint').count();

/* Fill the gate correctly from its own spec, record confidence, submit. */
async function answerRight(page) {
  const vp = await page.evaluate(() => ARC_UI.module.gate.validation_payload);
  if (vp.accuracy_metric === 'correct_slot_ratio')
    for (let i = 0; i < vp.accept.length; i++) await page.fill(`#arcWidget .arc-in[data-slot="${i}"]`, vp.accept[i][0]);
  else {
    const where = Object.fromEntries(Object.entries(vp.buckets).flatMap(([b, xs]) => xs.map(x => [x, b])));
    const rows = page.locator('#arcWidget .arc-item');
    for (let i = 0; i < await rows.count(); i++)
      await rows.nth(i).locator('select').selectOption(where[(await rows.nth(i).locator('.ai-txt').innerText()).trim()]);
  }
  await page.click('#arcConf [data-conf="4"]');
  await page.click('#arcSubmit');
}
const WAYS = {
  'close and reopen': async (page, id) => { await page.evaluate(() => closeArc()); await openMod(page, id); },
  'page reload': async (page, id) => { await page.reload(); await ready(page); await openMod(page, id); },
};

/* ══ E1. The attempt owns its hints and its clock ═══════════════════════════ */
async function e1() {
  for (const [way, leave] of Object.entries(WAYS)) {
    const { ctx, page } = await open({ clock: true });
    // hint
    await seed(page, { [SUB]: 'PHASE_2_GATE' });
    await openMod(page, SUB);
    ok(`E1 ${way}: a first opening shows no resume note`, await page.locator('#arcResumed').count() === 0);
    await page.click('#arcHint');
    ok(`E1 ${way}: a hint is on screen (precondition)`, await hints(page) === 1);
    const first = await page.locator('#arcHintBody .arc-hint').first().innerText();
    await leave(page, SUB);
    ok(`E1 ${way}: the revealed hint is still shown`, await hints(page) === 1 && await page.locator('#arcHintBody .arc-hint').first().innerText() === first);
    ok(`E1 ${way}: the screen says the attempt was resumed`, /1 hint/.test(await page.locator('#arcResumed').innerText().catch(() => '')));
    await answerRight(page);
    let l = await lastGate(page, SUB);
    ok(`E1 ${way}: right answers were scored (precondition)`, l?.raw_accuracy === 1, JSON.stringify(l));
    ok(`E1 ${way}: a hinted skill gate does not clear`, await st(page, SUB) === 'PHASE_2_GATE', await st(page, SUB));
    ok(`E1 ${way}: the log records the hint`, l?.hints_used === 1, JSON.stringify(l));
    // time
    await seed(page, { [SUB]: 'PHASE_2_GATE' });
    await page.evaluate(() => closeArc()); await openMod(page, SUB);
    const E = await page.evaluate(() => ARC_UI.module.gate.expected_duration_s);
    await ctx.clock.fastForward((E + 30) * 1000);
    await leave(page, SUB);
    await answerRight(page);
    l = await lastGate(page, SUB);
    ok(`E1 ${way}: an over-time skill gate does not clear`, await st(page, SUB) === 'PHASE_2_GATE', await st(page, SUB));
    ok(`E1 ${way}: latency runs from the first opening`, l?.latency_ms >= (E + 30) * 1000, JSON.stringify(l));
    ok(`E1 ${way}: … and no hint is charged`, l?.hints_used === 0);
    await ctx.close();
  }

  // Submission ends the attempt: the next one is clean, whether the learner
  // presses Continue or closes on the result screen.
  for (const [how, next] of Object.entries({
    'Continue': page => page.click('#arcNext'),
    'closing the result': async page => { await page.evaluate(() => closeArc()); await openMod(page, SUB); },
  })) {
    const { ctx, page } = await open({ clock: true });
    await seed(page, { [SUB]: 'PHASE_2_GATE' });
    await openMod(page, SUB);
    await page.click('#arcHint');
    await ctx.clock.fastForward(600_000);
    await answerRight(page);
    ok(`E1 after ${how}: the assisted attempt failed (precondition)`, await st(page, SUB) === 'PHASE_2_GATE');
    await next(page);
    ok(`E1 after ${how}: the new attempt starts with no hints shown`, await hints(page) === 0);
    await answerRight(page);
    ok(`E1 after ${how}: an unaided new attempt clears`, await st(page, SUB) === 'PHASE_3_SYNTHESIS', JSON.stringify(await lastGate(page, SUB)));
    await ctx.close();
  }

  // CONCEPT gates may be cleared with a hint, but q must still pay for it; and
  // one module's hint is never charged to another.
  const { ctx, page } = await open({ clock: true });
  await seed(page, { [CIA]: 'PHASE_2_GATE', [SUB]: 'PHASE_2_GATE' });
  await openMod(page, CIA);
  await page.click('#arcHint');
  await page.evaluate(() => closeArc());
  await openMod(page, SUB);
  ok('E1 per module: another module opens with no hints', await hints(page) === 0);
  await answerRight(page);
  ok('E1 per module: … and clears unaided', await st(page, SUB) === 'PHASE_3_SYNTHESIS', await st(page, SUB));
  await page.evaluate(() => closeArc());
  await openMod(page, CIA);
  const total = await page.evaluate(() => ARC_UI.module.gate.hints.length);
  const [h1, h2] = await page.evaluate(() => ARC_UI.module.gate.hints);
  if (total > 1) {
    await page.click('#arcHint');
    const shown = await page.$$eval('#arcHintBody .arc-hint', xs => xs.map(x => x.textContent));
    ok('E1 concept: the next hint follows the resumed one', shown.join('|') === [h1, h2].join('|'), shown.join('|'));
  }
  ok('E1 concept: the hint button is spent once all are shown', await page.locator('#arcHint').isDisabled());
  await answerRight(page);
  const l = await lastGate(page, CIA);
  ok('E1 concept: q is reduced by every hint across the reopen', l?.hints_used === total && l.computed_q <= 5 - total, JSON.stringify(l));
  await ctx.close();
}

/* ══ E2. Activation evicts old AEGIS caches and nothing else ════════════════ */
async function e2() {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(BASE + 'blank.html');
  await page.evaluate(async () => {
    for (const k of ['aegis-v1.1.0', 'aegis-v1.8.0-old', 'volta-test', 'my-aegis-notes'])
      await (await caches.open(k)).put('./probe', new Response(k));
  });
  await page.goto(BASE + 'index.html');
  const keys = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    for (let i = 0; i < 100 && r.active.state !== 'activated'; i++) await new Promise(f => setTimeout(f, 50));
    return caches.keys();
  });
  const current = readFileSync(ROOT + 'sw.js', 'utf8').match(/CACHE = '([^']+)'/)[1];
  ok('E2: the current cache exists (precondition: the worker activated)', keys.includes(current), keys.join(', '));
  ok('E2: old AEGIS caches are deleted', !keys.includes('aegis-v1.1.0') && !keys.includes('aegis-v1.8.0-old'), keys.join(', '));
  ok('E2: volta-test survives activation', keys.includes('volta-test'), keys.join(', '));
  ok('E2: a key that only contains "aegis-" survives too', keys.includes('my-aegis-notes'), keys.join(', '));
  const body = await page.evaluate(async () => (await (await (await caches.open('volta-test')).match('./probe'))?.text()));
  ok('E2: … with its contents', body === 'volta-test', String(body));
  await ctx.close();
}

/* ══ E3. Ticking everything is not recall ═══════════════════════════════════ */
async function e3() {
  const { ctx, page } = await open();
  for (const id of [CIA, CTRL]) {
    const short = id.split('.').pop();
    const start = async () => {
      await seed(page, { [id]: 'PHASE_4_SPACED_QUEUE' });
      await page.evaluate(id => {   // a 10-day interval, due an hour ago → the APPLICATION drill
        const c = fsrsNew(new Date()), t = Date.now() - 3600e3;
        c.due = new Date(t).toISOString(); c.last_review = new Date(t - 10 * 864e5).toISOString();
        arcCfg().cards[id] = c; save(); closeArc(); openArcModule(id);
      }, id);
    };
    const snap = () => page.evaluate(id => JSON.stringify([arcCfg().fsm[id], arcCfg().cards[id], arcCfg().log]), id);
    const drill = await page.evaluate(id => arcModule(id).drills.find(d => d.type === 'CONSTRUCT_SET'), id);
    const { correct_set: right, distractors: bad } = drill.validation_payload;
    const tick = async xs => { for (const x of xs) await page.locator(`#arcWidget [data-pick="${x}"]`).check(); };
    const verdict = () => page.locator('#arcContent .scn-feedback').innerText().catch(() => '');

    await start();
    ok(`E3 ${short}: the select-all drill is the one on screen (precondition)`, await page.locator('#arcWidget [data-pick]').count() === right.length + bad.length);
    const before = await snap();
    await tick([...right, ...bad]);
    await page.click('#arcDrill');
    ok(`E3 ${short}: ticking everything is not "Recalled"`, await page.locator('#arcContent .scn-feedback').count() === 0);
    ok(`E3 ${short}: … nothing is recorded: state, schedule and log unchanged`, await snap() === before);
    ok(`E3 ${short}: … and the screen says why`, /every option/i.test(await page.locator('.arc-refuse').innerText().catch(() => '')));
    // the same screen still takes a real answer
    if (await page.locator('#arcDrill').count()) {
      for (const x of bad) await page.locator(`#arcWidget [data-pick="${x}"]`).uncheck();
      await page.click('#arcDrill');
      ok(`E3 ${short}: the right set is then recalled`, /recalled/i.test(await verdict()), await verdict());
    }
    const good = await page.evaluate(() => arcCfg().log.at(-1));
    ok(`E3 ${short}: … and logged as passed`, good?.passed === true && good.computed_q === 5, JSON.stringify(good));

    await start();
    await tick(bad);
    await page.click('#arcDrill');
    ok(`E3 ${short}: only wrong options lapses`, /lapsed/i.test(await verdict()), await verdict());

    // the threshold half, independent of the refusal
    const p = await page.evaluate(d => { const vp = d.validation_payload;
      return ARC.engine.isPassed(ARC.engine.scoreAccuracy('set_f1', { selected: [...vp.correct_set, ...vp.distractors], correct_set: vp.correct_set }), d.pass_threshold); }, drill);
    ok(`E3 ${short}: ticking everything does not meet the pass threshold`, p === false);
    // Since ARC 4.4.0 the engine alone stops tick-everything, so check the exact-set threshold itself.
    const one = await page.evaluate(d => { const vp = d.validation_payload;
      return [[], vp.distractors.slice(0, 1)].map(x => ARC.engine.isPassed(ARC.engine.scoreAccuracy('set_f1', { selected: [...vp.correct_set, ...x], correct_set: vp.correct_set }), d.pass_threshold)); }, drill);
    ok(`E3 ${short}: the exact set meets it, and one wrong pick more does not`, one.join() === 'true,false', one.join());
  }
  await ctx.close();
}

/* ══ E4. Spec row 18: REVIEW reschedules earned credit, never creates it ════ */
async function e4() {
  const A = await import(pathToFileURL(resolve(ROOT, 'arc/engine/arc-core.mjs')).href);
  const NOW = 1_800_000_000_000, H = 3600_000;
  const gate = { expected_duration_s: 60, pass_threshold: { min_correct: 4, item_count: 4 } };
  const submit = n => ({ type: 'GATE_SUBMIT', gate, submission: { raw_accuracy: n / 4, correct_count: n, item_count: 4, hints_used: 0, latency_ms: 1000 } });
  const miss = submit(3), hit = submit(4);
  // Every state is REACHED from LOCKED by real events (§3.8), never assigned.
  const toGate = [{ type: 'PREREQ_RESOLVED' }, { type: 'PREQUESTION_DONE' }, { type: 'CHUNK_DONE' }];
  const toQueue = [...toGate, hit, { type: 'REFLECTION_DONE' }, { type: 'CLOCK_TICK', now: NOW + 25 * H }];
  const PATHS = {
    LOCKED: [], PHASE_0_PREQUESTION: toGate.slice(0, 1), PHASE_1_CHUNK: toGate.slice(0, 2), PHASE_2_GATE: [...toGate, miss],
    PHASE_3_SYNTHESIS: [...toGate, hit], CONSOLIDATION_PENDING: [...toGate, hit, { type: 'REFLECTION_DONE' }],
    PHASE_4_SPACED_QUEUE: [...toQueue, { type: 'DRILL', q: 5, next_interval_days: 12 }],
    NEEDS_RECALIBRATION: [...toQueue, { type: 'DRILL', q: 1 }],
    MASTERED: [...toQueue, { type: 'DRILL', q: 5, next_interval_days: 90 }],
  };
  const MOVES = ['PHASE_4_SPACED_QUEUE', 'MASTERED'];
  ok('E4: every engine state is covered', A.STATES.every(s => s in PATHS) && Object.keys(PATHS).length === A.STATES.length);

  for (const profile of ['CONCEPT', 'SKILL']) {
    const ctx = { profile, now: NOW, has_prequestion: true };
    const cvc = (s, p) => A.step(s, { type: 'CONTENT_VERSION_CHANGE', ...(p ? { invalidation_policy: p } : {}) }, ctx);
    for (const [name, path] of Object.entries(PATHS)) {
      const s = A.run(profile, 'LOCKED', path, ctx), L = `E4 ${profile} ${name}`;
      ok(`${L}: reached (precondition)`, s.state === name, s.state);
      const was = JSON.stringify(s);
      for (const p of ['REVIEW', undefined]) {        // REVIEW is also the default
        const n = cvc(s, p), P = p || 'default';
        if (MOVES.includes(name)) {
          ok(`${L} ${P}: back to Phase 4 at Day 1`, n.state === 'PHASE_4_SPACED_QUEUE' && n.interval_days === 1, JSON.stringify(n));
          ok(`${L} ${P}: previously_mastered only if it was mastered`, n.previously_mastered === (name === 'MASTERED'), String(n.previously_mastered));
        } else ok(`${L} ${P}: nothing changes`, JSON.stringify(n) === was, JSON.stringify(n));
      }
      ok(`${L} PRESERVE: nothing changes`, JSON.stringify(cvc(s, 'PRESERVE')) === was);
      ok(`${L} INVALIDATE: back to LOCKED`, cvc(s, 'INVALIDATE').state === 'LOCKED');
      ok(`${L}: the input state is never mutated`, JSON.stringify(s) === was);
      // the actual harm: good reviews alone must not reach MASTERED without a gate
      if (!MOVES.includes(name)) {
        let k = cvc(s, 'REVIEW');
        for (const d of [1, 5, 20, 90]) k = A.step(k, { type: 'DRILL', q: 5, next_interval_days: d }, ctx);
        ok(`${L}: an update plus good reviews does not reach MASTERED`, k.state !== 'MASTERED', k.state);
      }
    }
    const lapsed = A.run(profile, 'LOCKED', [...PATHS.NEEDS_RECALIBRATION, hit], ctx);
    ok(`E4 ${profile}: has_lapsed survives REVIEW`, lapsed.has_lapsed === true && cvc(lapsed, 'REVIEW').has_lapsed === true);
  }

  // Nothing else moved: every other (state, event) agrees with the 4.3.0 engine.
  let old = null;
  try { old = await import('data:text/javascript;base64,' + execFileSync('git', ['-C', join(import.meta.dirname, '..'), 'show', '6db604e:arc-core.mjs']).toString('base64')); } catch {}
  ok('E4: the 4.3.0 engine is available to compare with (needs full history)', old?.SPEC_VERSION === '4.3.0');
  if (old) {
    const evs = [...toGate, hit, miss, { type: 'REFLECTION_DONE' }, { type: 'CLOCK_TICK', now: NOW }, { type: 'CLOCK_TICK', now: NOW + 25 * H },
      { type: 'DRILL', q: 5, next_interval_days: 12 }, { type: 'DRILL', q: 5, next_interval_days: 90 }, { type: 'DRILL', q: 1 },
      { type: 'CONTENT_VERSION_CHANGE', invalidation_policy: 'PRESERVE' }, { type: 'CONTENT_VERSION_CHANGE', invalidation_policy: 'INVALIDATE' }];
    const diff = [];
    for (const profile of ['CONCEPT', 'SKILL']) for (const [name, path] of Object.entries(PATHS)) for (const ev of evs) {
      const ctx = { profile, now: NOW, has_prequestion: true }, s = A.run(profile, 'LOCKED', path, ctx);
      if (JSON.stringify(A.step(s, ev, ctx)) !== JSON.stringify(old.step(s, ev, ctx))) diff.push(`${profile} ${name} ${ev.type}`);
    }
    ok('E4: every other transition matches ARC 4.3.0', diff.length === 0, diff.join(', '));
  }
  // §12.9: one version across the engine, the manifest and the module schema
  const man = JSON.parse(readFileSync(ROOT + 'modules/index.json', 'utf8')).spec_version;
  const sch = JSON.parse(readFileSync(new URL('../arc/schema/arc-module.schema.json', import.meta.url), 'utf8')).$id;
  ok('E4: engine, manifest and schema declare one ARC version', man === A.SPEC_VERSION && sch.includes(`/${A.SPEC_VERSION}/`), [A.SPEC_VERSION, man, sch].join(' '));
}

/* ══ E5. ARC 4.4.0 in the app: set results, tick-everything, module overrides ═ */
async function e5() {
  const LP = 'isc2.cc.d3.least-privilege', { ctx, page } = await open();
  const set = await page.evaluate(id => arcModule(id).gate.validation_payload, LP), [a, b, c, d] = set.correct_set, [x, y] = set.distractors;
  // Real checkboxes, real submit; the result is what the learner reads.
  const answer = async (picks, state = 'PHASE_2_GATE') => {
    await page.evaluate(() => closeArc());
    await seed(page, { [LP]: state });
    await openMod(page, LP);
    const boxes = page.locator('#arcWidget [data-pick]');
    for (let i = 0; i < await boxes.count(); i++) if (picks.includes(await boxes.nth(i).getAttribute('data-pick'))) await boxes.nth(i).check();
    ok(`E5: ${picks.length} boxes ticked (precondition)`, await page.locator('#arcWidget [data-pick]:checked').count() === picks.length);
    await page.click('#arcConf [data-conf="4"]'); await page.click('#arcSubmit');
    return page.locator('#arcContent').innerText();
  };
  for (const [name, picks, right, extra] of [['3 right, 1 wrong', [a, b, c, x], 3, 1], ['4 right, 1 wrong', [a, b, c, d, x], 4, 1], ['1 right, 2 wrong', [a, x, y], 1, 2], ['2 right, none wrong', [a, b], 2, 0]]) {
    const said = await answer(picks), want = `${right} of 4 needed selected${extra ? `, plus ${extra} that should not be there` : ' —'}`;
    ok(`E5: ${name}: the result counts what was ticked`, said.includes(want), said);
    ok(`E5: ${name}: the gate does not clear`, await st(page, LP) === 'PHASE_2_GATE', await st(page, LP));
  }
  await answer([a, b, c, d]);
  ok('E5: the exact set clears', await st(page, LP) === 'PHASE_3_SYNTHESIS', await st(page, LP));

  // A min_correct set gate: legal, and until ARC 4.4.0 cleared by ticking everything.
  await page.evaluate(id => { arcModule(id).gate.pass_threshold = { min_correct: 4, item_count: 4 }; }, LP);
  for (const from of ['PHASE_2_GATE', 'NEEDS_RECALIBRATION']) {
    await answer([...set.correct_set, ...set.distractors], from);
    ok(`E5: ticking everything does not clear a min_correct set gate from ${from}`, await st(page, LP) === from, await st(page, LP));
  }
  await answer(set.correct_set);
  ok('E5: the exact set clears a min_correct set gate', await st(page, LP) === 'PHASE_3_SYNTHESIS', await st(page, LP));

  // §5.3: the app passes a module's own parameters to the engine.
  const waits = await page.evaluate(id => [undefined, 1].map(h => {
    const m = arcModule(id); if (h) m.consolidation_hours = h;
    arcCfg().fsm[id] = { ...ARC.engine.initialState('LOCKED'), state: 'PHASE_3_SYNTHESIS' };
    return Math.round((arcStep(id, { type: 'REFLECTION_DONE' }).consolidation_until - Date.now()) / 36e5);
  }), LP);
  ok('E5: a module can set its own consolidation time, and the default is 24 hours', waits.join() === '24,1', waits.join());
  await ctx.close();
}

for (const [n, f] of Object.entries({ E1: e1, E2: e2, E3: e3, E4: e4, E5: e5 })) {
  if (process.env.ONLY && process.env.ONLY !== n) continue;
  try { await f(); } catch (e) { fail++; fails.push(`${n} EXCEPTION: ${e.message.split('\n')[0]}`); }
}
ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close(); server.close();
console.log('\nEngine issues — attempt continuity, cache eviction, select-all drills, content updates');
console.log('─'.repeat(58));
console.log(`  ${pass} checks passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('  PASS\n');
