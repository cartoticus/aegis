/**
 * Fault injection — does each fix actually have a test that notices it is gone?
 *
 * A green suite you have never broken on purpose may be inert. For every fault
 * below, this copies the app into a temp dir, reverts ONE fix in index.html, runs
 * the suite that is supposed to catch it, and requires that suite to FAIL.
 * (A fault may name a different app file — e.g. a module — as its 5th element.)
 * An "escape" (suite still green) means a test is asserting something the base
 * case already satisfies — fix the test, not the fault list.
 *
 *   npm run test:faults            # all faults
 *   npm run test:faults -- C H8    # only faults whose id starts with C or H8
 *
 *   FAULT_FAST=1 npm run test:faults   # stop each suite at its first failed check
 *
 * FAULT_FAST gives the same verdict sooner: a suite that prints one ✗ can only
 * end in failure. It leaves out how many checks noticed the fault, and shows the
 * first one, so that you can see that the fault was noticed for the right reason.
 *
 * When you add a fix, add its fault here. Patterns must match exactly; a pattern
 * that no longer matches is reported as BROKEN (the fix moved — update the fault).
 */
import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync, existsSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPO = join(import.meta.dirname, '..');
const SRC = readFileSync(join(REPO, 'index.html'), 'utf8');
const LOOP = 'verification/verify-arc-loop.mjs', UI = 'verification/verify-mobile-ui.mjs', STEPA = 'verification/verify-step-a.mjs', P2S = 'verification/verify-phase2.mjs', ISS = 'verification/verify-engine-issues.mjs', REL = 'verification/verify-arc-release.mjs';
const GS = 'verification/verify-guess-status.mjs', PROBE = 'verification/arc-module-probe.mjs', OUT = 'verification/verify-outline.mjs';
const LP_MOD = 'modules/d3-01-least-privilege.arc-module.json';

// The last release that shipped the reorder bug. Pinned, so this fault keeps
// meaning "the real v1.6.0" after later releases. Needs non-shallow history.
const V160_COMMIT = '5abdf43';
const v160 = () => execFileSync('git', ['-C', REPO, 'show', `${V160_COMMIT}:index.html`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

const sub = (old, neu) => s => {
  if (!s.includes(old)) throw new Error('pattern not found: ' + JSON.stringify(old.slice(0, 70)));
  return s.split(old).join(neu);
};
// move one answer to another group in a module's key
const moveItem = (from, to, text) => s => { const m = JSON.parse(s), vp = m.gate.validation_payload, g = vp.buckets || vp, i = g[from].findIndex(x => x.includes(text));
  if (i < 0) throw new Error('answer not found: ' + text); g[to].push(...g[from].splice(i, 1)); return JSON.stringify(m, null, 2) + '\n'; };
// swap two steps in the key of an ordering gate
const swapSteps = (i, j) => s => { const m = JSON.parse(s), c = m.gate.validation_payload.correct; [c[i], c[j]] = [c[j], c[i]]; return JSON.stringify(m, null, 2) + '\n'; };
const both = (...fs) => s => fs.reduce((acc, f) => f(acc), s);

const ROOM = '.sub-tag,.streak-unit,.rank-chip .rk-name{display:none}';
const TAG520 = '@media(max-width:520px){.sub-tag{display:none}}';
const HOVER_JS = "if(!matchMedia('(hover: hover)').matches)return;";
const ETH_MOD = 'modules/d1-03-code-of-ethics.arc-module.json';
const RISK_MOD = 'modules/d1-04-risk-lifecycle.arc-module.json';
const HOVER_CSS = '@media(hover:none){#glossTip{display:none!important}}';

const FAULTS = [
  // ── v1.6.1 · reorder drills (loop suite, section D2) ──
  ['A',  'drill reset back to draft=null',          LOOP, sub("arcDraftSite('drill:'+drill.id);", 'ARC_UI.draft=null;')],
  ['B',  'drill rerender back to full renderArc',   LOOP, sub("{const w=$('#arcWidget');arcWireWidget(drill,w,()=>arcRedrawWidget(drill,w));}", "arcWireWidget(drill,$('#arcWidget'),()=>renderArc());")],
  ['C',  'the exact v1.6.0 index.html',             LOOP, () => sub('./arc-core.mjs', './arc/engine/arc-core.mjs')(v160())],
  ['D',  'gate rerender back to full renderArc',    LOOP, sub('arcWireWidget(gate,w,()=>arcRedrawWidget(gate,w));', 'arcWireWidget(gate,w,()=>{renderArc();});')],
  ['E',  'arcDraftSite clears unconditionally',     LOOP, sub('if(ARC_UI.draftFor===key)return;', '')],
  ['F',  'focus restoration removed',               LOOP, sub('if(b)b.focus();', '')],
  ['G',  'move announcement removed',               LOOP, sub('if(live)live.textContent=', 'if(0)live.textContent=')],
  ['H',  'edge buttons not disabled',               LOOP, both(sub("${i===0?'disabled':''}", ''), sub("${i===n-1?'disabled':''}", ''))],
  // ── v1.6.1 · glossary tooltip (interface suite) ──
  ['T1', 'JS hover guard removed',                  UI, sub(HOVER_JS, '')],
  ['T2', 'CSS hover belt removed',                  UI, sub(HOVER_CSS, '')],
  ['T3', 'both tooltip layers removed',             UI, both(sub(HOVER_JS, ''), sub(HOVER_CSS, ''))],
  ['T4', 'openTerm no longer dismisses',            UI, sub('function openTerm(slug){\n  hideGlossTip();', 'function openTerm(slug){')],
  ['T5', 'tap-elsewhere dismissal removed',         UI, sub("document.addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('.gloss')))hideGlossTip();},true);", '')],
  ['T6', 'scroll dismissal removed',                UI, sub("window.addEventListener('scroll',hideGlossTip,{passive:true,capture:true});", '')],
  // ── v1.6.1 · objective rows ──
  ['L1', 'row no longer wraps',                     UI, sub('.obj{flex-wrap:wrap;', '.obj{')],
  ['L2', 'checkbox back in flow',                   UI, sub('.obj input{position:absolute;left:0;top:0}', '')],
  ['L3', 'title no longer claims the row',          UI, sub('.obj > span:first-of-type{flex:0 0 100%}', '')],
  ['L4', 'buttons stay small',                      UI, sub('margin:0;padding:8px 10px;text-align:center}', 'margin:0;text-align:center}')],
  ['C1', 'container-type removed',                  UI, sub('.obj-list{container-type:inline-size}', '')],
  ['C2', 'container query -> viewport query',       UI, sub('@container (max-width:420px){', '@media (max-width:420px){')],
  // ── v1.6.1 · header ──
  ['H3', 'chips keep their labels',                 UI, sub(ROOM, '.sub-tag{display:none}')],
  ['H4', 'tagline kept on a phone',                 UI, both(sub(ROOM, '.streak-unit,.rank-chip .rk-name{display:none}'), sub(TAG520, ''))],
  ['H6', 'all room-makers removed',                 UI, sub(ROOM, '')],
  ['H7', 'version badge allowed to wrap',           UI, both(sub('.wordmark .sub{white-space:nowrap}', ''), sub(TAG520, ''))],
  ['H8', 'brand pinned instead of making room',     UI, sub(ROOM, '.brand{flex:none}')],
  // ── v1.7.0 · Step A (step-a suite; layout faults in the interface suite) ──
  ['S1',  'meter counts gate-cleared as mastered',   STEPA, sub("return arcDomain1ModuleIds().filter(id=>arcCfg().fsm[id]?.state==='MASTERED').length;", 'return arcDomain1ModuleIds().filter(id=>ARC_PAST_GATE.includes(arcCfg().fsm[id]?.state)).length;')],
  ['S2',  'NEEDS_RECALIBRATION not gate-cleared',    STEPA, sub("'PHASE_4_SPACED_QUEUE','MASTERED','NEEDS_RECALIBRATION'];\n/* v1.8.0: the meters", "'PHASE_4_SPACED_QUEUE','MASTERED'];\n/* v1.8.0: the meters")],
  ['S3',  'Overall averaged with Reading',           STEPA, sub('return n?Math.round(arcMasteredCount()/n*100):0; }', 'return n?Math.round((arcMasteredCount()/n*100+arcReadingPct())/2):0; }')],
  ['S4',  'meters shown without the corpus guard',   STEPA, sub("function arcLive(){ return !!arcCfg().enabled&&(ARC.status==='ready'||ARC.status==='degraded'); }", 'function arcLive(){ return !!arcCfg().enabled; }')],
  ['S5',  'meters not re-rendered on corpus load',   STEPA, sub('renderArcSettings();renderArcDash();maybeShowWelcome();', 'renderArcSettings();')],
  ['S6',  'turning ARC off leaves the meters',       STEPA, sub("if(!arcLive()){ $('#arcMeters')?.remove(); $('#welcomeCard')?.remove(); return; }", 'if(!arcLive()){ return; }')],
  ['S7',  'welcome card not throttled',              STEPA, sub('if(state.lastWelcomeSeen===today())return;', '')],
  ['S8',  'welcome card on the first-ever visit',    STEPA, sub('if(!arcLive()||ARC_FIRST_EVER_VISIT)return;', 'if(!arcLive())return;')],
  ['S9',  'consolidation resolution not logged',     STEPA, sub("arcCfg().log.push({ module_id: id, site: 'consolidation'", "if(0)arcCfg().log.push({ module_id: id, site: 'consolidation'")],
  ['S10', 'explainer does not own the first open',   STEPA, sub('  if(ARC_FIRST_EVER_VISIT){EXPLAINER_THEN_WN=true;openExplainer();}\n  else if(state.lastSeenVersion!==APP_VERSION){openWhatsNew();}', '  if(state.lastSeenVersion!==APP_VERSION){openWhatsNew();}')],
  ['S11', 'overdue threshold off by one (>3)',       STEPA, sub('if(overdue.length>=3)', 'if(overdue.length>3)')],
  ['S12', '48-hour rule loosened to 72',             STEPA, sub('if(worst>48*3600*1000)', 'if(worst>72*3600*1000)')],
  ['S13', 'blocked Begin left enabled',              STEPA, sub("${ok&&!gateNew.blocked?'':'disabled'}", "${ok?'':'disabled'}")],
  ['S14', 'blocked state offers no way out',         STEPA, sub('const worst=gateNew.blocked?arcMostOverdue():null;', 'const worst=null;')],
  ['S15', 'unloaded module card can lock you out',   STEPA, sub('card&&arcModule(id)&&Date.parse(card.due)<=now', 'card&&Date.parse(card.due)<=now')],
  ['S16', 'consolidation exits removed',             STEPA, sub("${nx.exits?arcWaitExitsHTML(id):''}", '')],
  ['S17', 'while-you-wait ignores unlocked modules', STEPA, sub("if(st==='LOCKED')return arcPrereqsMet(id);", "if(st==='LOCKED')return false;")],
  ['S18', 'explainer re-open link removed',          STEPA, both(sub('<a href="#" id="explainerLink"', '<a href="#" id="explainerLinkGone"'), sub("$('#explainerLink').onclick=", "($('#explainerLink')||{}).onclick="))],
  ['W1',  'welcome row forced onto one line',        UI, both(sub('justify-content:space-between;flex-wrap:wrap;gap:12px}\n.welcome-card .wc-main', 'justify-content:space-between;flex-wrap:nowrap;gap:12px}\n.welcome-card .wc-main'), sub('.welcome-card .wc-main{min-width:0;flex:1 1 220px}', '.welcome-card .wc-main{flex:1 0 220px}'))],
  ['W2',  'welcome card stacks on desktop too',      UI, sub('.welcome-card .wc-main{min-width:0;flex:1 1 220px}', '.welcome-card .wc-main{min-width:0;flex:1 1 100%}')],
  // ── v1.7.1 · open on Command (step-a suite §S9) and the reworded risk step (loop suite §D3) ──
  ['O1',  'opens on Domains with ARC on',             STEPA, sub("  if(arcCfg().enabled)switchView('dash');\n", '')],
  ['O2',  'opens on Command with ARC off',            STEPA, sub("  if(arcCfg().enabled)switchView('dash');\n", "  switchView('dash');\n")],
  ['O3',  'Command switch bypasses the daily throttle', STEPA, sub("  if(arcCfg().enabled)switchView('dash');\n", "  if(arcCfg().enabled){state.lastWelcomeSeen=null;switchView('dash');}\n")],
  ['R1',  'risk step text differs from its other copies', LOOP, sub('"Implement the chosen treatment and verify it"', '"Implement the chosen treatment and verify it works"'), RISK_MOD],
  ['W3',  'meter split text can overflow the card',  UI, sub('.arcm-detail{font-family:var(--mono);font-size:11px;color:var(--muted-2);margin-top:6px;overflow-wrap:anywhere}', '.arcm-detail{font-family:var(--mono);font-size:11px;color:var(--muted-2);margin-top:6px;white-space:nowrap}')],
  // ── v1.8.0 · Phase 2 (phase2 suite unless noted) ──
  ['P1',  'meters include non-D1 modules',           P2S, sub('function arcDomain1ModuleIds(){ return arcDomain1Keys().map(k=>ARC_OBJECTIVE_MAP[k]); }', 'function arcDomain1ModuleIds(){ return Object.values(ARC_OBJECTIVE_MAP); }')],
  ['P1b', 'Reading meter counts non-D1 objectives',  P2S, sub('const ids=arcDomain1Keys(); // d1_0..d1_5', 'const ids=Object.keys(ARC_OBJECTIVE_MAP);')],
  ['P2',  'Today card ignores non-D1 modules',       P2S, sub('const a=arcCfg(), ids=arcAllModuleIds().filter(id=>arcModule(id));', 'const a=arcCfg(), ids=arcDomain1ModuleIds().filter(id=>arcModule(id));')],
  ['P2b', 'consolidation exits ignore non-D1',       P2S, sub('  return arcAllModuleIds().find(id=>{', '  return arcDomain1ModuleIds().find(id=>{')],
  ['P3',  'subnet fluency guard bypassed (profile)', P2S, sub("ARC.engine.step(before, event, { profile: m.profile,", "ARC.engine.step(before, event, { profile: m.profile==='SKILL'?'CONCEPT':m.profile,")],
  ['P3b', 'subnet fluency guard bypassed (hints/time not sent)', P2S, sub('submission: { ...scored, hints_used: ARC_UI.hintsUsed, latency_ms },', 'submission: { ...scored, hints_used: 0, latency_ms: 0 },')],
  ['P4',  'SOC gate scores commands, not slots',     P2S, sub("if (metric === 'correct_slot_ratio') return { response: draft || [],", "if (metric === 'correct_slot_ratio') return { response: (ARC_UI.term ? ARC_UI.term.history : draft) || [],")],
  ['P5',  'gate terminal writes drills.terminal',    P2S, sub('createTerminal({body:$(\'#arcTermBody\'),mission:false,autofocus:false,', "createTerminal({body:$('#arcTermBody'),mission:true,autofocus:false,onCleared:()=>completeDrill('terminal'),")],
  ['P6',  'free-play terminal no longer records cleared', P2S, sub("onCleared:()=>{completeDrill('terminal');", 'onCleared:()=>{')],
  ['P6b', 'free-play terminal loses its mission checklist', P2S, sub("termState=createTerminal({body:$('#termBody'),tasks:$('#termTasks'),mission:true,", "termState=createTerminal({body:$('#termBody'),tasks:null,mission:true,")],
  ['P6c', 'free-play terminal loses its teaching commentary', P2S, sub("T.note=(text,cls)=>{if(T.mission)T.print(text,cls);};", 'T.note=()=>{};')],
  ['P7',  'IR gate scored from the answer key',      P2S, sub("if (metric === 'kendall_tau') return { response: draft || [], correct: vp.correct };", "if (metric === 'kendall_tau') return { response: vp.correct.slice(), correct: vp.correct };")],
  ['P8',  'phishing gate scores a half-classified answer', P2S, sub("if (Object.keys(a).length !== total) return 'Every item needs a category.';", '')],
  ['P9',  'least-privilege gate ignores distractors', P2S, sub('"pass_threshold": {\n      "ratio": 1.0\n    }', '"pass_threshold": {\n      "min_correct": 3,\n      "item_count": 4\n    }'), LP_MOD],
  ['P10', 'module with an unresolvable prerequisite still loads', P2S, sub("if (!byId.has(p)) { byId.delete(m.id); ARC.dropped.push({ id: m.id, why: `prerequisite ${p} unavailable` }); changed = true; break; }", 'if (0) {}')],
  ['P11', 'SKILL result screen claims the gate cleared', P2S, sub("const cleared=['PHASE_3_SYNTHESIS','PHASE_4_SPACED_QUEUE'].includes(r.state);", 'const cleared=r.passed;')],
  ['P12', 'SKILL module skips its prequestion',      P2S, sub(', has_prequestion: !!m.content?.prequestion, params });', ', params });')],
  ['P13', 'gate terminal prints the finding commentary', P2S, sub("T.note=(text,cls)=>{if(T.mission)T.print(text,cls);};", 'T.note=(text,cls)=>T.print(text,cls);')],
  ['U1',  'long phishing addresses no longer wrap',  UI, sub('.arc-item .ai-txt{min-width:0;overflow-wrap:anywhere}', '')],
  ['U2',  'gate terminal input can overflow',        UI, sub('.arc-term .term-input{min-width:0;width:100%;font-size:16px}', '.arc-term .term-input{min-width:240px;font-size:16px}')],
  ['U3',  'labelled finding slots squeezed beside long labels', UI, sub('.arc-slots.labelled .arc-slot{flex-direction:column;align-items:stretch;gap:5px}', '.arc-slots.labelled .arc-slot span{width:200px}')],
  // ── v1.8.1 · gate attempts, shared-origin caches, select-all drills (issues suite) ──
  ['E1a', 'reopening a gate resets hints and clock', ISS, sub('resumed = !!cur && Number.isFinite(cur.startedAt);', 'resumed = false;')],
  ['E1b', 'a revealed hint is not saved',            ISS, sub('arcCfg().attempts[id].hints = ++ARC_UI.hintsUsed;', '++ARC_UI.hintsUsed;')],
  ['E1c', 'the clock restarts on reopening',         ISS, sub('ARC_UI.startedAt = a.attempts[id].startedAt;', 'ARC_UI.startedAt = Date.now();')],
  ['E1d', 'submitting does not end the attempt',     ISS, sub('if (arcCfg().attempts) delete arcCfg().attempts[m.id];', '')],
  ['E1e', 'attempts shared across modules',          ISS, both(sub('const cur = a.attempts[id],', "id = 'any'; const cur = a.attempts[id],"), sub('arcCfg().attempts[id].hints =', 'arcCfg().attempts.any.hints ='))],
  ['E1f', 'resumed hints not shown again',           ISS, sub('gate.hints.slice(0,ARC_UI.hintsUsed)', 'gate.hints.slice(0,0)')],
  ['E2a', 'activation deletes other apps\' caches',  ISS, sub("k.startsWith('aegis-') && ", ''), 'sw.js'],
  ['E2b', 'activation keeps old AEGIS caches',       ISS, sub("k.startsWith('aegis-') && k !== CACHE", 'false'), 'sw.js'],
  ['E2c', 'prefix matched anywhere in the key',      ISS, sub("k.startsWith('aegis-')", "k.includes('aegis-')"), 'sw.js'],
  ['E3a', 'select-all drill accepted',               ISS, sub("if (dvp.accuracy_metric === 'set_f1' &&", 'if (0 &&')],
  ['E3b', 'CIA drill threshold ignores wrong picks', ISS, sub('"ratio": 1.0', '"min_correct": 3, "item_count": 4'), 'modules/d1-00-cia-triad.arc-module.json'],
  ['E3c', 'control drill threshold ignores wrong picks', ISS, sub('"ratio": 1.0', '"min_correct": 3, "item_count": 4'), 'modules/d1-02-control-types.arc-module.json'],
  // ── v1.8.2 · ARC 4.3.1, spec row 18 (issues suite §E4) ──
  ['E4a', 'REVIEW moves any state into the queue',   ISS, sub('if (s.state !== "PHASE_4_SPACED_QUEUE" && s.state !== "MASTERED") return s;', ''), 'arc/engine/arc-core.mjs'],
  ['E4b', 'REVIEW forgets a module was mastered',    ISS, sub('if (s.state === "MASTERED") n.previously_mastered = true;   //', '//'), 'arc/engine/arc-core.mjs'],
  ['E4c', 'REVIEW skips the re-take gate',           ISS, sub('&& s.state !== "MASTERED") return s;', '&& s.state !== "MASTERED" && s.state !== "NEEDS_RECALIBRATION") return s;'), 'arc/engine/arc-core.mjs'],
  ['E4d', 'REVIEW no longer reschedules a mastered module', ISS, sub('"PHASE_4_SPACED_QUEUE" && s.state !== "MASTERED") return s;', '"PHASE_4_SPACED_QUEUE") return s;'), 'arc/engine/arc-core.mjs'],
  // ── v1.8.3 · ARC 4.4.0 release files ──
  ['E5a', 'set result reads the net count again',   ISS, sub('const right=picks.filter(x=>gate.validation_payload.correct_set.includes(x)).length, extra=picks.length-right;', 'const right=r.scored.correct_count, extra=picks.length-right;')],
  ['E5b', 'wrong picks no longer count',            ISS, sub('Math.max(0, tp - (sel.size - tp))', 'tp'), 'arc/engine/arc-core.mjs'],
  ['E5c', 'module overrides not passed on',         ISS, sub('?.prequestion, params });', '?.prequestion });')],
  ['R3a', 'the engine is edited inside AEGIS',      REL, sub('event.q >= 3', 'event.q >= 2'), 'arc/engine/arc-core.mjs'],
  ['R3b', 'the inline FSRS code drifts',            REL, sub('1.8722', '1.8723')],
  ['R3c', 'the module index names another release', REL, sub('"spec_version": "4.4.0"', '"spec_version": "4.3.1"'), 'modules/index.json'],
  // ── v1.9.0 · guess first, explained guesses, module status ──
  ['G1',  'Learn skips the guess',                  GS, sub('if(mid&&arcModule(mid)&&arcGuessPending(mid)){', 'if(0){')],
  ['G2',  '"Not sure" does not count as an answer', GS, sub('if (arcGuess(id)) return;   //', "if (arcGuess(id) || b.textContent === 'Not sure') return;   //")],
  ['G3',  'the ARC loop asks the guess again',      GS, sub("arcDrawGuess(c,id,head,()=>{arcStep(id,{type:'PREQUESTION_DONE'})", "arcCfg().log=arcCfg().log.filter(e=>e.site!=='prequestion'||e.module_id!==id||!e.seen);arcDrawGuess(c,id,head,()=>{arcStep(id,{type:'PREQUESTION_DONE'})")],
  ['G4',  'Learn starts the module',                GS, sub("const L=LESSONS[key];currentLesson=null;", "const L=LESSONS[key];currentLesson=null;arcStep(mid,{type:'PREREQ_RESOLVED'});")],
  ['G5',  'the reading comes before the explanation', GS, sub('if (arcGuessExplained(id)) { arcDrawGuess(root, id, head, next, nextLabel); root.querySelector', 'if (0) { root.querySelector')],
  ['G6',  'the guess points at the wrong answer',   PROBE, sub('"answer": 2,', '"answer": 1,'), 'modules/d1-00-cia-triad.arc-module.json'],
  ['G7',  'answers shown before a pass',            GS, sub("if(!arcAnswersOpen(id)){", 'if(0){')],
  ['G8',  'answers still shown after a lapse',      GS, sub("'PHASE_4_SPACED_QUEUE', 'MASTERED'].includes(arcCfg().fsm[id]?.state);", "'PHASE_4_SPACED_QUEUE', 'MASTERED', 'NEEDS_RECALIBRATION'].includes(arcCfg().fsm[id]?.state);")],
  ['G9',  'the yes/no finding is named alone',      GS, sub('(Array.isArray(rv) ? rv : vp.slot_labels || [])', '(vp.slot_labels || [])')],
  ['G9b', '… and the module check notices it too',  PROBE, s => { const i = s.lastIndexOf('"Time span and outcome"'); if (i < 0) throw new Error('pattern not found: revisit'); return s.slice(0, i) + '"Whether it succeeded"' + s.slice(i + 23); }, 'modules/d5-02-logging-monitoring.arc-module.json'],
  ['G10', 'opening the status page starts the gate clock', GS, sub('function openArcStatus(id){ arcOpenShell(id);', 'function openArcStatus(id){ arcOpenShell(id); arcGateAttempt(id);')],
  ['G11', 'opening the status page creates a record', GS, sub("s=a.fsm[id]||ARC.engine.initialState('LOCKED'),c=$('#arcContent');", "s=arcFsm(id),c=$('#arcContent');")],
  ['G12', 'recording a miss changes the score',     GS, sub("missed: arcMissed(gate, ARC_UI.draft),   //", "missed: (scored.correct_count -= arcMissed(gate, ARC_UI.draft).length, arcMissed(gate, ARC_UI.draft)),   //")],
  ['G13', 'phishing miss names both categories',    GS, sub("if (typeof rv === 'string') return [rv];", '')],
  ['G14', 'result screen names the missed items',   GS, sub("${cleared?'':arcIdeasHTML(m,last.missed)}", "${cleared?'':arcIdeasHTML(m,last.missed)+escHtml(JSON.stringify(last.missed))}")],
  ['G15', 'a right answer does not clear the term', GS, sub('if(pick===q.ans)delete tm[q.slug];', 'if(pick===q.ans);')],
  ['G16', 'guess asked with ARC off',               GS, sub('const mid=arcLive()?ARC_OBJECTIVE_MAP[key]:null;', 'const mid=ARC_OBJECTIVE_MAP[key];')],
  ['G17', 'a reworded question replays the old guess', GS, sub('e.prompt === p.prompt : !p.reworded', 'e.prompt === p.prompt : true')],
  ['G18', 'the explanation is lost on reopening',   GS, sub('return !g || (!g.seen && arcGuessExplained(id));', 'return !g;')],
  ['G19', 'review mistakes listed on the page',     GS, sub('raw_accuracy: scored.raw_accuracy, passed: ARC.engine.isPassed(scored, drill.pass_threshold),', 'raw_accuracy: scored.raw_accuracy, passed: ARC.engine.isPassed(scored, drill.pass_threshold), missed: arcMissed(drill, draft),')],
  ['G20', 'status text shares an element id',       GS, sub('id="arcStand"', 'id="arcStatus"')],
  ['G21', 'long answers pushed off a narrow phone', GS, both(sub('.arc-st-row span{min-width:0;overflow-wrap:anywhere}', '.arc-st-row span{white-space:nowrap}'), sub('text-align:right;max-width:58%}', 'text-align:right}'))],
  // ── v1.9.1 · code of ethics corrections ──
  ['ET1', 'the tab says only members may report Canon IV', GS, sub('other certified or licensed professionals who also follow a code of ethics</b>', 'other members</b>')],
  ['ET2', 'the reading says only members may report Canon IV', GS, sub('other certified or licensed professionals who also follow a code of ethics**', 'other members**'), ETH_MOD],
  ['ET3', 'the reading says ISC2 ranks the canons',  GS, sub("ISC2's published Code does not rank the canons", 'ISC2 states that the canons are not equal'), ETH_MOD],
  ['ET4', 'the Tribunal calls silence a breach outright', GS, sub('may itself count as a Canon IV breach', 'is itself a Canon IV breach')],
  ['ET5', 'the classic lesson changes beyond the correction', GS, sub('The usual ordering in short: society', 'The ordering is the whole point: society')],
  // ── v1.10.0 · Phase 3 batch 1 (phase2 suite §P10 unless noted) ──
  ['H9v', 'long version number keeps its tag at 480px', UI, sub(TAG520, '')],
  ['B1',  'triage no longer waits for incident response', P2S, sub('"isc2.cc.d2.incident-response"', '"isc2.cc.d1.cia-triad"'), 'modules/d2-04-triage-escalation.arc-module.json'],
  ['B1b', 'privileged accounts no longer waits for least privilege', P2S, sub('"isc2.cc.d3.least-privilege"', '"isc2.cc.d1.cia-triad"'), 'modules/d3-04-privileged-accounts.arc-module.json'],
  ['B2',  'hardening gate forgives a wrong pick',   P2S, sub('"ratio": 1', '"min_correct": 4,\n      "item_count": 5'), 'modules/d5-03-system-hardening.arc-module.json'],
  ['B2b', 'triage gate forgives two misses',        P2S, sub('"min_correct": 9', '"min_correct": 8'), 'modules/d2-04-triage-escalation.arc-module.json'],
  ['B3',  'RTO yes/no finding named alone',         P2S, s => { const i = s.lastIndexOf('"Downtime against its target"'); if (i < 0) throw new Error('pattern not found: revisit'); return s.slice(0, i) + '"Whether the RTO was met"' + s.slice(i + 29); }, 'modules/d2-05-rto-rpo.arc-module.json'],
  ['B3b', 'RTO key disagrees with the prompt',      P2S, sub('fails at 15:00', 'fails at 14:00'), 'modules/d2-05-rto-rpo.arc-module.json'],
  ['B4',  'guess points at the wrong answer',       PROBE, sub('"answer": 0', '"answer": 1'), 'modules/d3-03-separation-of-duties.arc-module.json'],
  ['B5',  'Domain 2 topics counted in the Domain 1 meters', P2S, sub('.filter(k=>/^d1_/.test(k))', '.filter(k=>/^d[12]_/.test(k))')],
  ['B6',  'CIA drill back to four wrong options',   PROBE, s => { const o = s.replace(/,\s*"Hashing each lab result to detect changes",\s*"Masking patient names on shared screens",\s*"An audit trail of who opened each record"/, ''); if (o === s) throw new Error('pattern not found: added options'); return o; }, 'modules/d1-00-cia-triad.arc-module.json'],
  ['B7',  'baseline lines run together on the gate', P2S, sub(';white-space:pre-line">${escHtml(gate.prompt)}', '">${escHtml(gate.prompt)}')],
  ['B8',  'a module cites an unregistered source',  PROBE, sub('"nist-sp800-128"', '"nist-sp800-999"'), 'modules/d5-03-system-hardening.arc-module.json'],
  // ── v1.11.0 · the Sep 2026 outline (outline suite) ──
  ['N1',  'topic keys go back to list position',    OUT, both(sub('${d.learn.map(([key,...o])=>{const L=', "${d.learn.map(([,...o],j)=>{const key=d.id+'_'+j;const L="), sub('d.learn.forEach(t=>{if(state.objectives[t[0]])done++;})', "d.learn.forEach((_,j)=>{if(state.objectives[d.id+'_'+j])done++;})"))],
  ['N2',  'a topic is listed in two domains',       OUT, sub("     ['d5_3',", "     ['d5_1','Security awareness training: social engineering & password protection','b'],\n     ['d5_3',")],
  ['N3',  'a module shows its stored label',        OUT, s => sub("return a?areaLabel(a):m.domain;", "return 'Domain 2 · '+m.domain;")(s)],
  ['N3b', 'a moved topic keeps its old lesson label', OUT, sub('${areaLabel(areaOfTopic(key))} · Lesson', "${areaLabel(areaById(key.slice(0,2)))} · Lesson")],
  ['N4',  'Beyond the CC counts toward readiness',  OUT, sub("quiz:'beyond',counts:false,", "quiz:'beyond',")],
  ['N5',  'missing topics count in the percentage', OUT, sub('const total=d.learn.length;', 'const total=d.learn.length+(d.missing||[]).length;')],
  ['N6',  'an old quiz pass still counts',          OUT, sub('state.domQuiz[a.quiz]||0;', 'state.domQuiz[a.quiz]||state.domQuiz[a.id]||0;')],
  ['N6b', 'the Domain 1 pass is lost',              OUT, sub("quiz:'d1'", "quiz:'principles'")],
  ['N7',  'the mixed exam asks beyond the CC',      OUT, sub('QUIZ[i].d===domId:countsForCC(areaById(QUIZ[i].d))', "QUIZ[i].d===domId:QUIZ[i].d!=='ai'")],
  ['N8',  'the Today order ignores the new domains', OUT, both(sub("  d2_3:'isc2.cc.d2.incident-response',\n", ''), sub("  d2_5:'isc2.cc.d2.rto-rpo',\n", "  d2_3:'isc2.cc.d2.incident-response',\n  d2_5:'isc2.cc.d2.rto-rpo',\n"))],
  ['N9',  'the app still claims the 2025 outline',  OUT, sub("asOf:'2026-09-01'", "asOf:'2025-10-01'")],
  ['N10', 'the domain label becomes a glossary link', OUT, sub("p.classList.contains('l-eyebrow')||", '')],
  ['N11', 'a long label runs under the close button', OUT, sub('display:block;padding-right:44px;', '')],
  ['N12', 'a missing topic gets a tick box',        OUT, sub('${d.missing.map(t=>`<li>${t}</li>`)', '${d.missing.map(t=>`<li><input type="checkbox">${t}</li>`)')],
  // ── v1.12.0 · eight missing topics, and readings with ARC off ──
  ...[['grc-planning', 'd1.governance'], ['measuring-effectiveness', 'd1.risk-lifecycle'], ['identity-lifecycle', 'd3.least-privilege'], ['shared-responsibility', 'cloud-models'], ['asset-lifecycle', 'd5.system-hardening']]
    .map(([f, need], i) => ['Q1' + 'abcde'[i], `${f} no longer waits`, P2S, sub(`"isc2.cc.${need}"`, '"isc2.cc.d1.cia-triad"'), `modules/cc-${f}.arc-module.json`]),
  ['Q2',  'a new topic is still listed as missing', OUT, sub("'Defense in depth: layers that do not fail together','i']],", "'Defense in depth: layers that do not fail together','i']],missing:['Shared responsibility in the cloud','Wireless security'],")],
  ['Q3',  'a new topic has no domain',              OUT, sub("     ['cc_security_testing','Security testing: scans, code analysis and team exercises','i'],\n", '')],
  ['Q4',  'metrics yes/no finding named alone',     P2S, s => { const o = s.replace(/"Risk indicators and their limits"/, '"Whether to act on line C"'); if (o === s) throw new Error('pattern not found: revisit'); return o; }, 'modules/cc-measuring-effectiveness.arc-module.json'],
  ['Q4b', 'metrics key disagrees with the report',  P2S, sub('180 of 200', '170 of 200'), 'modules/cc-measuring-effectiveness.arc-module.json'],
  ['Q5',  'the ARC-off reading records ARC progress', OUT, sub("  linkifyGlossary($('#readingBody'));", "  linkifyGlossary($('#readingBody'));(state.arc=state.arc||{enabled:false,fsm:{},cards:{},log:[]}).fsm[mid]={state:'PHASE_1_CHUNK'};save();")],
  ['Q6',  'the ARC-off reading shows the gate',     OUT, sub('${arcMd(m.content.reading_markdown)}</div>', '${arcMd(m.content.reading_markdown)}${escHtml(m.gate.prompt)}</div>')],
  ['Q7',  'a new topic moves a Domain 1 meter',     P2S, sub('.filter(k=>/^d1_/.test(k))', '.filter(k=>/^(d1|cc)_/.test(k))')],
  ['Q8',  'a failed download still ticks the topic', OUT, sub("  currentLesson=null;   // until", "  currentLesson=key;   // until")],
  ['Q9',  'a late file replaces another lesson',    OUT, sub("  if(token!==readingToken)return;", '')],
  ['Q10', 'the reading skips the guess with ARC on', OUT, sub("  if(arcLive()&&arcModule(mid)){openArcStatus(mid);return;}", '')],
  ['Q11', 'both buttons show with ARC on',          OUT, sub('.learn-btn.off{display:none}', '')],
  ['Q12', 'the wrong module is accepted',           OUT, sub("got.id===mid&&", '')],
  ['Q13', 'every module is fetched for one reading', OUT, sub("  let m=null;\n  try{", "  let m=null;\n  try{await loadArcCorpus();")],
  ['Q14', 'a new sorting gate lets two misses through', P2S, sub('"min_correct": 9', '"min_correct": 8'), 'modules/cc-security-testing.arc-module.json'],
  // ── v1.13.0 · six plain lessons gain ARC ──
  ['Z1a', 'disaster recovery no longer waits for RTO and RPO', P2S, sub('"isc2.cc.d2.rto-rpo"', '"isc2.cc.d1.cia-triad"'), 'modules/cc-disaster-recovery.arc-module.json'],
  ['Z1b', 'physical and logical access no longer waits for control types', P2S, sub('"isc2.cc.d1.control-types"', '"isc2.cc.d1.cia-triad"'), 'modules/cc-physical-logical-access.arc-module.json'],
  ['Z2',  'ARC off shows the ARC reading, not the plain lesson', OUT, sub("const L=LESSONS[key];if(!L){openReading(key);return;}", "const L=LESSONS[key];if(!L||(!arcLive()&&ARC_OBJECTIVE_MAP[key])){openReading(key);return;}")],
  ['Z3',  'a new module is missing from the map',   OUT, sub("  d2_2:'isc2.cc.backups',\n", '')],
  ['Z4',  'readiness counts ARC as well as ticks',  OUT, s => { const o = s.replace(/(function domainPct\(d\)\{)/, '$1if(d.learn.some(t=>t[0]==="d2_0"))return 1;'); if (o === s) throw new Error('pattern not found: domainPct'); return o; }],
  ['Z5',  'a second restore order works',           P2S, sub('The marks program will not start if it can\'t open the database.', 'The marks program needs nothing else.'), 'modules/cc-disaster-recovery.arc-module.json'],
  ['Z6',  'a usable backup is keyed as wrong',      P2S, sub('has been connected to the cash desk\'s computer ever since', 'was unplugged that evening'), 'modules/cc-backups.arc-module.json'],
  ['Z7a', 'the backups lesson says paying was never needed', OUT, sub("instead of paying to get your files back. If the attackers also <i>stole</i> files, that is a separate problem: a backup returns your data, but it can't undo a theft.", 'instead of paying a ransom. The offline copy is the single reason paying was never on the table.')],
  ['Z7b', '3-2-1 alone is said to stop ransomware', OUT, sub('That covers faults and local disasters. For ransomware, one copy must also be offline or impossible to change.', 'resilience against local disasters and ransomware.')],
  ['Z7c', 'cameras are listed as a barrier',        OUT, sub("guards. Cameras record who came in, but on their own they don't stop anyone.", 'guards, cameras.')],
  ['Z7d', 'the legal hold is gone from the lesson', OUT, sub(' The exception is a <b>legal hold</b>: evidence for a court case or investigation must be kept until the hold is lifted.', '')],
  ['Z8',  'the plain lesson no longer answers its guess', OUT, sub("\n  <p>A password alone doesn't protect a stolen laptop. The thief can read the disk from another computer, unless the disk is <b>encrypted</b>.</p>", '')],
  // ── v1.12.1 · Security+ SY0-801 ──
  ['Y1',  'the app still shows SY0-701',            OUT, sub("outline:'SY0-801 (V8)',asOf:'2026-11-17'", "outline:'SY0-701 (2026 objectives)',asOf:'2026-07-01'")],
  ['Y2',  'the version list is not updated',        OUT, sub('"outline": "SY0-801 (V8)", "asOf": "2026-11-17"', '"outline": "SY0-701 (2026 objectives)", "asOf": "2026-07-01"'), 'outline-versions.json'],
  ['Y3',  'app and list disagree on another cert',  OUT, sub('"CEH v13"', '"CEH v14"'), 'outline-versions.json'],
  ['Y4',  'the Security+ card claims full alignment', OUT, sub("${c.target?'AEGIS aligned to':'Current exam edition'}", 'AEGIS aligned to')],
  ['Y5',  'the SY0-701 and coverage line is gone',  OUT, sub('${c.scope?`<div class="cur-scope">${c.scope}</div>`:\'\'}', '')],
  ['Y6',  'the scope line runs off a phone',        OUT, sub('.cur-scope{', '.cur-scope{white-space:nowrap;')],
  ['Y7',  'the Cert Map keeps two columns on a phone', OUT, sub('@media(max-width:640px){.cert-grid{grid-template-columns:minmax(0,1fr)}}\n', '')],
  // ── v1.13.1 · Cert Map editions and the update button ──
  ['M1',  'the app still shows CS0-003',            OUT, sub("outline:'CS0-004 (V4)',asOf:'2026-06-23'", "outline:'CS0-003',asOf:'2023-06-06'")],
  ['M2',  'the list still shows the old CCSP outline', OUT, sub('"outline": "Exam outline — effective Aug 1, 2026", "asOf": "2026-08-01"', '"outline": "Exam outline — effective Aug 1, 2022", "asOf": "2022-08-01"'), 'outline-versions.json'],
  ['M3',  'the app still shows the 2022 CISM outline', OUT, sub("outline:'Content outline — effective Nov 3, 2026',asOf:'2026-11-03'", "outline:'Content outline — 2022 update',asOf:'2022-06-01'")],
  ['M4',  'the 2027 CISSP outline is not announced', OUT, sub('"outline": "Exam outline — effective Apr 15, 2027", "asOf": "2027-04-15"', '"outline": "Exam outline — effective Apr 15, 2024", "asOf": "2024-04-15"'), 'outline-versions.json'],
  ['M5',  'an outline in force still reads Upcoming', OUT, sub('const upcoming=normDate(rem.asOf)>today;', 'const upcoming=normDate(rem.asOf)>=today;')],
  ['M6',  'the OSCP scoring line is gone',          OUT, sub('Since 1 December 2026 the score is scaled from 100 to 500, and 400 passes.', '70 points out of 100 passes.')],
  ['M7',  'the update button sits off to the right', OUT, sub('<div>\n        <button class="btn sm" id="checkOutlinesBtn">', '<div style="text-align:right">\n        <button class="btn sm" id="checkOutlinesBtn">')],
  ['M8',  'an old requirement is back',             OUT, sub('5 yrs in infosec management, across ≥3 of the 4 domains', '5 yrs InfoSec, ≥3 yrs in security management')],
  // ── v1.14.0 · the nine networking topics ──
  ['AA1a', 'network hardware no longer waits for the OSI model', P2S, sub("\"isc2.cc.osi-model\"", "\"isc2.cc.d1.cia-triad\""), 'modules/cc-network-hardware.arc-module.json'],
  ['AA1b', 'firewalls no longer waits for core protocols', P2S, sub("\"isc2.cc.core-protocols\"", "\"isc2.cc.d1.cia-triad\""), 'modules/cc-firewalls-segmentation.arc-module.json'],
  ['AA1c', 'VPNs no longer waits for encryption', P2S, sub("\"isc2.cc.d5.encryption-fundamentals\"", "\"isc2.cc.d1.cia-triad\""), 'modules/cc-vpns.arc-module.json'],
  ['AA1d', 'Zero Trust no longer waits for firewalls', P2S, sub("\"isc2.cc.firewalls-segmentation\"", "\"isc2.cc.d1.cia-triad\""), 'modules/cc-zero-trust.arc-module.json'],
  ['AA1e', 'embedded systems no longer waits for firewalls', P2S, sub("\"isc2.cc.firewalls-segmentation\"", "\"isc2.cc.d1.cia-triad\""), 'modules/cc-embedded-systems.arc-module.json'],
  ['AA1f', 'defense in depth no longer waits for control types', P2S, sub("\"isc2.cc.d1.control-types\"", "\"isc2.cc.d1.cia-triad\""), 'modules/cc-defense-in-depth.arc-module.json'],
  ['AA2',  'a new topic sits in no domain',          OUT, sub("     ['cc_wireless','Wireless security: WPA3, guest networks and false access points','b'],\n", "")],
  ['AA3',  'an empty "not in AEGIS yet" box is left', OUT, sub("'Defense in depth: layers that do not fail together','i']],", "'Defense in depth: layers that do not fail together','i']],missing:[],")],
  ['AA4',  'the firewall key ignores the order of the rules', P2S, moveItem('Rule 2', 'Rule 3', 'Guest Wi-Fi to the web server, port 22'), 'modules/cc-firewalls-segmentation.arc-module.json'],
  ['AA5',  'being in the building earns access',     P2S, moveItem('distractors', 'correct_set', 'skipped because he is inside the building'), 'modules/cc-zero-trust.arc-module.json'],
  ['AA6',  'a new topic lands in Domain 5 as well',  OUT, sub("['d5_4','Encryption fundamentals (symmetric / asymmetric / hashing)','i']],", "['d5_4','Encryption fundamentals (symmetric / asymmetric / hashing)','i'],['cc_embedded_2','Embedded systems in operations','i']],")],
  ['AA7a', 'TLS is back at layer 6 or 7',            OUT, sub("MAC spoofing is a Layer 2 attack. TLS encryption runs on top of TCP and doesn't fit neatly into one OSI layer, so books place it differently.", "TLS encryption sits up around Layer 6/7; MAC spoofing is a Layer 2 attack.")],
  ['AA7b', 'a port is proof of the program again',   OUT, sub("knowing the defaults lets you spot the odd one out. But a port is a convention, not proof: any program can use any port, and harmful ones often pick a busy one such as 443. You should also", "knowing the defaults lets you spot the odd one out, and you should")],
  ['AA7c', 'the firewall sees everything again',     OUT, sub("The switch/router boundary is where you segment and filter traffic between trust zones. A firewall judges only what passes through it: two computers on the same switch and the same subnet normally talk directly, and the firewall never sees that traffic.</p>", "The switch/router boundary is where you segment and filter traffic between trust zones.</p>")],
  ['AA7d', 'ZTNA is another name for Zero Trust again', OUT, sub("t:'Zero Trust',aka:[],", "t:'Zero Trust',aka:['ZTNA'],")],
  ['AA8',  'the plain OSI lesson no longer answers its guess', OUT, sub("Each router on the way takes off the frame and adds a new one for the next stretch, so your MAC address never leaves your own network. The server takes off the last headers to read the request.</div>", "The server reverses the process to read it.</div>")],
  ['AA9',  'a networking module is missing from the map', OUT, sub("  cc_defense_in_depth:'isc2.cc.defense-in-depth',\n", "")],
  ['AA10', 'the firewall rules run together in one paragraph', UI, sub("\\n• Rule", " • Rule"), 'modules/cc-firewalls-segmentation.arc-module.json'],
  ['AA11', 'the switch text still counts 26 topics', OUT, sub("Every topic on the CC outline: all of Domain 1 and 35 more.", "All of Domain 1 and 26 more topics so far.")],
  // v1.15.0: the AI Security section
  ['AB1',  'AI Security counts toward readiness',    OUT, sub("quiz:'ai',counts:false,", "quiz:'ai',")],
  ['AB2',  'an AI question appears in the mixed CC exam', OUT, sub('QUIZ[i].d===domId:countsForCC(areaById(QUIZ[i].d))', "QUIZ[i].d===domId:QUIZ[i].d!=='beyond'")],
  ['AB3',  'an AI term says that it is on the CC exam', OUT, sub('${countsForCC(areaById(g.d))?areaLabel(', "${g.d!=='beyond'?areaLabel(")],
  ['AB4a', 'AI terms count in the vocabulary share', OUT, sub('counts:false,countsTerms:false,', 'counts:false,')],
  ['AB4b', 'learning an AI term raises readiness',   OUT, sub('Object.keys(state.termsMastered||{}).filter(countsTermForCC).length', 'Object.keys(state.termsMastered||{}).length')],
  ['AB4c', 'terms of Beyond the CC stop counting',   OUT, sub("quiz:'beyond',counts:false,", "quiz:'beyond',counts:false,countsTerms:false,")],
  ['AB5a', 'attacks on AI waits for nothing',        P2S, sub('"isc2.cc.d1.cia-triad"', ''), 'modules/ai-attacks.arc-module.json'],
  ['AB5b', 'AI data and output waits for nothing',   P2S, sub('"isc2.cc.d1.cia-triad"', ''), 'modules/ai-data-and-output.arc-module.json'],
  ['AB5c', 'AI agents no longer waits for least privilege', P2S, sub('"isc2.cc.d3.least-privilege",', ''), 'modules/ai-agents.arc-module.json'],
  ['AB5d', 'AI agents no longer waits for attacks on AI', P2S, sub('"aegis.ai.attacks"', '"isc2.cc.d1.cia-triad"'), 'modules/ai-agents.arc-module.json'],
  ['AB5e', 'AI in defense no longer waits for security awareness', P2S, sub('"isc2.cc.d5.security-awareness"', '"isc2.cc.d1.cia-triad"'), 'modules/ai-offense-defense.arc-module.json'],
  ['AB5f', 'AI risk no longer waits for the risk lifecycle', P2S, sub('"isc2.cc.d1.risk-lifecycle"', '"isc2.cc.d1.cia-triad"'), 'modules/ai-risk-management.arc-module.json'],
  ['AB6a', 'the agent gate wants the shared account', P2S, moveItem('distractors', 'correct_set', 'shared account'), 'modules/ai-agents.arc-module.json'],
  ['AB6b', 'the agent gate passes with a wrong extra', P2S, sub('"ratio": 1', '"ratio": 0.8'), 'modules/ai-agents.arc-module.json'],
  ['AB7',  'a topic that waits for two names only one', P2S, sub("needs.map(name).join(' and ')", 't')],
  ['AB8',  'the AI notes link to the wrong section',  OUT, sub('selectDomain(AREAS.indexOf(AI_SECURITY))', 'selectDomain(AREAS.indexOf(BEYOND))')],
  ['AB9',  '"bias" leads to business impact analysis again', OUT, sub("t:'Bias',", "t:'Unfair results',")],
  ['AB10', 'a reading teaches the draft framework',   OUT, sub('A newer version exists as a draft, so this lesson uses 1.0.', 'Version 2.0 has replaced it.'), 'modules/ai-risk-management.arc-module.json'],
  ['AB11', 'the section no longer says that it does not count', OUT, sub(', so they do not count toward your CC readiness. Security+ SY0-801 does test', '. Security+ SY0-801 does test')],
  ['AB12', 'an AI topic is missing from the map',     OUT, sub("  ai_risk:'aegis.ai.risk-management',\n", '')],
  ['AB13', 'the tool may lock a whole team',          P2S, moveItem('An analyst decides', 'The tool may act alone', 'whole sales team'), 'modules/ai-offense-defense.arc-module.json'],
  ['AB14', 'Beyond the CC changes its heading',       OUT, sub("tab:'NOT ON THE EXAM OUTLINE'", "tab:'NOT ON THE CC OUTLINE'")],
  // ── v1.16.0 · the Security+ map ──
  ['SM1',  'an objective is missing',               OUT, s => s.replace(/  \['4\.7',.*\n/, '')],
  ['SM2',  'an objective is listed twice',          OUT, s => s.replace(/(  \['4\.7',.*\n)/, '$1$1')],
  ['SM3',  'a topic key that does not exist',       OUT, sub("'d5_2 d2_3 d2_4 d3_2 sp_monitoring sp_records sp_evidence d4_7'", "'d5_2 d2_3 d2_9 d3_2 sp_monitoring sp_records sp_evidence d4_7'")],
  ['SM4',  'a topic with no lesson counts as coverage', OUT, sub("sp_web_attacks sp_devices sp_email_data d4_9'", "sp_web_attacks sp_devices sp_email_data d4_10'")],
  ['SM5',  'a level is shown by color alone',       OUT, sub('${o.level.toLowerCase()}">${o.level}</span>', '${o.level.toLowerCase()}"></span>')],
  ['SM6',  'a level is more generous than the review', OUT, sub("'Protecting data','Little'", "'Protecting data','Partly'")],
  ['SM7',  'using the map ticks the topic',         OUT, sub('closeSecmap(false);goToTopic(b.dataset.topic);', 'closeSecmap(false);state.objectives[b.dataset.topic]=true;save();goToTopic(b.dataset.topic);')],
  ['SM8',  'the card says "not checked" again',     OUT, s => s.replace(/Of the '\+SECPLUS_MAP\.length.*only a little\./, "It has not been checked against all the SY0-801 objectives.")],
  ['SM9',  'a filtered topic stays hidden',         OUT, sub("if(li.classList.contains('hidden'))$('.lvl-chip[data-lvl=\"all\"]').click();", '')],
  ['SM10', 'the missing line is gone',              OUT, sub('<p class="sm-miss"><b>Missing:</b> ${o.missing}.</p>', '')],
  ['SM11', 'topic names run off a phone',           OUT, sub('.sm-topics button{max-width:100%;', '.sm-topics button{white-space:nowrap;flex:none;')],
  ['SM12', 'Escape does not close the map',         OUT, sub("if(e.key==='Escape'&&$('#secmapOverlay')", "if(e.key==='F9'&&$('#secmapOverlay')")],
  ['SM13', 'the README says "not checked" again',   OUT, s => s.replace(/it covers \d+ mostly,/, 'it has not yet been checked,'), 'README.md'],
  ['SM14', 'a link opens the first domain',         OUT, sub('selectDomain(AREAS.indexOf(areaOfTopic(key)));', 'selectDomain(0);')],
  ['SM15', 'an exam weight is wrong',               OUT, sub('[16,24,19,27,14]', '[12,22,18,28,20]')],
  ['SM16', 'ARC states are not shown',              OUT, sub('${topicName(k)}${secmapState(k)}', '${topicName(k)}')],
  ['SM17', 'the warning is gone',                   OUT, sub('<b>It is not enough for that exam by itself:</b> study', 'Study')],
  // ── v1.17.0 · Security+ Topics, attacks ──
  ['SP1',  'Security+ Topics count toward readiness', OUT, sub("quiz:'secplus',counts:false,", "quiz:'secplus',")],
  ['SP2',  'their terms count in the vocabulary share', OUT, sub("quiz:'secplus',counts:false,countsTerms:false,", "quiz:'secplus',counts:false,")],
  ['SP3',  'an older term moves to the new section', OUT, sub("malware:{t:'Malware',aka:[],d:'d5'", "malware:{t:'Malware',aka:[],d:'secplus'")],
  ['SP4',  'a Security+ question appears in the mixed CC exam', OUT, sub('QUIZ[i].d===domId:countsForCC(areaById(QUIZ[i].d))', "QUIZ[i].d===domId:!['beyond','ai'].includes(QUIZ[i].d)")],
  ['SP5a', 'malware waits for nothing',             P2S, sub('"isc2.cc.d1.cia-triad"', ''), 'modules/secplus-malware.arc-module.json'],
  ['SP5b', 'network attacks no longer waits for protocols', P2S, sub('"isc2.cc.core-protocols"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-network-attacks.arc-module.json'],
  ['SP5c', 'web attacks no longer waits for protocols', P2S, sub('"isc2.cc.core-protocols"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-web-attacks.arc-module.json'],
  ['SP5d', 'stolen accounts no longer waits for logging', P2S, sub('"isc2.cc.d5.logging-monitoring"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-account-attacks.arc-module.json'],
  ['SP6',  'a quiz question holds raw attack markup', OUT, sub('Somebody reviews a kettle in an online shop.', 'Somebody writes <img src=x onerror=x()> in an online shop.')],
  ['SP7',  'a map level loses its new topic',       OUT, sub('ai_offense_defense sp_malware sp_network_attacks', 'ai_offense_defense sp_network_attacks')],
  ['SP8',  'a Security+ topic is missing from the map', OUT, sub("  sp_account_attacks:'aegis.secplus.account-attacks',\n", '')],
  ['SP9',  'the section no longer says that it does not count', OUT, sub(', so they do not count toward your CC readiness. If you study', '. If you study')],
  ['SP10', 'the section claims to cover the exam',  OUT, sub(', but they do not cover that exam by themselves', '')],
  ['SP12', 'kinds of weakness is rated too high',  OUT, sub("'Kinds of weakness','Partly'", "'Kinds of weakness','Mostly'")],
  // ── v1.18.0 · Security+ Topics, ways in and protection ──
  ['SQ1a', 'ways in waits for nothing',             P2S, sub('"isc2.cc.d5.security-awareness"', ''), 'modules/secplus-ways-in.arc-module.json'],
  ['SQ1b', 'kinds of weakness no longer waits for hardening', P2S, sub('"isc2.cc.d5.system-hardening"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-weaknesses.arc-module.json'],
  ['SQ1c', 'device protection no longer waits for malware', P2S, sub(',\n    "aegis.secplus.malware"', ''), 'modules/secplus-device-protection.arc-module.json'],
  ['SQ1d', 'network access control no longer waits for Wi-Fi', P2S, sub(',\n    "isc2.cc.wireless-security"', ''), 'modules/secplus-network-access-control.arc-module.json'],
  ['SQ1e', 'email checks no longer waits for data handling', P2S, sub(',\n    "isc2.cc.data-handling"', ''), 'modules/secplus-email-data-decoys.arc-module.json'],
  ['SQ2a', 'one answer of the device gate contradicts its rules', P2S, moveItem('Sandbox first', 'Let it run', 'The approved browser on the hard disk'), 'modules/secplus-device-protection.arc-module.json'],
  ['SQ2b', 'one answer of the network access gate contradicts its rules', P2S, moveItem('Guest network', 'Staff network', 'her own private phone'), 'modules/secplus-network-access-control.arc-module.json'],
  ['SQ3',  'the rules of the network access gate change places', P2S, sub('1. The device is reported as stolen: no access.\\n2. The device has no company certificate: guest network.', '1. The device has no company certificate: guest network.\\n2. The device is reported as stolen: no access.'), 'modules/secplus-network-access-control.arc-module.json'],
  ['SQ4',  'network access control moves to the Security+ section', OUT, s => { const row = s.match(/\n *(\['d4_9',[^\n]*\],)/); if (!row || !s.includes("learn:[['sp_malware'")) throw new Error('no place'); return s.replace(row[0], '').replace("learn:[['sp_malware'", 'learn:[' + row[1] + "['sp_malware'"); }],
  ['SQ5',  'network access control gets a new key, so its tick is lost', OUT, s => { if (!s.includes('d4_9')) throw new Error('no key'); return s.replaceAll('d4_9', 'sp_nac'); }],
  ['SQ6',  'the network access control reading is not connected', OUT, sub("d4_9:'aegis.secplus.network-access-control'", "d4_99:'aegis.secplus.network-access-control'")],
  ['SQ7',  'a new term counts in the vocabulary share', OUT, sub("honeypot:{t:'Honeypot',aka:['honeypots'],d:'secplus'", "honeypot:{t:'Honeypot',aka:['honeypots'],d:'d5'")],
  ['SQ8',  'a new question lands in the mixed CC exam', OUT, sub("{d:'beyond',q:'A laptop has every update", "{d:'netcloud',q:'A laptop has every update")],
  ['SQ9',  'the ways-in topic is missing from the map', OUT, sub('sp_account_attacks sp_ways_in', 'sp_account_attacks')],
  ['SQ10', 'the ways-in gate allows three mistakes', P2S, sub('"min_correct": 9', '"min_correct": 7'), 'modules/secplus-ways-in.arc-module.json'],
  // ── v1.19.0 · Security+ Topics, watching and investigating ──
  ['SR1a', 'monitoring tools no longer waits for logging', P2S, sub('"isc2.cc.d5.logging-monitoring"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-monitoring-tools.arc-module.json'],
  ['SR1b', 'records and hunting no longer waits for monitoring tools', P2S, sub('"aegis.secplus.monitoring-tools",\n    ', ''), 'modules/secplus-records-and-hunting.arc-module.json'],
  ['SR1c', 'evidence no longer waits for incident response', P2S, sub('"isc2.cc.d2.incident-response"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-evidence.arc-module.json'],
  ['SR1d', 'packet analysis no longer waits for encryption', P2S, sub(',\n    "isc2.cc.d5.encryption-fundamentals"', ''), 'modules/secplus-packet-analysis.arc-module.json'],
  ['SR2a', 'the evidence key puts the memory before the router', P2S, swapSteps(0, 1), 'modules/secplus-evidence.arc-module.json'],
  ['SR2b', 'the evidence prompt says that the connection was made 20 minutes ago', P2S, sub('was made 80 minutes ago', 'was made 20 minutes ago'), 'modules/secplus-evidence.arc-module.json'],
  ['SR2c', 'the evidence gate accepts two neighbours in the wrong order', P2S, sub('"min_correct": 10', '"min_correct": 9'), 'modules/secplus-evidence.arc-module.json'],
  ['SR3',  'the monitoring gate allows two mistakes', P2S, sub('"min_correct": 9', '"min_correct": 8'), 'modules/secplus-monitoring-tools.arc-module.json'],
  ['SR4a', 'packet analysis gets a new key, so its tick is lost', OUT, s => { if (!s.includes("'d4_7'")) throw new Error('no key'); return s.replaceAll('d4_7', 'sp_packets'); }],
  ['SR4b', 'packet analysis moves to the Security+ section', OUT, s => { const row = s.match(/\n *(\['d4_7',[^\n]*\],)/); if (!row || !s.includes("learn:[['sp_malware'")) throw new Error('no place'); return s.replace(row[0], '').replace("learn:[['sp_malware'", 'learn:[' + row[1] + "['sp_malware'"); }],
  ['SR4c', 'the packet analysis reading is not connected', OUT, sub("d4_7:'aegis.secplus.packet-analysis'", "d4_77:'aegis.secplus.packet-analysis'")],
  ['SR5a', 'a heading stands above the wrong topic', OUT, sub("sp_devices:'Protection'", "sp_email_data:'Protection'")],
  ['SR5b', 'a heading stays when the filter leaves nothing under it', OUT, sub("h.classList.toggle('hidden',!any);", '')],
  ['SR5c', 'a heading hides the topic below it', OUT, sub("</h5></li>`:''}<li data-lvl", "</h5></li>`:''}<li${g?' class=\"hidden\"':''} data-lvl")],
  ['SR6',  'a new term counts in the vocabulary share', OUT, sub("metadata:{t:'Metadata',aka:[],d:'secplus'", "metadata:{t:'Metadata',aka:[],d:'d5'")],
  ['SR7',  'a new question lands in the mixed CC exam', OUT, sub("{d:'beyond',q:'A computer sends the same small encrypted message", "{d:'netcloud',q:'A computer sends the same small encrypted message")],
  ['SR8a', 'the evidence topic is missing from the map', OUT, sub('sp_monitoring sp_records sp_evidence d4_7', 'sp_monitoring sp_records d4_7')],
  ['SR8b', 'the map calls incident response mostly covered', OUT, sub("'Incident response','Partly'", "'Incident response','Mostly'")],
  ['SR9',  'the lines of a drawing run together', OUT, sub("out.push(esc(raw)+'\\n')", 'out.push(esc(raw))')],
  // v1.20.0: fixing, signing in and automating
  ['ST1a', 'scoring no longer waits for security testing', P2S, sub('"isc2.cc.security-testing",\n    ', ''), 'modules/secplus-scoring-findings.arc-module.json'],
  ['ST1b', 'single sign-on no longer waits for the identity lifecycle', P2S, sub('"isc2.cc.identity-lifecycle"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-single-sign-on.arc-module.json'],
  ['ST1c', 'passkeys no longer waits for stolen accounts', P2S, sub('"aegis.secplus.account-attacks"', '"isc2.cc.d1.cia-triad"'), 'modules/secplus-passkeys.arc-module.json'],
  ['ST1d', 'automation no longer waits for incident response', P2S, sub(',\n    "isc2.cc.d2.incident-response"', ''), 'modules/secplus-automation.arc-module.json'],
  ['ST2a', 'one answer of the scoring gate follows the score, not the rule', P2S, moveItem('This week', 'Today', 'patient records'), 'modules/secplus-scoring-findings.arc-module.json'],
  ['ST2b', 'a finding in the scoring gate no longer says whether it is attacked', P2S, sub("The public page with the clinic's history. No attacks are known", "The public page with the clinic's history"), 'modules/secplus-scoring-findings.arc-module.json'],
  ['ST2c', 'a rule of the clinic changes, and the key does not', P2S, sub("but the system can't be reached from the internet: fix it this week", "but the system can't be reached from the internet: fix it today"), 'modules/secplus-scoring-findings.arc-module.json'],
  ['ST3',  'the passkeys gate allows two mistakes', P2S, sub('"min_correct": 9', '"min_correct": 8'), 'modules/secplus-passkeys.arc-module.json'],
  ['ST4',  'the automation reading is not connected', OUT, sub("sp_automation:'aegis.secplus.automation'", "sp_automatic:'aegis.secplus.automation'")],
  ['ST5',  'the new heading stands above the wrong topic', OUT, sub("sp_scoring:'Fixing, signing in and automating'", "sp_passkeys:'Fixing, signing in and automating'")],
  ['ST6',  'a new term counts in the vocabulary share', OUT, sub("cve:{t:'CVE',aka:['common vulnerabilities and exposures'],d:'secplus'", "cve:{t:'CVE',aka:['common vulnerabilities and exposures'],d:'d5'")],
  ['ST7',  'a new question lands in the mixed CC exam', OUT, sub("{d:'secplus',q:'A new flaw has the number", "{d:'secops',q:'A new flaw has the number")],
  ['ST8a', 'the passkeys topic is missing from the map', OUT, sub('sp_account_attacks sp_single_signon sp_passkeys', 'sp_account_attacks sp_single_signon')],
  ['ST8b', 'the map calls automation mostly covered', OUT, sub("'Automation','Partly'", "'Automation','Mostly'")],
  ['SP11', 'a sorting gate allows two mistakes',    P2S, sub('"min_correct": 9', '"min_correct": 8'), 'modules/secplus-web-attacks.arc-module.json'],
];

const only = process.argv.slice(2);
const todo = FAULTS.filter(([id]) => !only.length || only.some(o => id === o || id.startsWith(o)));
const APP_FILES = ['index.html', 'README.md', 'sw.js', 'arc', 'manifest.webmanifest', 'outline-versions.json', 'modules', 'icons'];

// A fault mutates index.html unless it names another app file (5th element).
function runOne([id, name, suite, mutate, target = 'index.html'], port) {
  return new Promise(resolve => {
    let html;
    try { html = mutate(target === 'index.html' ? SRC : readFileSync(join(REPO, target), 'utf8')); }
    catch (e) { return resolve({ id, name, status: 'BROKEN', detail: e.message.split('\n')[0] }); }
    const dir = mkdtempSync(join(tmpdir(), `aegis-fault-${id}-`));
    for (const f of APP_FILES) if (existsSync(join(REPO, f))) cpSync(join(REPO, f), join(dir, f), { recursive: true });
    writeFileSync(join(dir, target), html);
    const p = spawn('node', [suite], { cwd: REPO, env: { ...process.env, APP_ROOT: dir + '/', PORT_BASE: String(port) } });
    let out = '';
    p.stdout.on('data', d => { out += d; if (process.env.FAULT_FAST && /^\s*✗.*\n/m.test(out)) p.kill('SIGTERM'); }); p.stderr.on('data', d => (out += d));
    const kill = setTimeout(() => p.kill('SIGKILL'), 400_000);
    p.on('close', code => {
      clearTimeout(kill); rmSync(dir, { recursive: true, force: true });
      const caught = out.split('\n').map(l => l.trim()).filter(l => l.startsWith('✗'));
      resolve({ id, name, status: code === 0 ? 'ESCAPED' : 'CAUGHT', n: caught.length, first: caught[0] || out.trim().split('\n').at(-1) });
    });
  });
}

// Small pool: the suites each launch Chromium, so keep parallelism modest.
const POOL = Number(process.env.FAULT_JOBS || 3);
const results = []; let next = 0;
await Promise.all(Array.from({ length: Math.min(POOL, todo.length) }, async (_, w) => {
  while (next < todo.length) {
    const f = todo[next++];
    const r = await runOne(f, 9100 + w * 10);
    results.push(r);
    const tag = { CAUGHT: 'CAUGHT ', ESCAPED: 'ESCAPED', BROKEN: 'BROKEN ' }[r.status];
    console.log(`${tag}  ${r.id.padEnd(3)} ${r.name}${r.status === 'CAUGHT' ? `  (${r.n} check${r.n === 1 ? '' : 's'})` : ''}`);
    if ((r.status !== 'CAUGHT' || process.env.FAULT_FAST) && (r.detail || r.first)) console.log('         ' + String(r.detail || r.first).slice(0, 160));
  }
}));

const esc = results.filter(r => r.status === 'ESCAPED'), brk = results.filter(r => r.status === 'BROKEN');
console.log('\nFault injection');
console.log('─'.repeat(58));
console.log(`  ${results.length} faults · ${results.length - esc.length - brk.length} caught · ${esc.length} escaped · ${brk.length} broken`);
if (esc.length || brk.length) process.exit(1);
console.log('  PASS — every fix has a test that notices it is gone\n');
