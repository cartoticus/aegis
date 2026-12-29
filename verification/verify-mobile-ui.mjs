/**
 * Interface suite — touch vs mouse, phone vs desktop (v1.6.1).
 *
 * Two of the three day-one dogfood bugs were phone-only, and the header turned
 * out never to have fitted a phone at all. The rules this suite follows, each
 * learned the hard way:
 *
 *   - SWEEP widths, don't test the reported one. 390px alone passed a fix that
 *     broke every narrower phone.
 *   - ASSERT BOTH HALVES of a layout trade-off. An element overlapping its
 *     neighbour and the page scrolling sideways are the same overflow spent two
 *     ways; checking one alone always passes some wrong fix.
 *   - An assertion only counts if it FAILS when the thing it names is gone. A
 *     check the base case already satisfies is inert (e.g. "the tooltip is
 *     display:none" — the base rule already says so).
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const ROOT = process.env.APP_ROOT || import.meta.dirname + '/../';
const PORT = Number(process.env.PORT_BASE || 8811);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = createServer((req, res) => {
  const n = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  let b; try { b = readFileSync(ROOT + n); } catch { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': TYPES[n.slice(n.lastIndexOf('.'))] || 'application/octet-stream' });
  res.end(b);
}).listen(PORT);
const URL = `http://127.0.0.1:${PORT}/index.html`;

let pass = 0, fail = 0; const fails = [];
const ok = (n, c, d) => { if (c) pass++; else { fail++; fails.push(n + (d ? ` — ${d}` : '')); if (process.env.FAULT_FAST) console.log('  ✗ ' + fails.at(-1)); } };

const browser = await chromium.launch();
const errors = [];

/* A fresh page per scenario. lastSeenVersion is pre-set so the What's New
   modal does not sit on top of everything being measured. */
async function open({ width = 390, height = 844, touch = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('aegis.state.v1', JSON.stringify({ lastSeenVersion: '__test__' })); } catch {}
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL);
  await page.evaluate(() => { state.lastSeenVersion = APP_VERSION; closeWhatsNew(); });
  return { ctx, page };
}

/* ══ 1. Glossary tooltip — touch ═══════════════════════════════════════════ */
{
  const { ctx, page } = await open({ touch: true });
  const hover = await page.evaluate(() => matchMedia('(hover: hover)').matches);
  ok('touch context really reports no hover (else this section proves nothing)', hover === false);

  await page.evaluate(() => { switchView('domains'); selectDomain(0); });
  const g = page.locator('#domPanels .dom-panel.active .gloss').first();
  ok('a glossary term is present to test against', await g.count() === 1);

  // JS layer: a mouseover on a hover-less device must not even try to show it.
  // Read the INLINE style the handler writes — independent of the CSS belt.
  const jsGuard = await page.evaluate(() => {
    const el = document.querySelector('#domPanels .dom-panel.active .gloss');
    el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    const tip = document.getElementById('glossTip');
    return { inline: tip.style.display, shown: tip.classList.contains('show') };
  });
  ok('touch: hover handler does not show the tooltip (JS guard)', jsGuard.inline !== 'block' && !jsGuard.shown, JSON.stringify(jsGuard));

  // CSS layer: force the strongest a script can push and require the media query
  // to still win. "display:none" alone would pass with the belt deleted, because
  // the base rule already sets it — that assertion escaped once already.
  const cssBelt = await page.evaluate(() => {
    const tip = document.getElementById('glossTip');
    tip.classList.add('show'); tip.style.display = 'block';
    const d = getComputedStyle(tip).display;
    tip.classList.remove('show'); tip.style.display = 'none';
    return d;
  });
  ok('touch: stylesheet hides a forced tooltip (CSS belt)', cssBelt === 'none', cssBelt);

  await g.tap();
  const afterTap = await page.evaluate(() => ({
    modal: document.getElementById('termOverlay').classList.contains('show'),
    tip: getComputedStyle(document.getElementById('glossTip')).display,
  }));
  ok('touch: tapping a term opens the full entry', afterTap.modal === true);
  ok('touch: no stray tooltip over the open entry', afterTap.tip === 'none', afterTap.tip);
  await ctx.close();
}

/* ══ 2. Glossary tooltip — mouse (must be unchanged) ═══════════════════════ */
{
  const { ctx, page } = await open({ width: 1280, height: 900 });
  await page.evaluate(() => { switchView('domains'); selectDomain(0); });
  const g = page.locator('#domPanels .dom-panel.active .gloss').first();
  await g.hover();
  const shown = await page.evaluate(() => {
    const t = document.getElementById('glossTip');
    return { display: getComputedStyle(t).display, text: t.textContent };
  });
  ok('mouse: hover shows the tooltip', shown.display === 'block', shown.display);
  ok('mouse: tooltip carries the definition', shown.text.length > 20, shown.text);

  await page.mouse.move(5, 5);
  ok('mouse: moving off hides it', await page.evaluate(() => getComputedStyle(document.getElementById('glossTip')).display) === 'none');

  // openTerm() must dismiss as its first action. Show it, then open the entry
  // without moving the mouse off the term (the touch path, on a mouse).
  await g.hover();
  ok('precondition: tooltip visible before openTerm', await page.evaluate(() => getComputedStyle(document.getElementById('glossTip')).display === 'block'));
  // Read the result in the SAME task as openTerm(). Once the overlay paints over
  // the cursor the browser may send its own mouseout and hide the tooltip anyway,
  // which made this check pass with the fix removed (flaky under load). Reading
  // synchronously leaves openTerm's own dismissal as the only thing that can pass it.
  const dismissed = await page.evaluate(() => {
    openTerm(document.querySelector('#domPanels .dom-panel.active .gloss').dataset.term);
    return document.getElementById('glossTip').style.display;
  });
  ok('opening a term dismisses a visible tooltip', dismissed === 'none', dismissed);
  await page.evaluate(() => closeTerm());

  // Each dismissal check first proves the tooltip is VISIBLE — otherwise it
  // passes on a tooltip that was never shown (the mouse already sat on the
  // term, so a second hover() fired no mouseover; T6 escaped exactly so).
  const reshow = async () => { await page.mouse.move(5, 5); await g.hover();
    return page.evaluate(() => getComputedStyle(document.getElementById('glossTip')).display === 'block'); };
  ok('precondition: tooltip visible before tap-elsewhere', await reshow());
  await page.evaluate(() => document.querySelector('.hero').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  ok('tap elsewhere dismisses the tooltip', await page.evaluate(() => document.getElementById('glossTip').style.display) === 'none');

  ok('precondition: tooltip visible before scroll', await reshow());
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  ok('scrolling dismisses the tooltip', await page.evaluate(() => document.getElementById('glossTip').style.display) === 'none');
  await ctx.close();
}

/* ══ 3. Domains objective row ══════════════════════════════════════════════
   Measured on the first Domain 1 row (Beginner, with a Learn button). */
const rowGeom = page => page.evaluate(() => {
  const label = document.querySelector('#domPanels .dom-panel.active .obj');
  const title = label.querySelector(':scope > span:first-of-type');
  const btn = label.querySelector('.learn-btn');
  const box = e => e.getBoundingClientRect();
  const L = box(label), T = box(title), B = box(btn);
  const cs = getComputedStyle(label);
  const inner = L.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  return { rowH: L.height, titleW: T.width, inner, titleBottom: T.bottom, btnTop: B.top,
           btnH: B.height, btnW: B.width, cbLeft: box(label.querySelector('input')).left, titleLeft: T.left,
           scrollW: document.documentElement.scrollWidth, vw: innerWidth };
});

for (const width of [300, 320, 360, 390]) {
  const { ctx, page } = await open({ width });
  await page.evaluate(() => { switchView('domains'); selectDomain(0); });
  const r = await rowGeom(page);
  ok(`row @${width}: title takes the full row`, r.titleW >= r.inner - 1, JSON.stringify(r));
  ok(`row @${width}: buttons sit below the title`, r.btnTop >= r.titleBottom - 1, JSON.stringify(r));
  ok(`row @${width}: title indented past the checkbox`, r.titleLeft > r.cbLeft + 10, JSON.stringify(r));
  ok(`row @${width}: buttons are tappable (>=28px)`, r.btnH >= 28, String(r.btnH));
  ok(`row @${width}: no horizontal page scroll`, r.scrollW <= r.vw, `${r.scrollW} > ${r.vw}`);
  if (width === 390) ok('row @390: shorter than the v1.6.0 122px', r.rowH < 110, String(r.rowH));
  await ctx.close();
}

// A SHORT title fills its own line anyway, so "takes the full row" looks
// redundant on a long one. Only a short title exposes the rule.
{
  const { ctx, page } = await open({ width: 390 });
  await page.evaluate(() => { switchView('domains'); selectDomain(0);
    document.querySelector('#domPanels .dom-panel.active .obj > span:first-of-type').textContent = 'CIA'; });
  const r = await rowGeom(page);
  ok('row: even a one-word title claims the row', r.titleW >= r.inner - 1 && r.btnTop >= r.titleBottom - 1, JSON.stringify(r));
  await ctx.close();
}

// Desktop: the three-column grid gives this column ~340px at 1280 — narrow, so it reflows.
{
  const { ctx, page } = await open({ width: 1280, height: 900 });
  await page.evaluate(() => { switchView('domains'); selectDomain(0); });
  const r = await rowGeom(page);
  ok('row @1280 (narrow column inside a wide window): reflows', r.btnTop >= r.titleBottom - 1, JSON.stringify(r));
  ok('row @1280: button width capped (no 250px chip)', r.btnW <= 181, String(r.btnW));
  await ctx.close();
}
// Below 880px the grid collapses: an 800px window has a ~750px column, which
// must stay on ONE line. This is what separates a container query from a
// viewport query that happens to agree at phone widths.
{
  const { ctx, page } = await open({ width: 800, height: 900 });
  await page.evaluate(() => { switchView('domains'); selectDomain(0); });
  const r = await rowGeom(page);
  ok('row @800 (wide column inside a narrow window): stays on one line', r.btnTop < r.titleBottom, JSON.stringify(r));
  await ctx.close();
}

/* ══ 4. Header ═════════════════════════════════════════════════════════════ */
const headGeom = page => page.evaluate(() => {
  const box = s => document.querySelector(s).getBoundingClientRect();
  const name = box('.wordmark .name'), sub = box('.wordmark .sub'), streak = box('.streak'), rank = box('.rank-chip');
  const subEl = document.querySelector('.wordmark .sub');
  const lh = parseFloat(getComputedStyle(subEl).lineHeight) || parseFloat(getComputedStyle(subEl).fontSize) * 1.2;
  return {
    brandRight: Math.max(name.right, sub.right), streakLeft: streak.left, streakRight: streak.right, rankLeft: rank.left,
    subLines: Math.round(sub.height / lh), subText: subEl.innerText.trim(),
    topbarH: box('.topbar').height, scrollW: document.documentElement.scrollWidth, vw: innerWidth,
  };
});
for (const width of [300, 320, 360, 390, 420, 480, 768, 1024, 1280]) {
  const { ctx, page } = await open({ width });
  const h = await headGeom(page);
  ok(`header @${width}: wordmark does not slide under the streak`, h.brandRight <= h.streakLeft + 0.5, JSON.stringify(h));
  ok(`header @${width}: streak does not overlap readiness`, h.streakRight <= h.rankLeft + 0.5, JSON.stringify(h));
  ok(`header @${width}: no horizontal page scroll`, h.scrollW <= h.vw, `${h.scrollW} > ${h.vw}`);
  ok(`header @${width}: version badge on one line`, h.subLines <= 1, JSON.stringify(h));
  ok(`header @${width}: version still readable`, /v\d+\.\d+\.\d+/i.test(h.subText), h.subText);
  ok(`header @${width}: bar is one row`, h.topbarH < 80, String(h.topbarH));
  await ctx.close();
}

/* ══ 5. Step A surfaces (v1.7.0): meter card, welcome card, explainer ══════
   Same two halves as the header: nothing overlaps its neighbour AND the page
   never scrolls sideways — plus the desktop half of the welcome card's wrap
   (actions beside the text when there is room). */
const rectsOverlap = (a, b) => a && b && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
for (const width of [300, 320, 360, 390, 1280]) {
  const { ctx, page } = await open({ width });
  await page.evaluate(async () => {
    arcCfg().enabled = true; save(); await loadArcCorpus();
    const a = arcCfg(); a.fsm = {}; a.cards = {};
    const ids = Object.values(ARC_OBJECTIVE_MAP);
    a.fsm[ids[0]] = { ...ARC.engine.initialState('LOCKED'), state: 'MASTERED' };
    a.fsm[ids[1]] = { ...ARC.engine.initialState('LOCKED'), state: 'NEEDS_RECALIBRATION' };
    // longest module title, so the welcome card carries the worst-case heading
    a.fsm[ids[3]] = { ...ARC.engine.initialState('LOCKED'), state: 'PHASE_1_CHUNK' };
    state.lastWelcomeSeen = null; save();
    switchView('progress'); switchView('dash');
    document.getElementById('arcmSplit').click();
  });
  const g = await page.evaluate(() => {
    const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width }; };
    const tops = [...document.querySelectorAll('#arcMeters .arcm-top')].map(t => [r(t.querySelector('b')), r(t.querySelector('.arcm-pct'))]);
    return {
      meter: r(document.getElementById('arcMeters')), detail: r(document.getElementById('arcmDetail')), tops,
      wc: r(document.getElementById('welcomeCard')), wcMain: r(document.querySelector('#welcomeCard .wc-main')),
      wcAct: r(document.querySelector('#welcomeCard .wc-act')),
      wcBtns: [...document.querySelectorAll('#welcomeCard .wc-act .btn')].map(r),
      scrollW: document.documentElement.scrollWidth, vw: innerWidth,
    };
  });
  ok(`step A @${width}: meter card and welcome card both present (precondition)`, !!g.meter && !!g.wc && g.tops.length === 3, JSON.stringify(g));
  if (g.meter && g.wc) {
    ok(`step A @${width}: no horizontal page scroll`, g.scrollW <= g.vw, `${g.scrollW} > ${g.vw}`);
    ok(`step A @${width}: meter card inside the viewport`, g.meter.left >= 0 && g.meter.right <= g.vw + 0.5, JSON.stringify(g.meter));
    ok(`step A @${width}: meter labels never overlap their percentages`, g.tops.every(([b, p]) => !rectsOverlap(b, p)), JSON.stringify(g.tops));
    ok(`step A @${width}: split detail stays inside the meter card`, g.detail && g.detail.right <= g.meter.right + 0.5 && g.detail.left >= g.meter.left - 0.5, JSON.stringify(g.detail));
    ok(`step A @${width}: welcome card inside the viewport`, g.wc.left >= 0 && g.wc.right <= g.vw + 0.5, JSON.stringify(g.wc));
    ok(`step A @${width}: welcome actions never overlap its text`, !rectsOverlap(g.wcMain, g.wcAct), JSON.stringify([g.wcMain, g.wcAct]));
    ok(`step A @${width}: welcome buttons never overlap each other`, g.wcBtns.length === 2 && !rectsOverlap(g.wcBtns[0], g.wcBtns[1]), JSON.stringify(g.wcBtns));
    if (width >= 1024) ok(`step A @${width}: desktop — welcome actions sit beside the text, not below`, g.wcAct.top < g.wcMain.bottom, JSON.stringify([g.wcMain, g.wcAct]));
  }
  // Explainer overlay
  await page.evaluate(() => openExplainer());
  const e = await page.evaluate(() => {
    const r = el => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; };
    const modal = document.querySelector('#explainerOverlay .lesson-modal');
    return { modal: r(modal), close: r(document.getElementById('explainerClose')), h3: r(document.querySelector('#explainerContent h3')),
      done: r(document.getElementById('explainerDone')), scrollW: document.documentElement.scrollWidth, vw: innerWidth,
      innerScrollW: modal.scrollWidth, innerW: modal.clientWidth };
  });
  ok(`explainer @${width}: modal inside the viewport`, e.modal.left >= 0 && e.modal.right <= e.vw + 0.5, JSON.stringify(e.modal));
  ok(`explainer @${width}: no horizontal page scroll`, e.scrollW <= e.vw, `${e.scrollW} > ${e.vw}`);
  ok(`explainer @${width}: content does not scroll sideways inside the modal`, e.innerScrollW <= e.innerW + 1, `${e.innerScrollW} > ${e.innerW}`);
  ok(`explainer @${width}: close button does not overlap the heading`, !rectsOverlap(e.close, e.h3), JSON.stringify([e.close, e.h3]));
  await ctx.close();
}

/* ══ 6. Phase 2 gates (v1.8.0) — 300px → 1280px ══════════════════════════════
   Every Domain 2-5 gate, and the SOC gate's embedded terminal in particular, swept
   at every width. Both halves again: nothing overlaps (labels vs inputs,
   terminal prompt vs input, terminal vs the findings) AND nothing scrolls
   sideways (the page, the modal, the terminal). Plus the phone half of the
   keyboard trade-off: with the viewport shortened as an on-screen keyboard
   would, a focused finding slot is still on screen. */
{
  const P2 = ['isc2.cc.d2.incident-response', 'isc2.cc.d3.least-privilege', 'isc2.cc.d4.subnetting',
    'isc2.cc.d5.security-awareness', 'isc2.cc.d5.logging-monitoring',
    // v1.10.0
    'isc2.cc.d2.triage-escalation', 'isc2.cc.d2.rto-rpo', 'isc2.cc.d3.separation-of-duties', 'isc2.cc.d3.privileged-accounts',
    'isc2.cc.d3.access-models', 'isc2.cc.d5.system-hardening', 'isc2.cc.d5.encryption-fundamentals',
    // v1.12.0
    'isc2.cc.grc-planning', 'isc2.cc.measuring-effectiveness', 'isc2.cc.identity-lifecycle', 'isc2.cc.cloud-models',
    'isc2.cc.shared-responsibility', 'isc2.cc.threat-actors-intelligence', 'isc2.cc.security-testing', 'isc2.cc.asset-lifecycle',
    // v1.13.0
    'isc2.cc.business-continuity', 'isc2.cc.disaster-recovery', 'isc2.cc.backups', 'isc2.cc.subjects-objects', 'isc2.cc.physical-logical-access', 'isc2.cc.data-handling',
    // v1.14.0
    'isc2.cc.osi-model', 'isc2.cc.core-protocols', 'isc2.cc.network-hardware', 'isc2.cc.firewalls-segmentation', 'isc2.cc.vpns', 'isc2.cc.zero-trust', 'isc2.cc.wireless-security', 'isc2.cc.embedded-systems', 'isc2.cc.defense-in-depth',
    // v1.15.0
    'aegis.ai.attacks', 'aegis.ai.data-and-output', 'aegis.ai.agents', 'aegis.ai.offense-and-defense', 'aegis.ai.risk-management',
    // v1.17.0
    'aegis.secplus.malware', 'aegis.secplus.network-attacks', 'aegis.secplus.web-attacks', 'aegis.secplus.account-attacks',
    'aegis.secplus.ways-in', 'aegis.secplus.weaknesses', 'aegis.secplus.device-protection', 'aegis.secplus.network-access-control', 'aegis.secplus.email-data-decoys',
    // v1.19.0
    'aegis.secplus.monitoring-tools', 'aegis.secplus.packet-analysis', 'aegis.secplus.records-and-hunting', 'aegis.secplus.evidence',
    // v1.20.0
    'aegis.secplus.scoring-findings', 'aegis.secplus.single-sign-on', 'aegis.secplus.passkeys', 'aegis.secplus.automation'];
  for (const width of [300, 320, 360, 390, 1280]) {
    const { ctx, page } = await open({ width });
    await page.evaluate(async () => { arcCfg().enabled = true; save(); await loadArcCorpus(); });
    for (const id of P2) {
      const short = id.split('.').pop();
      await page.evaluate(id => { const a = arcCfg(); a.fsm['isc2.cc.d1.cia-triad'] = { ...ARC.engine.initialState('LOCKED'), state: 'MASTERED' };
        a.fsm[id] = { ...ARC.engine.initialState('LOCKED'), state: 'PHASE_2_GATE' }; save(); closeArc(); openArcModule(id); }, id);
      const g = await page.evaluate(() => {
        const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, w: b.width }; };
        const modal = document.querySelector('#arcOverlay .lesson-modal');
        const slots = [...document.querySelectorAll('#arcWidget .arc-slot')].map(x => [r(x.querySelector('span')), r(x.querySelector('input'))]);
        const rows = [...document.querySelectorAll('#arcWidget .arc-item')].map(x => [r(x.querySelector('.ai-txt')), r(x.querySelector('select,input'))]);
        const order = [...document.querySelectorAll('#arcWidget .arc-order li')].map(li => [r(li.querySelector('span')), r(li.querySelector('.arc-mv'))]);
        const term = document.getElementById('arcTerm'), tb = document.getElementById('arcTermBody');
        return { vw: innerWidth, scrollW: document.documentElement.scrollWidth, modal: r(modal),
          innerScrollW: modal.scrollWidth, innerW: modal.clientWidth, slots, rows, order,
          submit: r(document.getElementById('arcSubmit')), conf: [...document.querySelectorAll('#arcConf [data-conf]')].map(r),
          term: r(term), termScrollW: tb ? tb.scrollWidth : 0, termW: tb ? tb.clientWidth : 0,
          prompt: r(tb?.querySelector('.term-prompt')), input: r(tb?.querySelector('.term-input')),
          firstSlot: r(document.querySelector('#arcWidget .arc-slot')) };
      });
      ok(`p2 ${short} @${width}: modal inside the viewport`, g.modal.left >= -0.5 && g.modal.right <= g.vw + 0.5, JSON.stringify(g.modal));
      ok(`p2 ${short} @${width}: no horizontal page scroll`, g.scrollW <= g.vw, `${g.scrollW} > ${g.vw}`);
      ok(`p2 ${short} @${width}: nothing scrolls sideways inside the modal`, g.innerScrollW <= g.innerW + 1, `${g.innerScrollW} > ${g.innerW}`);
      ok(`p2 ${short} @${width}: slot labels never overlap their inputs`, g.slots.every(([a, b]) => !rectsOverlap(a, b)), JSON.stringify(g.slots));
      ok(`p2 ${short} @${width}: every slot input is wide enough to type an IP (>=120px)`, g.slots.every(([, b]) => b.w >= 120), JSON.stringify(g.slots.map(x => x[1].w)));
      ok(`p2 ${short} @${width}: item text never overlaps its control`, g.rows.every(([a, b]) => !rectsOverlap(a, b)), JSON.stringify(g.rows.slice(0, 2)));
      ok(`p2 ${short} @${width}: ordering text never overlaps its move buttons`, g.order.every(([a, b]) => !rectsOverlap(a, b)), JSON.stringify(g.order.slice(0, 2)));
      ok(`p2 ${short} @${width}: Submit inside the modal`, g.submit && g.submit.right <= g.modal.right + 0.5 && g.submit.left >= g.modal.left - 0.5, JSON.stringify(g.submit));
      if (id.endsWith('firewalls-segmentation')) {
        // the order of the rules is the question, so each has to start on its own line, in order, on any screen
        const rules = await page.evaluate(() => { const q = document.querySelector('#arcContent .q-text'), w = document.createTreeWalker(q, NodeFilter.SHOW_TEXT), out = [], m = document.querySelector('#arcOverlay .lesson-modal').getBoundingClientRect();
          while (w.nextNode()) { const t = w.currentNode, re = /• Rule \d/g; let x; while ((x = re.exec(t.data))) { const d = document.createRange(); d.setStart(t, x.index); d.setEnd(t, x.index + 8); const b = d.getBoundingClientRect(); out.push({ n: +x[0].slice(-1), left: Math.round(b.left), top: b.top, h: b.height, in: b.left >= m.left && b.right <= m.right }); } }
          return out; });
        ok(`p2 firewall @${width}: the five rules stand under each other, in order`, rules.length === 5 && rules.every((x, i) => x.n === i + 1 && x.in && x.left === rules[0].left && (!i || x.top >= rules[i - 1].top + x.h)), JSON.stringify(rules));
      }
      if (id.endsWith('logging-monitoring')) {
        ok(`p2 soc @${width}: terminal inside the modal`, g.term && g.term.left >= g.modal.left - 0.5 && g.term.right <= g.modal.right + 0.5, JSON.stringify([g.term, g.modal]));
        ok(`p2 soc @${width}: terminal body does not scroll sideways`, g.termScrollW <= g.termW + 1, `${g.termScrollW} > ${g.termW}`);
        ok(`p2 soc @${width}: prompt and input do not overlap`, g.prompt && g.input && !rectsOverlap(g.prompt, g.input), JSON.stringify([g.prompt, g.input]));
        ok(`p2 soc @${width}: command input reachable — inside the terminal and >= 80px wide`, g.input && g.input.right <= g.term.right + 0.5 && g.input.w >= 80, JSON.stringify(g.input));
        ok(`p2 soc @${width}: findings sit below the terminal, not under it`, g.firstSlot && g.firstSlot.top >= g.term.bottom - 0.5, JSON.stringify([g.term, g.firstSlot]));
        // run a long command so output wraps rather than widening anything
        await page.locator('#arcTermBody .term-input:not([disabled])').fill('cat /var/log/auth.log');
        await page.locator('#arcTermBody .term-input:not([disabled])').press('Enter');
        const after = await page.evaluate(() => { const tb = document.getElementById('arcTermBody'); const m = document.querySelector('#arcOverlay .lesson-modal');
          return { tsw: tb.scrollWidth, tw: tb.clientWidth, sw: document.documentElement.scrollWidth, vw: innerWidth, msw: m.scrollWidth, mw: m.clientWidth }; });
        ok(`p2 soc @${width}: log output wraps — no sideways scroll in terminal, modal or page`, after.tsw <= after.tw + 1 && after.msw <= after.mw + 1 && after.sw <= after.vw, JSON.stringify(after));
        if (width <= 390) {
          // keyboard up: a phone keyboard takes ~40% of the height
          await page.setViewportSize({ width, height: 480 });
          await page.locator('#arcWidget .arc-in[data-slot="4"]').focus();
          await page.waitForTimeout(150);
          const k = await page.evaluate(() => { const b = document.querySelector('#arcWidget .arc-in[data-slot="4"]').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, vh: innerHeight }; });
          ok(`p2 soc @${width}: with the keyboard up, the focused last finding is on screen`, k.top >= 0 && k.bottom <= k.vh + 0.5, JSON.stringify(k));
          await page.setViewportSize({ width, height: 844 });
        }
      }
    }
    await ctx.close();
  }
}

await browser.close();
server.close();
ok('no page errors', errors.length === 0, errors.join(' | '));
console.log('\nInterface — touch vs mouse, 300px → 1280px');
console.log('─'.repeat(58));
console.log(`  ${pass} checks passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('  PASS\n');
