/**
 * v1.9.0 — guess first, the explained guess, and the module status page.
 *
 * What must hold:
 *   G. With ARC on, no reading is on screen before a guess, by either route, and
 *      nobody is ever stopped by it ("Not sure" always continues).
 *   X. The explanation sits between the guess and the reading, in all modules.
 *   L. Before a pass, no screen names a missed question or its answer: the gate
 *      asks the same fixed questions, so that would let a retry be passed from
 *      memory. After a pass they show. After a lapse they are gone again.
 *   N. Looking at the status page changes nothing.
 * Each assertion has a fault in fault-inject.mjs (G*).
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = process.env.APP_ROOT || import.meta.dirname + '/../';
const REPO = join(import.meta.dirname, '..');
const PORT = Number(process.env.PORT_BASE || 8871);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
// The last release before guess-first: the "ARC off is identical" reference.
const V183 = execFileSync('git', ['-C', REPO, 'show', 'df15be3:index.html'], { encoding: 'utf8', maxBuffer: 1 << 24 });
const server = createServer((req, res) => {
  const n = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  let b; try { b = n === 'v183.html' ? V183 : readFileSync(ROOT + n); } catch { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': TYPES[n.slice(n.lastIndexOf('.'))] || 'application/octet-stream' });
  res.end(b);
}).listen(PORT);
const BASE = `http://127.0.0.1:${PORT}/`;

let pass = 0, fail = 0; const fails = [];
const ok = (n, c, d) => { if (c) pass++; else { fail++; fails.push(n + (d !== undefined ? ` — ${String(d).slice(0, 260)}` : '')); if (process.env.FAULT_FAST) console.log('  ✗ ' + fails.at(-1)); } };
const browser = await chromium.launch();
const errors = [];
const CIA = 'isc2.cc.d1.cia-triad', IR = 'isc2.cc.d2.incident-response', LP = 'isc2.cc.d3.least-privilege',
  SUB = 'isc2.cc.d4.subnetting', SA = 'isc2.cc.d5.security-awareness', LOG = 'isc2.cc.d5.logging-monitoring', GOV = 'isc2.cc.d1.governance';

async function open({ width = 390, file = 'index.html', arc = true, seed = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  await ctx.addInitScript(seed => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1');
    localStorage.setItem('aegis.state.v1', JSON.stringify(seed || { lastSeenVersion: '__returning__' })); } } catch {} }, seed);
  ctx.setDefaultTimeout(4000);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + file);
  await page.evaluate(async arc => { state.lastSeenVersion = APP_VERSION; closeWhatsNew(); state.lastWelcomeSeen = today(); save();
    if (arc) { arcCfg().enabled = true; save(); await loadArcCorpus(); } }, arc);
  // A save with ARC already on starts loading at boot, so wait for whichever load is running.
  if (arc) { await page.waitForFunction(() => ARC.status === 'ready'); await page.evaluate(() => { syncArcButtons(); render(); }); }
  return { ctx, page };
}
const setup = (page, fsm = {}, extra = {}) => page.evaluate(([fsm, extra]) => {
  closeArc(); closeLesson();
  const a = arcCfg(); a.fsm = {}; a.cards = {}; a.log = []; a.attempts = {}; state.termsMissed = {};
  for (const [id, st] of Object.entries(fsm)) a.fsm[id] = { ...ARC.engine.initialState('LOCKED'), state: st, ...(extra[id] || {}) };
  save(); render();
}, [fsm, extra]);
const st = (page, id) => page.evaluate(id => arcCfg().fsm[id]?.state || 'LOCKED', id);
const text = (page, sel) => page.evaluate(sel => document.querySelector(sel)?.textContent || '', sel);
const click = async (page, sel, name) => { try { await page.click(sel); return true; } catch { ok(`${name || sel} — there to press`, false); return false; } };

/* ══ G. Learn opens on the guess, for every topic with a lesson ═════════════ */
{
  const { ctx, page } = await open();
  const topics = await page.evaluate(() => Object.entries(ARC_OBJECTIVE_MAP).filter(([k]) => LESSONS[k])
    .map(([k, id]) => ({ k, id, n: arcModule(id).content.prequestion.options.length, answer: arcModule(id).content.prequestion.answer })));
  ok('G: 18 ARC topics have a classic lesson (precondition)', topics.length === 18, topics.length);
  // What the reader would recognise as the lesson: its own first paragraph.
  const lead = k => page.evaluate(k => { const d = document.createElement('div'); d.innerHTML = LESSONS[k].html; return d.querySelector('p').textContent.trim().slice(0, 60); }, k);
  for (const t of topics) {
    const first = await lead(t.k);
    for (let i = 0; i < t.n; i++) {
      await setup(page);                                   // everything LOCKED, prerequisites unmet
      await page.evaluate(k => openLesson(k), t.k);
      if (i === 0) {
        ok(`G ${t.k}: Learn shows the guess`, await page.locator('#lessonContent #arcPQ .choice').count() === t.n);
        ok(`G ${t.k}: … and none of the lesson`, !(await text(page, '#lessonContent')).includes(first));
        ok(`G ${t.k}: … and no "mark complete" yet`, !(await page.locator('#lessonDone').isVisible()));
      }
      if (!await click(page, `#lessonContent #arcPQ [data-i="${i}"]`, `G ${t.k} option ${i}`)) continue;
      const mid = await text(page, '#lessonContent');
      ok(`X ${t.k}/${i}: the explanation shows before the lesson`, await page.locator('#lessonContent #arcWhy').count() === 1 && !mid.includes(first));
      await click(page, '#lessonContent #arcGuessNext', `G ${t.k}/${i} continue`);
      ok(`G ${t.k}/${i}: every answer reaches the lesson`, (await text(page, '#lessonContent')).includes(first) && await page.locator('#lessonDone').isVisible());
      ok(`G ${t.k}/${i}: the module has not started`, await st(page, t.id) === 'LOCKED');
    }
  }
  // through the real button, with new material paused by overdue reviews
  await setup(page, { [CIA]: 'PHASE_4_SPACED_QUEUE' });
  await page.evaluate(id => { const c = fsrsNew(new Date()); c.due = new Date(Date.now() - 60 * 3600e3).toISOString(); arcCfg().cards[id] = c; save(); switchView('domains'); selectDomain(0); }, CIA);
  ok('G: new material is paused (precondition)', await page.evaluate(() => arcOverdueBlocksNewMaterial().blocked));
  await click(page, '.learn-btn[data-lesson="d1_1"]');
  await click(page, '#lessonContent #arcPQ .choice >> nth=-1', 'Not sure');
  await click(page, '#lessonContent #arcGuessNext');
  ok('G: a paused module still gives its lesson after "Not sure"', (await text(page, '#lessonContent')).includes(await lead('d1_1')));
  await page.evaluate(() => closeLesson());

  /* one guess per topic, whichever route asks first */
  await setup(page);
  await page.evaluate(() => openLesson('d1_0'));
  await click(page, '#lessonContent #arcPQ [data-i="0"]');
  await page.evaluate(() => { closeLesson(); openLesson('d1_0'); });
  ok('G: closed on the explanation → reopens on the explanation', await page.locator('#lessonContent #arcWhy').count() === 1 && await page.locator('#lessonContent #arcPQ').count() === 0);
  await page.reload();
  await page.waitForFunction(() => ARC.status === 'ready');
  await page.evaluate(() => { closeWhatsNew(); syncArcButtons(); openLesson('d1_0'); });
  ok('G: … and after a reload too', await page.locator('#lessonContent #arcWhy').count() === 1);
  await click(page, '#lessonContent #arcGuessNext');
  await page.evaluate(() => { closeLesson(); openLesson('d1_0'); });
  ok('G: Learn never asks a second time', await page.locator('#lessonContent #arcPQ, #lessonContent #arcWhy').count() === 0);
  await page.evaluate(id => { closeLesson(); openArcStatus(id); }, CIA);
  await click(page, '#arcStatusGo', 'Begin');
  ok('G: the ARC loop shows that guess instead of asking again', await st(page, CIA) === 'PHASE_0_PREQUESTION' && await page.locator('#arcContent #arcPQ').count() === 0 && await page.locator('#arcContent #arcWhyNot').count() === 1);
  await click(page, '#arcContent #arcGuessNext');
  ok('G: … then moves on to the reading', await st(page, CIA) === 'PHASE_1_CHUNK' && await page.locator('#arcRead').count() === 1);
  const log = await page.evaluate(id => arcCfg().log.filter(e => e.module_id === id && e.site === 'prequestion'), CIA);
  ok('G: exactly one guess on record, the first one', log.length === 1 && log[0].answer === 0, JSON.stringify(log));
  await page.evaluate(() => { closeArc(); openLesson('d1_0'); });
  ok('G: past Phase 0, Learn opens the lesson', await page.locator('#lessonContent #arcPQ, #lessonContent #arcWhy').count() === 0);
  await setup(page, { [CIA]: 'PHASE_2_GATE' });
  await page.evaluate(() => openLesson('d1_0'));
  ok('G: a learner already past Phase 0 is never asked, even with no guess on record', await page.locator('#lessonContent #arcPQ').count() === 0);

  await setup(page);
  await page.evaluate(() => { arcCfg().enabled = false; openLesson('d1_0'); });
  ok('G: ARC switched off again → Learn opens without a guess', await page.locator('#lessonContent #arcPQ').count() === 0 && await page.locator('#lessonDone').isVisible());
  await page.evaluate(() => { arcCfg().enabled = true; });
  /* modules not loaded, or a module without the new fields */
  await setup(page);
  await page.evaluate(() => { ARC.status = 'unavailable'; openLesson('d1_0'); });
  ok('G: modules unavailable → Learn opens as before', await page.locator('#lessonContent #arcPQ').count() === 0 && await page.locator('#lessonDone').isVisible());
  await page.evaluate(id => { closeLesson(); ARC.status = 'ready'; const p = arcModule(id).content.prequestion; delete p.why; delete p.answer; openArcModule(id); arcStep(id, { type: 'PREREQ_RESOLVED' }); renderArc(); }, CIA);
  await click(page, '#arcContent #arcPQ .choice');
  ok('X: a module with no explanation falls back to guess, then reading', await st(page, CIA) === 'PHASE_1_CHUNK');
  await ctx.close();
}

/* ══ X. The ARC loop explains every option of every module ══════════════════ */
{
  const { ctx, page } = await open();
  const mods = await page.evaluate(() => ARC.modules.map(m => ({ id: m.id, p: m.content.prequestion, read: m.content.reading_markdown.match(/^[A-Z][^\n*]{40,}/m)[0].slice(0, 40) })));
  for (const { id, p, read } of mods) for (let i = 0; i < p.options.length; i++) {
    await setup(page, { [id]: 'PHASE_0_PREQUESTION' });
    await page.evaluate(id => openArcModule(id), id);
    if (!await click(page, `#arcContent #arcPQ [data-i="${i}"]`, `X ${id}/${i}`)) continue;
    const r = await page.evaluate(() => ({ t: document.getElementById('arcContent').textContent, why: document.querySelector('#arcWhy p')?.textContent, not: document.querySelector('#arcWhyNot p')?.textContent || null,
      right: document.querySelector('#arcGuessResult .right span')?.textContent }));
    const s = id.split('.').pop();
    ok(`X ${s}/${i}: why the answer is right`, r.why === p.why && r.right === p.options[p.answer], JSON.stringify(r));
    ok(`X ${s}/${i}: ${p.why_not[i] ? 'why this guess is wrong' : 'no "why not" for a right guess or Not sure'}`, r.not === p.why_not[i], r.not);
    ok(`X ${s}/${i}: before the reading, state not moved`, !r.t.includes(read) && await st(page, id) === 'PHASE_0_PREQUESTION');
  }
  await ctx.close();
}

/* ══ L. What a failed gate gives away ═══════════════════════════════════════ */
{
  const { ctx, page } = await open();
  // submit through the app with a chosen draft, then read the result screen and the status page
  const submit = (id, kind) => page.evaluate(([id, kind]) => {
    openArcModule(id);
    const g = ARC_UI.module.gate, vp = g.validation_payload, met = vp.accuracy_metric; let d;
    if (met === 'bucket_assignment') { const names = Object.keys(vp.buckets); d = {}; let k = 0;
      for (const b of names) for (const it of vp.buckets[b]) d[it] = (kind === 'wrong' || (kind === 'one' && k++ === 0)) ? names[(names.indexOf(b) + 1) % names.length] : b; }
    if (met === 'kendall_tau') { d = vp.correct.slice(); if (kind === 'wrong') d.reverse(); }
    if (met === 'set_f1') d = kind === 'wrong' ? [vp.correct_set[0], ...vp.distractors.slice(0, 2)] : vp.correct_set.slice();
    if (met === 'correct_slot_ratio') d = vp.accept.map((a, i) => kind === 'wrong' || kind === 'slot' + i ? 'zzz' : a[0]);
    ARC_UI.draft = d; arcSetConfidence(3); const r = arcSubmitGate(); renderArc();
    const screen = document.getElementById('arcContent').textContent;
    openArcStatus(id);
    const w = document.querySelector('[data-sec="wrong"]');
    return { r: { passed: r.passed, state: r.state, correct: r.scored.correct_count }, screen, status: document.getElementById('arcContent').textContent, wrong: w.textContent,
      chips: [...w.querySelectorAll('.arc-chip')].map(x => x.textContent), boxes: w.querySelectorAll('.arc-miss').length };
  }, [id, kind]);
  const secrets = await page.evaluate(() => Object.fromEntries(ARC.modules.map(m => { const v = m.gate.validation_payload;
    return [m.id, [...Object.values(v.buckets || {}).flat(), ...(v.correct || []), ...(v.correct_set || []), ...(v.distractors || []), ...(v.accept || []).map(a => a[0]).filter(x => x.length > 2)]]; })));
  for (const [id, items] of Object.entries(secrets)) {
    const s = id.split('.').pop();
    await setup(page, { [id]: 'PHASE_2_GATE' });
    const w = await submit(id, 'wrong');
    ok(`L ${s}: the wrong answer fails (precondition)`, !w.r.passed && w.r.state === 'PHASE_2_GATE', JSON.stringify(w.r));
    ok(`L ${s}: result screen names no gate item`, items.every(x => !w.screen.includes(x)), items.find(x => w.screen.includes(x)));
    ok(`L ${s}: status page names no gate item`, items.every(x => !w.status.includes(x)), items.find(x => w.status.includes(x)));
    ok(`L ${s}: … and shows ideas to go back over, on both`, w.chips.length > 0 && w.chips.every(c => w.screen.includes(c)), JSON.stringify(w.chips));
    ok(`L ${s}: … with no question boxes`, w.boxes === 0);
    const p = await submit(id, 'right');
    ok(`L ${s}: then a right answer passes (precondition)`, p.r.passed && p.r.state === 'PHASE_3_SYNTHESIS', JSON.stringify(p.r));
    ok(`L ${s}: after passing, the missed questions show`, p.boxes > 0 && items.some(x => p.wrong.includes(x)), p.wrong);
    const lapsed = await page.evaluate(id => { arcCfg().fsm[id].state = 'NEEDS_RECALIBRATION'; openArcStatus(id); return document.getElementById('arcContent').textContent; }, id);
    ok(`L ${s}: after a lapse they are hidden again`, items.every(x => !lapsed.includes(x)), items.find(x => lapsed.includes(x)));
  }
  // where the usual label would itself be the answer
  await setup(page, { [LOG]: 'PHASE_2_GATE' });
  const yn = await submit(LOG, 'slot4');
  ok('L logging: the yes/no finding is never named', !yn.r.passed && yn.chips.join() === 'Time span and outcome' && !/succeed/.test(yn.wrong), yn.wrong);
  await setup(page, { [LOG]: 'PHASE_2_GATE' });
  const span = await submit(LOG, 'slot3');
  ok('L logging: … and reads the same as missing the time span', span.wrong === yn.wrong, span.wrong);
  await setup(page, { [SA]: 'PHASE_2_GATE' });
  const ph = await submit(SA, 'wrong');
  ok('L phishing: neither category is named', ph.chips.join() === 'Telling phishing from genuine mail', ph.chips.join());
  await setup(page, { [CIA]: 'PHASE_2_GATE' });
  const one = await submit(CIA, 'one');
  ok('L CIA: one miss passes, and shows exactly that question with both answers', one.r.passed && one.boxes === 1 && /Confidentiality/.test(one.wrong) && /Integrity/.test(one.wrong), one.wrong);
  ok('L CIA: recording the miss leaves the score alone', one.r.correct === 5, one.r.correct);
  await setup(page, { [SUB]: 'PHASE_2_GATE' });
  const sb = await submit(SUB, 'slot1');
  ok('L subnetting: names the blank that was wrong, not its value', sb.chips.join() === 'Broadcast address', sb.chips.join());
  // right but over time: not a miss, and no answers yet
  await setup(page, { [SUB]: 'PHASE_2_GATE' });
  const slow = await page.evaluate(id => { arcCfg().attempts = { [id]: { hints: 1, startedAt: Date.now() } }; openArcModule(id);
    ARC_UI.draft = ARC_UI.module.gate.validation_payload.accept.map(a => a[0]); arcSetConfidence(3); arcSubmitGate(); openArcStatus(id);
    return document.querySelector('[data-sec="wrong"]').textContent; }, SUB);
  ok('L subnetting: right but hinted reads as not fluent, with no answers', /not fluent/.test(slow) && !/172\.16/.test(slow), slow);
  // third miss: straight back to the reading, saying why
  await setup(page, { [CIA]: 'PHASE_2_GATE' }, { [CIA]: { consecutive_failures: 2, gate_attempts: 2 } });
  const two = await page.evaluate(id => { openArcStatus(id); return document.getElementById('arcStand')?.textContent || ''; }, CIA);
  ok('L: status counts the misses and warns before the last', /2 misses so far\. One more sends you back/.test(two) && /attempt 3/.test(two), two);
  const back = await submit(CIA, 'wrong');
  ok('L: three misses → the reading says so and names the ideas', back.r.state === 'PHASE_1_CHUNK' && /3 misses in a row/.test(back.screen) && back.chips.length > 0 && secrets[CIA].every(x => !back.screen.includes(x)), back.screen.slice(0, 200));
  // reviews: the score only, because the same question comes back
  await setup(page, { [CIA]: 'PHASE_4_SPACED_QUEUE' });
  const rv = await page.evaluate(id => { const d = arcDrillFor(id); arcSubmitDrill(id, d, d.validation_payload.accept.map((a, i) => i ? a[0] : 'zzz')); openArcStatus(id);
    return { t: document.querySelector('[data-sec="reviews"]').textContent, e: Object.keys(arcCfg().log.at(-1)) }; }, CIA);
  ok('L reviews: past result shown as a score, no answers kept', /Review 1/.test(rv.t) && /%/.test(rv.t) && !rv.e.includes('missed'), JSON.stringify(rv));
  await ctx.close();
}

/* ══ N. The status page: contents, and no side effects ══════════════════════ */
{
  const { ctx, page } = await open();
  const STATES = await page.evaluate(() => ARC.engine.STATES);
  for (const s of STATES) {
    await setup(page, { [CIA]: s }, { [CIA]: s === 'CONSOLIDATION_PENDING' ? { consolidation_until: Date.now() - 1000 } : {} });
    const r = await page.evaluate(id => { const snap = () => JSON.stringify([arcCfg(), state.objectives, state.srs, state.streak]);
      const before = snap(), disk = localStorage.getItem('aegis.state.v1'); openArcStatus(id);
      return { same: snap() === before && localStorage.getItem('aegis.state.v1') === disk, now: document.querySelectorAll('.arc-steps .now').length, done: document.querySelectorAll('.arc-steps .done').length,
        secs: [...document.querySelectorAll('[data-sec]')].map(x => x.dataset.sec).join(), go: !!document.getElementById('arcStatusGo') }; }, CIA);
    ok(`N ${s}: looking changes nothing`, r.same);
    ok(`N ${s}: all five sections`, r.secs === 'steps,reviews,wrong,terms,guess', r.secs);
    ok(`N ${s}: a next step to press`, r.go);
    ok(`N ${s}: one place marked "you are here"`, r.now === (s === 'LOCKED' || s === 'MASTERED' ? 0 : 1) && (s !== 'MASTERED' || r.done === 7), JSON.stringify(r));
  }
  const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
  ok('N: the page adds no duplicate element id', dup.length === 0, dup.join());
  await setup(page, { [IR]: 'LOCKED' });
  const before = await page.evaluate(id => { delete arcCfg().fsm[id]; save(); openArcStatus(id); return id in arcCfg().fsm; }, IR);
  ok('N: opening a module never touched does not create a record', before === false);
  ok('N: a locked module says what opens it', /Locked until The CIA Triad/.test(await text(page, '#arcStand')), await text(page, '#arcStand'));
  ok('N: no terms section where there is no classic lesson', await page.locator('[data-sec="terms"]').count() === 0);
  await click(page, '#arcReread');
  ok('G: the reading on the status page also starts with the guess', await page.locator('#arcContent #arcPQ').count() === 1);
  await click(page, '#arcContent #arcPQ .choice >> nth=-1'); await click(page, '#arcContent #arcGuessNext');
  ok('N: … and then opens, on a locked module with no Learn button', /Why a lifecycle at all/.test(await text(page, '#arcContent')) && await st(page, IR) === 'LOCKED');
  await click(page, '#arcBackStatus');
  ok('N: … and leads back to the status page', await page.locator('#arcStand').count() === 1);
  // from the gate, the reading is one tap away and the clock is not started by looking
  await setup(page, { [LOG]: 'PHASE_2_GATE' });
  await page.evaluate(id => openArcStatus(id), LOG);
  await click(page, '#arcReread');
  ok('N: at the gate the reading really is open', /Logs are the record/.test(await text(page, '#arcContent')));
  ok('N: … and no gate attempt has started', await page.evaluate(id => !arcCfg().attempts?.[id], LOG));
  // the ARC button opens status; the Today card and the exits go straight to the step
  await setup(page, { [CIA]: 'PHASE_2_GATE' });
  await page.evaluate(() => { switchView('domains'); selectDomain(0); });
  await click(page, `#domPanels [data-arc="${CIA}"]`);
  ok('N: the ARC button opens the status page', await page.locator('#arcStand').count() === 1 && await page.locator('#arcSubmit').count() === 0);
  await click(page, '#arcStatusGo');
  ok('N: … whose button opens the step', await page.locator('#arcSubmit').count() === 1);
  // scheduled, with something due elsewhere
  const future = d => page.evaluate(([id, d]) => { const c = fsrsNew(new Date()); c.due = new Date(Date.now() + d * 864e5 - 6e4).toISOString(); arcCfg().cards[id] = c; save(); }, [CIA, d]);
  await setup(page, { [CIA]: 'PHASE_4_SPACED_QUEUE', [GOV]: 'PHASE_4_SPACED_QUEUE' }); await future(4);
  await page.evaluate(id => openArcModule(id), CIA);
  ok('N: not due → when it is, and the review waiting elsewhere', /Next review in 4 days/.test(await text(page, '#arcStand')) && /1 review due elsewhere/.test(await text(page, '#arcStand')), await text(page, '#arcStand'));
  await click(page, '#arcStatusGo');
  ok('N: … and it opens that one', await page.evaluate(g => ARC_UI.moduleId === g && !!document.getElementById('arcDrill'), GOV));
  await setup(page, { [SUB]: 'MASTERED' });
  await page.evaluate(id => openArcStatus(id), SUB);
  ok('N: subnetting quotes its own 30-day mark, not 60', /reached 30 days/.test(await text(page, '[data-sec="reviews"]')), await text(page, '[data-sec="reviews"]'));

  /* terms */
  await setup(page, { [CIA]: 'PHASE_2_GATE' });
  await page.evaluate(() => openLesson('d1_0'));
  await click(page, '#lessonQuizBtn');
  const answer = right => page.evaluate(right => { const q = document.querySelector('#lessonQuizMount');
    const opts = [...q.querySelectorAll('#tqOpts .opt')], stem = q.querySelector('.q-text').textContent;
    const g = Object.entries(GLOSSARY), hit = o => { const t = o.querySelectorAll('span')[1].textContent; return g.find(([, x]) => stem === `What does ${x.t} mean?` ? x.def === t : (x.t === t && stem.includes(x.def.slice(0, 20)))); };
    const r = opts.find(hit), slug = hit(r)[0]; (right ? r : opts.find(o => o !== r)).click(); return slug; }, right);
  const slug = await answer(false);
  ok('N terms: a wrong answer is remembered', await page.evaluate(s => (state.termsMissed[s] || []).includes('d1_0') && JSON.parse(localStorage.getItem('aegis.state.v1')).termsMissed[s], slug).then(Boolean), slug);
  await page.evaluate(id => { closeLesson(); openArcStatus(id); }, CIA);
  ok('N terms: … and listed on that module', await page.locator(`[data-sec="terms"] [data-term="${slug}"]`).count() === 1);
  ok('N terms: … not on another', await page.evaluate(([g, s]) => { openArcStatus(g); return !document.querySelector(`[data-sec="terms"] [data-term="${s}"]`); }, [GOV, slug]));
  await page.evaluate(s => { closeArc(); openLesson('d1_0'); startTermQuiz([s], document.querySelector('#lessonQuizMount')); }, slug);
  await answer(true);
  ok('N terms: a right answer clears it', await page.evaluate(s => !(s in state.termsMissed), slug));
  await ctx.close();
}

/* ══ O. Old saves, and ARC off ══════════════════════════════════════════════ */
{
  const fsm = (state, x = {}) => ({ state, gate_attempts: 0, cumulative_attempts: 1, consecutive_failures: 0, pacing_flag: false, repetitions: 0, lapses: 0, has_lapsed: false, previously_mastered: false, consolidation_until: null, interval_days: 0, ...x });
  const seed = { lastSeenVersion: '1.8.3', objectives: { d1_0: true }, termsMastered: { cia: true }, arc: { enabled: true, cards: {},
    fsm: { [CIA]: fsm('PHASE_4_SPACED_QUEUE'), [GOV]: fsm('PHASE_2_GATE') },
    log: [{ module_id: CIA, site: 'prequestion', ts: '2026-12-01T10:00:00Z', answer: 0 }, { module_id: GOV, site: 'prequestion', ts: '2026-12-02T10:00:00Z', answer: 0 },
      { module_id: CIA, site: 'gate', ts: '2026-12-01T10:05:00Z', raw_accuracy: 5 / 6, correct_count: 5, item_count: 6, passed: true, computed_q: 4.1, state_after: 'PHASE_3_SYNTHESIS' }] } };
  const { ctx, page } = await open({ seed });
  const o = await page.evaluate(([c, g]) => { openArcStatus(c); const cia = document.getElementById('arcContent').textContent; openArcStatus(g);
    return { cia, gov: document.querySelector('[data-sec="guess"]').textContent, fsm: arcCfg().fsm, missed: state.termsMissed, mastered: state.termsMastered.cia }; }, [CIA, GOV]);
  ok('O: a v1.8.3 save keeps every state', o.fsm[CIA].state === 'PHASE_4_SPACED_QUEUE' && o.fsm[GOV].state === 'PHASE_2_GATE' && o.mastered === true && !!o.missed);
  ok('O: … its old guess is shown and explained', /You saidConfidentiality/.test(o.cia) && /AnswerAvailability/.test(o.cia), o.cia.slice(-120));
  ok('O: … its old attempt shows the score and says the details were not recorded', /5 of 6/.test(o.cia) && /before v1\.9\.0 were not recorded/.test(o.cia));
  ok('O: … a guess at a question since reworded is not replayed', /earlier version/.test(o.gov), o.gov);
  await ctx.close();

  const grab = async file => { const { ctx, page } = await open({ file, arc: false });
    const r = await page.evaluate(() => { const out = {};
      // The source, and what is on screen without the domain label and the terms
      // box: v1.11.0 changed the label, and terms are no longer linked inside it.
      for (const k of Object.keys(LESSONS)) { openLesson(k); const c = document.getElementById('lessonContent').cloneNode(true), l = LESSONS[k];
        const label = c.querySelector('.l-eyebrow').textContent; c.querySelectorAll('.l-eyebrow, .lesson-terms').forEach(x => x.remove()); c.querySelectorAll('.gloss').forEach(x => x.replaceWith(x.textContent)); c.normalize();
        out[k] = [l.title, l.lvl, l.html, c.innerHTML, label.includes('Lesson'), document.getElementById('lessonDone').textContent, getComputedStyle(document.querySelector('#lessonOverlay .lesson-foot')).display].join('\n'); closeLesson(); } return out; });
    await ctx.close(); return r; };
  const [now, then] = [await grab('index.html'), await grab('v183.html')];
  ok('O: ARC off, 19 lessons compared (precondition)', Object.keys(now).length === 19, Object.keys(now).length);
  // v1.9.1 corrected two sentences in the ethics lesson. Only those may differ.
  const ETHICS_EDITS = [
    ["and they're listed in <b>priority order</b>: when two conflict", 'and they come in a <b>fixed order</b>. Exam prep treats that order as a ranking: when two conflict'],
    ['the lower-numbered one wins.</p>', "the lower-numbered one wins. The Code itself doesn't rank them.</p>"],
    ['The ordering is the whole point: society', 'The usual ordering in short: society'],
  ];
  const ek = 'd1_3';
  ok('O: v1.8.3 holds the ethics sentences v1.9.1 corrected (precondition)', ETHICS_EDITS.every(([o]) => then[ek]?.includes(o)));
  for (const [o, c] of ETHICS_EDITS) then[ek] = then[ek].replaceAll(o, c);
  // v1.13.0 corrected or completed five lessons. Again, only these passages may differ.
  const EDITS_1130 = [
    ["d2_1", "  <p>Recovery strategies trade cost against speed:</p>", "  <p>The most important system can't always come back first. Systems lean on each other: a booking app may need a payment service, and both may need a clock server. Trace backwards from what matters most, and start with whatever needs nothing else.</p>\n  <p>Recovery strategies trade cost against speed:</p>"],
    ["d2_2", "you wipe and rebuild in hours instead of paying a ransom. The offline copy is the single reason paying was never on the table.</div>", "you wipe and rebuild in hours instead of paying to get your files back. If the attackers also <i>stole</i> files, that is a separate problem: a backup returns your data, but it can't undo a theft.</div>"],
    ["d2_2", "so at least one copy must be unreachable from the network.</li>", "so at least one copy must be offline or impossible to change.</li>"],
    ["d3_0", "a user, a process, a service.</li>", "a user, a program, a device. It doesn't have to be a person.</li>"],
    ["d3_0", "a file, a database, an API, a room.</li>", "a file, a database, an API, a room. A program can be the subject of one request and the object of another.</li>"],
    ["d3_2", "badges, locks, mantraps, guards, cameras.</li>", "badges, locks, mantraps, guards. Cameras record who came in, but on their own they don't stop anyone.</li>"],
    ["d3_2", "Defeating one layer still leaves the other.</div>", "Defeating one layer usually still leaves the other.</div>\n  <p>A password alone doesn't protect a stolen laptop. The thief can read the disk from another computer, unless the disk is <b>encrypted</b>.</p>"],
    ["d5_0", "Classification decides how hard you protect it.</li>", "Classification decides how hard you protect it. If a file mixes levels, its most sensitive part decides.</li>"],
    ["d5_0", "and no longer.</li>", "and no longer. The exception is a <b>legal hold</b>: evidence for a court case or investigation must be kept until the hold is lifted.</li>"],
    ["d5_0", "dispose securely (crypto-erase, wiping, shredding) so it can't be recovered.</li>", "dispose of it so that it can't be recovered. The right method depends on what it is stored on: shred paper, and for a disk, use a method that suits that type of disk.</li>"],
  ];
  ok('O: v1.8.3 holds each passage v1.13.0 changed (precondition)', EDITS_1130.every(([k, o]) => then[k]?.includes(o)), EDITS_1130.filter(([k, o]) => !then[k]?.includes(o)).map(e => e[0]).join());
  for (const [k, o, c] of EDITS_1130) then[k] = then[k].split(o).join(c);
  // v1.14.0 corrected three networking lessons.
  const EDITS_1140 = [
    ["d4_2", "is a red flag: it's plaintext, so", "is a red flag: it's probably Telnet, which is plaintext, so"],
    ["d4_0", "<b>every control and every attack lives at a layer.</b>", "<b>most network attacks and network controls work at a particular layer.</b>"],
    ["d4_2", "(443 is encrypted)", "(HTTPS is encrypted)"],
    ["d4_2", "file transfer (unencrypted)</li>", "file transfer (unencrypted). <b>SFTP</b> does the same job inside SSH, on 22</li>\n   <li><b>POP3 · 110 / IMAP · 143</b> — fetching email (unencrypted). Inside TLS, they use 995 and 993</li>\n   <li><b>Telnet · 23</b> — remote administration without encryption. Use SSH instead</li>"],
    ["d4_3", "allows or blocks traffic by ruleset; the policy enforcement point.", "allows or blocks traffic by ruleset."],
    ["d4_3", "Guest Wi-Fi rides its own VLAN and is", "Guest Wi-Fi has its own <b>VLAN</b> (a separate group on the same switch, which can't reach the other groups directly) and is"],
    ["d4_0", "TLS encryption sits up around Layer 6/7; MAC spoofing is a Layer 2 attack.", "MAC spoofing is a Layer 2 attack. TLS encryption runs on top of TCP and doesn't fit neatly into one OSI layer, so books place it differently."],
    ["d4_0", "The server reverses the process to read it.</div>", "Each router on the way takes off the frame and adds a new one for the next stretch, so your MAC address never leaves your own network. The server takes off the last headers to read the request.</div>"],
    ["d4_2", "are the numbered doors where each service listens. Memorize these — they show up constantly in scans, logs, and the exam:</p>", "are the numbered doors where each service usually listens. Learn these, because they show up constantly in scans and logs:</p>"],
    ["d4_2", "knowing the defaults lets you spot the odd one out, and you should", "knowing the defaults lets you spot the odd one out. But a port is a convention, not proof: any program can use any port, and harmful ones often pick a busy one such as 443. You should also"],
    ["d4_3", "The switch/router boundary is where you segment and filter traffic between trust zones.</p>", "The switch/router boundary is where you segment and filter traffic between trust zones. A firewall judges only what passes through it: two computers on the same switch and the same subnet normally talk directly, and the firewall never sees that traffic.</p>"],
  ];
  ok('O: v1.8.3 holds each passage v1.14.0 changed (precondition)', EDITS_1140.every(([k, o]) => then[k]?.includes(o)), EDITS_1140.filter(([k, o]) => !then[k]?.includes(o)).map(e => e[0]).join());
  for (const [k, o, c] of EDITS_1140) then[k] = then[k].split(o).join(c);
  ok('O: ARC off, every lesson reads exactly as v1.8.3, bar the corrections of v1.9.1, v1.13.0 and v1.14.0', Object.keys(now).every(k => now[k] === then[k]), Object.keys(now).filter(k => now[k] !== then[k]).join());
}

/* == E. Code of ethics corrections (v1.9.1) ==
   Checked against isc2.org/ethics on 23 Dec 2026. Read from what the app shows,
   in the reading, the Ethics tab, the classic lesson and the Tribunal. */
{
  const { ctx, page } = await open({ arc: false });
  const t = await page.evaluate(() => {
    const m = ARC.modules.find(x => x.id === 'isc2.cc.d1.code-of-ethics') || null;
    const el = document.createElement('div'); el.innerHTML = LESSONS.d1_3.html || LESSONS.d1_3.body || JSON.stringify(LESSONS.d1_3);
    return { module: m && JSON.stringify(m), tab: document.querySelector('#view-ethics').textContent, lesson: el.textContent };
  });
  t.module = t.module || readFileSync(ROOT + 'modules/d1-03-code-of-ethics.arc-module.json', 'utf8');
  t.tribunal = readFileSync(ROOT + 'index.html', 'utf8').match(/You discover a serious flaw[\s\S]*?duty to principals/)?.[0] || '';
  const RETIRED = [/other members\W* may/i, /not equal/i, /is itself a Canon IV breach/i, /ISC2 expects/i, /the exam tests/i, /in priority order: when|canons are in priority order/i, /exam bank/i];
  const stale = s => RETIRED.filter(r => r.test(s)).map(String);
  for (const [k, s] of Object.entries(t)) {
    ok(`E: the ${k} text was found (precondition)`, s.length > 200, s.length);
    ok(`E: the ${k} makes none of the retired claims`, stale(s).length === 0, stale(s).join(' '));
  }
  ok('E: the retired-claim check fires on the v1.9.0 wording (checker discriminates)', stale('only other members may report Canon IV. Staying silent is itself a Canon IV breach. They are not equal.').length === 3);
  for (const k of ['module', 'tab']) ok(`E: the ${k} opens Canon IV to other certified or licensed professionals`, /other certified or licensed professionals who also follow a code of ethics/.test(t[k]));
  ok('E: the reading says the Code does not rank the canons', /does not rank the canons/.test(t.module));
  await ctx.close();
}

/* ══ W. Phone widths ════════════════════════════════════════════════════════ */
for (const width of [300, 320, 360, 390, 1280]) {
  const { ctx, page } = await open({ width });
  const fit = async name => {
    const g = await page.evaluate(() => { const m = document.querySelector('.lesson-overlay.show .lesson-modal'), mb = m.getBoundingClientRect();
      const boxes = s => [...m.querySelectorAll(s)].map(e => [...e.children].filter(c => c.textContent).map(c => { const r = document.createRange(); r.selectNodeContents(c); const b = r.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom]; }));
      return { vw: innerWidth, sw: document.documentElement.scrollWidth, l: mb.left, r: mb.right, isw: m.scrollWidth, iw: m.clientWidth,
        rows: boxes('.arc-st-row,.arc-guess li,.arc-steps li'), btn: [...m.querySelectorAll('.arc-next .btn')].map(b => b.getBoundingClientRect().height), out: [...m.querySelectorAll('.arc-chip,.arc-miss,.arc-why,.arc-next .btn')].filter(e => e.getBoundingClientRect().right > mb.right).length }; });
    ok(`W ${name} @${width}: inside the screen, nothing scrolls sideways`, g.sw <= g.vw && g.l >= -0.5 && g.r <= g.vw + 0.5 && g.isw <= g.iw + 1 && !g.out, JSON.stringify(g).slice(0, 200));
    ok(`W ${name} @${width}: labels and values never overlap`, g.rows.every(r => r.every((a, i) => !r[i + 1] || a[1] <= r[i + 1][0] + 0.5 || a[3] <= r[i + 1][2] + 0.5)), JSON.stringify(g.rows.find(r => r.some((a, i) => r[i + 1] && a[1] > r[i + 1][0] + 0.5))));
    ok(`W ${name} @${width}: next-step buttons are 44px targets`, g.btn.every(h => h >= 43.5), JSON.stringify(g.btn));
  };
  for (const id of ['isc2.cc.d1.code-of-ethics', SA, LP, IR, LOG]) {
    const s = id.split('.').pop();
    await setup(page, { [CIA]: 'MASTERED', [id]: 'PHASE_0_PREQUESTION' });
    await page.evaluate(id => openArcModule(id), id);
    await click(page, '#arcContent #arcPQ .choice'); await fit(`${s} explanation`);
    // the widest content: everything missed, then passed
    await page.evaluate(id => { const m = arcModule(id), vp = m.gate.validation_payload, a = arcCfg();
      const d = vp.buckets ? {} : vp.correct ? vp.correct.slice().reverse() : vp.correct_set ? vp.distractors : vp.accept.map(() => '203.0.113.255/255.255.255.255');
      if (vp.buckets) { const n = Object.keys(vp.buckets); n.forEach((b, i) => vp.buckets[b].forEach(x => d[x] = n[(i + 1) % n.length])); }
      a.log.push({ module_id: id, site: 'gate', ts: new Date().toISOString(), raw_accuracy: 0, correct_count: 0, item_count: 4, passed: false, computed_q: 0, state_after: 'PHASE_2_GATE', missed: arcMissed(m.gate, d) });
      a.fsm[id].state = 'PHASE_2_GATE'; openArcStatus(id); }, id); await fit(`${s} status, not passed`);
    await page.evaluate(id => { arcCfg().fsm[id].state = 'PHASE_3_SYNTHESIS'; openArcStatus(id); }, id);
    ok(`W ${s} @${width}: missed questions on screen (precondition)`, await page.locator('.arc-miss').count() > 0);
    await fit(`${s} status, passed`);
  }
  await ctx.close();
}

await browser.close(); server.close();
ok('no page errors', errors.length === 0, errors.join(' | '));
console.log('\nGuess first, explained guesses, module status');
console.log('─'.repeat(58));
console.log(`  ${pass} checks passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('  PASS\n');
