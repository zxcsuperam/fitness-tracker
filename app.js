'use strict';
const P = window.PLAN, KEY = 'fitness-tracker-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => v === '' || v == null || isNaN(+v) || +v < 0 ? null : +v;
const r1 = n => Math.round(n * 10) / 10;

/* ---------- dates (calendar strings, Asia/Manila) ---------- */
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Manila', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
const ms = d => Date.parse(d + 'T00:00:00Z');
const add = (d, n) => new Date(ms(d) + n * 864e5).toISOString().slice(0, 10);
const diff = (a, b) => Math.round((ms(a) - ms(b)) / 864e5);
const dow = d => (new Date(ms(d)).getUTCDay() + 6) % 7; // Monday = 0
const monday = d => add(d, -dow(d));
const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', Object.assign({timeZone:'UTC'}, o || {weekday:'short', day:'numeric', month:'short'})).format(new Date(ms(d)));
const clamp = d => d < P.startDate ? P.startDate : d > P.endDate ? P.endDate : d;

/* ---------- storage ---------- */
const blank = () => ({sessions:{}, food:{}, day:{}, weights:{[P.startDate]:P.startWeightKg}, waist:{}, ticks:{}, rest:{}, edits:{}, shop:{}, spend:{}, drained:{}, menu:{}, kcalTarget:null, lastExport:null});
let storageOk = true, S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); }
catch (e) { storageOk = false; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; } catch (e) { storageOk = false; } }

let view = 'today', sel = clamp(today()), editing = false, liftPick = '', modal = null;

/* ---------- clearance, phases, schedule ---------- */
const fullClear = () => S.ticks.shoulder && S.ticks.pelvis ? [S.ticks.shoulder, S.ticks.pelvis].sort()[1] : null;
function phaseOn(d) { const u = fullClear(); if (!u || d < u) return 'safe'; return diff(d, u) < 28 ? 'split1' : 'split2'; }
const logged = s => !!s && Object.values(s.ex || {}).some(e => (e.sets || []).some(x => x && x.r != null));
const loggedDates = () => Object.keys(S.sessions).filter(d => logged(S.sessions[d])).sort();
const other = t => t === 'upper' ? 'lower' : 'upper';
function projection() {
  const done = loggedDates(), last = done[done.length - 1], out = {};
  let type = last ? other(S.sessions[last].type) : P.schedule[0].session, prev = last;
  for (const e of P.schedule.slice(done.length)) {
    let d = [e.date, today(), prev ? add(prev, 1) : e.date].sort()[2];
    if (d > P.endDate) break;
    out[d] = {type, planned:e.date, note:e.note};
    prev = d; type = other(type);
  }
  return out;
}
function sessionFor(d) {
  const rec = S.sessions[d];
  if (rec) return {type:rec.type, rec};
  const p = projection()[d];
  if (p) return p;
  if (d < today()) { const e = P.schedule.find(x => x.date === d); if (e) return {type:e.session, planned:d, past:true}; }
  return null;
}
function exercises(d, type) {
  const rec = S.sessions[d], phase = logged(rec) ? rec.phase : phaseOn(d);
  let list = P.workouts[phase][type].filter(x => !x.needsOverheadClearance || S.ticks.overhead);
  if (phase === 'safe' && type === 'upper' && S.ticks.overhead) list = list.concat(P.overheadAddOn);
  const half = P.schedule.some(e => e.halfSets && monday(e.date) === monday(d));
  return {phase, half, list:list.map(x => Object.assign({}, x, {sets:half ? Math.ceil(x.sets / 2) : x.sets, restMin:S.rest[x.name] ?? x.restMin}))};
}

/* ---------- history, pain, progression ---------- */
function history(name, before) {
  return loggedDates().filter(d => !before || d < before).map(d => {
    const e = S.sessions[d].ex[name]; if (!e) return null;
    const sets = (e.sets || []).filter(x => x && x.r != null); if (!sets.length) return null;
    const pains = sets.map(x => x.p).concat(e.pain).filter(v => v != null);
    return {d, sets, morning:e.morning, pain:pains.length ? Math.max(...pains) : null, top:Math.max(0, ...sets.map(x => x.w || 0))};
  }).filter(Boolean);
}
// Pain counts even when no reps were entered (for example, stopped on the first rep).
const painOf = e => Math.max(-1, ...[e.pain].concat((e.sets || []).map(x => x && x.p)).filter(v => v != null));
function flagged(name) {
  return Object.keys(S.sessions).some(d => {
    const e = S.sessions[d].ex?.[name];
    return e && !e.cleared && (painOf(e) >= 3 || e.morning === 'worse');
  });
}
function suggestion(x, d, phase) {
  const h = history(x.name, d), last = h[h.length - 1];
  if (!last || flagged(x.name) || last.pain > 0 || last.morning === 'worse' || !last.top) return '';
  if (phase === 'safe') {
    if (x.name !== P.chestPressName) return '';
    let i = h.length; while (i > 0 && h[i-1].pain === 0 && h[i-1].morning !== 'worse') i--;
    if (i >= h.length - 1 || diff(d, h[i].d) < 14) return '';
    let inc = null; for (let k = 1; k < h.length; k++) if (h[k].top > h[k-1].top) inc = h[k].d;
    if (inc && diff(d, inc) < 10) return '';
    return `2 pain-free weeks. You can try ${r1(last.top * 1.05)}–${r1(last.top * 1.1)} kg (+5–10%).`;
  }
  const top = +String(x.reps).match(/\d+(?!.*\d)/)[0];
  if (last.sets.length < x.sets || last.sets.some(s => s.r < top)) return '';
  return `Every set reached ${top} reps. Try ${r1(last.top + P.smallestIncreaseKg)} kg, or the smallest step this machine has.`;
}

/* ---------- food ---------- */
const est = (key, base) => Object.assign({}, base, S.edits[key]);
const foods = d => S.food[d] || [];
const totals = d => foods(d).reduce((a, f) => ({kcal:a.kcal + f.kcal, p:a.p + f.p}), {kcal:0, p:0});
const isHoliday = d => P.holidays.includes(d);
const kcalTarget = () => Math.max(P.targets.minKcal, S.kcalTarget || P.targets.kcal);
const isTraining = (d, proj) => !!(S.sessions[d] || proj[d]);
function menuFor(d) {
  if (S.menu[d]) return S.menu[d];
  const proj = projection();
  if (isTraining(d, proj)) return 'A';
  let n = 0; for (let x = P.startDate; x <= d; x = add(x, 1)) if (!isTraining(x, proj)) n++;
  return n % 2 ? 'B' : 'C';
}
const wheyCount = d => { let n = 0; for (let i = 0; i < 7; i++) n += foods(add(monday(d), i)).filter(f => f.whey).length; return n; };
function logFood(name, kcal, p, extra) {
  (S.food[sel] = foods(sel)).push(Object.assign({id:Date.now() + Math.random(), name, kcal:+kcal || 0, p:+p || 0}, extra));
  save(); toast(`Added ${name}`);
}

/* ---------- weekly ---------- */
function weekAvg(mon, map) {
  const v = []; for (let i = 0; i < 7; i++) { const x = map[add(mon, i)]; if (x != null) v.push(x); }
  return v.length ? {avg:v.reduce((a, b) => a + b, 0) / v.length, n:v.length} : null;
}
function checkIn() {
  const cur = monday(today()), w = [3, 2, 1].map(k => add(cur, -7 * k));
  if (S.drained[w[1]] && S.drained[w[2]]) return 'Lifts dropping and feeling drained for 2 weeks: eat 2,300–2,500 kcal for 2–3 days and sleep 7+ hours.';
  const a = w.map(m => weekAvg(m, S.weights));
  if (a.some(x => !x)) return 'Not enough data yet. This needs weigh-ins in 3 finished weeks in a row.';
  const d = [a[0].avg - a[1].avg, a[1].avg - a[2].avg].map(v => Math.round(v * 100) / 100);
  if (d.every(v => v < 0.4)) return `Losing less than 0.4 kg a week for 2 weeks. Check portions and drinks first. Then add 2,000 steps a day or cut 150 kcal (never below ${P.targets.minKcal}).`;
  if (d.every(v => v > 1) && w[1] >= monday(add(P.startDate, 14))) return 'Losing more than 1 kg a week for 2 weeks. Add 150–200 kcal, mostly rice on training days.';
  if (d.every(v => v >= 0.5 && v <= 0.9)) return 'Losing 0.5–0.9 kg a week. Change nothing.';
  return 'Change nothing and keep watching.';
}
function streak() {
  const has = d => foods(d).length || S.day[d] && Object.values(S.day[d]).some(v => v) || S.weights[d] != null && d !== P.startDate || logged(S.sessions[d]);
  let d = today(), n = 0;
  if (!has(d)) d = add(d, -1);
  for (; d >= P.startDate; d = add(d, -1)) { if (has(d)) n++; else if (!isHoliday(d)) break; }
  return n;
}

/* ---------- UI helpers ---------- */
const btn = (act, label, arg, cls) => `<button type="button" data-act="${act}" data-arg="${esc(arg ?? '')}" class="${cls || ''}">${label}</button>`;
const card = (title, body, cls) => `<section class="card ${cls || ''}">${title ? `<h2>${title}</h2>` : ''}${body}</section>`;
const field = (label, bind, val, extra) => `<label class="field"><span>${label}</span><input id="${esc(bind)}" data-bind="${esc(bind)}" type="number" inputmode="decimal" min="0" step="any" value="${esc(val ?? '')}" ${extra || ''}></label>`;
const meter = (label, val, goal, text) => `<div class="meter"><div><span>${label}</span><b>${text}</b></div><progress max="${goal}" value="${Math.min(val, goal)}"></progress></div>`;
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 1800); }

const logMeal = (menu, i) => { const m = est(`menu:${menu}:${i}`, P.menus[menu][i]); logFood(`${m.meal}: ${m.easy || m.items}`, m.kcal, m.proteinG, {meal:m.meal, whey:/whey/i.test(m.items)}); };
const ate = (d, meal) => foods(d).some(f => f.meal === meal);
// One-tap meal checklist: tap to tick, tap again to undo.
const mealChecks = menu => P.menus[menu].map((m, i) => btn('tickMeal', `<span>${ate(sel, m.meal) ? '✓' : '○'} <b>${m.meal}</b><small>${esc(m.easy || m.items)} · ${est(`menu:${menu}:${i}`, m).proteinG} g protein</small></span>`, JSON.stringify([menu, i]), 'meal ' + (ate(sel, m.meal) ? 'primary' : ''))).join('');
const waterButtons = () => `<div class="row">${btn('water', '+ Glass', P.glassMl)}${btn('water', `+ Bottle<small> ${P.bottleMl} ml</small>`, P.bottleMl)}${btn('water', 'Undo glass', -P.glassMl)}</div>`;

function foodSummary(d) {
  const t = totals(d), T = P.targets, goal = kcalTarget();
  const kc = isHoliday(d)
    ? `<p class="note">Flexible holiday day. Calories aren't counted.</p>`
    : meter('Calories', t.kcal, goal, `${Math.round(t.kcal)} / ${goal} · ${t.kcal > goal ? Math.round(t.kcal - goal) + ' over' : Math.round(goal - t.kcal) + ' left'}`);
  return kc + meter('Protein', t.p, T.proteinMin, `${Math.round(t.p)} / ${T.proteinMin}–${T.proteinMax} g`);
}
function morningCards() {
  const t = today();
  return loggedDates().filter(d => d < t && diff(t, d) <= 3).map(d => {
    const names = Object.keys(S.sessions[d].ex).filter(n => !S.sessions[d].ex[n].morning && history(n).some(h => h.d === d));
    if (!names.length) return '';
    return card(`Morning check: ${fmt(d)}`, `<p>Compared with right after the session, is it better, the same or worse?</p>` +
      names.map(n => `<div class="ask"><span>${esc(n)}</span><span class="seg">${['better','same','worse'].map(v => btn('morning', v, JSON.stringify([d, n, v]))).join('')}</span></div>`).join('') +
      btn('morningAll', 'All the same', d, 'wide'), 'warn');
  }).join('');
}
function flagCard() {
  const names = [...new Set(Object.values(S.sessions).flatMap(s => Object.keys(s.ex || {})))].filter(flagged);
  return names.length ? card('Drop these and tell your doctor', names.map(n => `<div class="ask"><span>${esc(n)}</span>${btn('restore', 'Doctor cleared it', n, 'small')}</div>`).join('') + btn('help', 'Stop and get help', '', 'wide danger'), 'bad') : '';
}

/* ---------- screens ---------- */
const screens = {
today() {
  const s = sessionFor(sel), day = S.day[sel] || {}, T = P.targets, menu = menuFor(sel);
  let plan;
  if (s) {
    const moved = s.planned && s.planned !== sel ? `<p class="note">Moved from ${fmt(s.planned)}. If you already did it, go to that date and log it there.</p>` : '';
    plan = `<p class="big">${s.type === 'upper' ? 'Upper' : 'Lower'} body${logged(s.rec) ? ' ✓' : ''}</p>${moved}${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}${btn('view', 'Open workout', 'workout', 'primary wide')}`;
  } else plan = `<p class="big">Active rest</p><p>${esc(P.activeRest)}</p>`;
  return morningCards() + flagCard() +
    card('Session', plan) +
    card(`Menu ${menu}: tap what you ate`, mealChecks(menu) + btn('view', 'Ate something else', 'food', 'wide')) +
    card('Targets', foodSummary(sel) +
      meter('Water', (day.water || 0) / 1000, T.waterMinL, `${r1((day.water || 0) / 1000)} / ${T.waterMinL}–${T.waterMaxL} L`) +
      waterButtons() +
      meter('Steps', day.steps || 0, T.steps, `${day.steps || 0} / ${T.steps}`) +
      meter('Sleep', day.sleep || 0, T.sleepH, `${day.sleep || 0} / ${T.sleepH}+ h`) +
      `<div class="grid2">${field('Steps', 'day.steps', day.steps)}${field('Sleep (h)', 'day.sleep', day.sleep)}</div>`) +
    card('Weigh-in and waist', `<div class="grid2">${field('Weight (kg)', 'weights', S.weights[sel])}${field(`Waist (cm)${dow(sel) === 6 ? ' · today' : ''}`, 'waist', S.waist[sel])}</div>
      <p class="note">${weekAvg(monday(sel), S.weights)?.n || 0} of 3 weigh-ins this week. Waist every Sunday. Logging streak: ${streak()} days.</p>`);
},
workout() {
  const s = sessionFor(sel);
  const pick = `<div class="row">${btn('setType', 'Upper', 'upper', s?.type === 'upper' ? 'primary' : '')}${btn('setType', 'Lower', 'lower', s?.type === 'lower' ? 'primary' : '')}</div>`;
  if (!s) return card('Active rest', `<p>${esc(P.activeRest)}</p><p class="note">Trained anyway? Pick a session to log it on ${fmt(sel)}.</p>${pick}`);
  const {phase, half, list} = exercises(sel, s.type), rec = S.sessions[sel];
  let top = card(`${s.type === 'upper' ? 'Upper' : 'Lower'} · ${phase}`, (logged(rec) ? '' : pick) +
    `<p><b>Warm-up:</b> ${esc(P.warmUp)}</p>` +
    (phase === 'safe' ? '<p class="note">Stop each set with about 4 good reps left, pain-free. Breathe out on the effort.</p>' : '<p class="note">Ask your PT about pec flys, standing lateral raises, wide-grip pulldowns and overhead triceps work.</p>') +
    (half ? '<p class="note">Travel week: sets are halved.</p>' : '') +
    (s.type === 'lower' && !S.ticks.pelvisLight ? '<p class="alert">Still to confirm: does your doctor\'s OK for light training cover your pelvis? Tick it under Plan once confirmed.</p>' : '') +
    (s.type === 'upper' && !S.ticks.overhead ? '<p class="note">Shoulder presses are hidden until overhead pressing is cleared.</p>' : ''));
  return flagCard() + top + list.map(x => {
    const e = rec?.ex?.[x.name] || {sets:[]}, h = history(x.name, sel), last = h[h.length - 1], sug = suggestion(x, sel, phase), bad = flagged(x.name);
    const head = `<h2>${esc(x.name)}</h2><p>${x.sets} × ${esc(x.reps)}${x.cue ? ' · ' + esc(x.cue) : ''}</p>${x.askPT ? '<p class="note">Ask your PT about this one.</p>' : ''}`;
    if (bad && !(e.sets || []).length) return `<section class="card bad">${head}<p><b>Dropped. Tell your doctor.</b></p></section>`;
    const rows = Array.from({length:x.sets}, (_, i) => {
      const v = e.sets?.[i] || {}, prev = last?.sets[i] || last?.sets[last.sets.length - 1] || {}, k = `set|${x.name}|${i}|`;
      return `<div class="set"><span>${i + 1}</span>
        <input id="${esc(k)}w" data-bind="${esc(k)}w" type="number" inputmode="decimal" min="0" step="any" aria-label="Weight kg" placeholder="${prev.w ?? 'kg'}" value="${v.w ?? ''}">
        <input id="${esc(k)}r" data-bind="${esc(k)}r" type="number" inputmode="numeric" min="0" aria-label="Reps" placeholder="${prev.r ?? 'reps'}" value="${v.r ?? ''}">
        ${painSelect(k + 'p', v.p)}
        ${btn('setDone', '✓', JSON.stringify([x.name, i, x.restMin]), v.r != null ? 'primary' : '')}</div>`;
    }).join('');
    return `<section class="card ${bad ? 'bad' : ''}">${head}${bad ? '<p><b>Stop. Drop this exercise and tell your doctor.</b></p>' : ''}
      <p class="note">Last time: ${last ? `${fmt(last.d)} · ${last.sets.map(v => `${v.w ?? 0} kg × ${v.r}`).join(', ')}` : 'nothing yet'}</p>${sug ? `<p class="good">${sug}</p>` : ''}
      <div class="set th"><span>Set</span><span>kg</span><span>Reps</span><span>Pain</span><span></span></div>${rows}
      <div class="ask"><label>Pain after exercise ${painSelect(`pain|${x.name}`, e.pain)}</label>
      <label>Rest (min) <input id="rest|${esc(x.name)}" data-bind="rest|${esc(x.name)}" type="number" step="0.5" min="0" value="${x.restMin}"></label></div></section>`;
  }).join('');
},
food() {
  const menu = menuFor(sel), whey = wheyCount(sel);
  const num2 = (key, o) => editing ? `<span class="edit">${field('kcal', `edit|${key}|kcal`, o.kcal)}${o.proteinG != null ? field('protein g', `edit|${key}|proteinG`, o.proteinG) : ''}</span>` : '';
  const meals = P.menus[menu].map((m, i) => {
    const o = est(`menu:${menu}:${i}`, m), done = foods(sel).some(f => f.meal === m.meal), isWhey = /whey/i.test(m.items);
    return `<div class="item"><div><b>${m.meal}</b> ${esc(m.easy || m.items)}<br><small>${o.kcal} kcal · ${o.proteinG} g protein</small></div>${btn('meal', done ? '✓ Add again' : 'Log', JSON.stringify([menu, i]), done ? '' : 'primary')}</div>` +
      (isWhey ? `<div class="row">${btn('quick', 'Skip whey: 1 tuna', 'Tuna in water')}${btn('eggs', 'Skip whey: 2 eggs')}</div>` : '') + num2(`menu:${menu}:${i}`, o);
  }).join('');
  const quick = P.quickFoods.map(q => { const o = est('quick:' + q.name, q);
    return editing ? `<div><b>${esc(q.name)}</b> (${q.unit})${num2('quick:' + q.name, o)}</div>` : btn('quick', `${esc(q.name)}<small>${q.unit} · ${o.kcal} kcal · ${o.proteinG} g</small>`, q.name, 'tile'); }).join('');
  const drinks = [...P.starbucksTall].sort((a, b) => !!b.default - !!a.default).map(q => { const o = est('drink:' + q.name, q);
    return editing ? `<div><b>${esc(q.name)}</b>${num2('drink:' + q.name, o)}</div>` : btn('drink', `${esc(q.name)}<small>Tall · ${o.kcal} kcal</small>`, q.name, 'tile'); }).join('');
  const addOns = P.drinkAddOns.map(q => { const o = est('addon:' + q.name, q);
    return editing ? `<div><b>${esc(q.name)}</b>${num2('addon:' + q.name, o)}</div>` : btn('addon', `${esc(q.name)}<small>${o.kcal} kcal</small>`, q.name, 'tile'); }).join('');
  const list = foods(sel).map((f, i) => `<div class="item"><div>${esc(f.name)}<br><small>${f.kcal} kcal · ${f.p} g</small></div><label class="price">₱<input id="price|${i}" data-bind="price|${i}" type="number" inputmode="decimal" min="0" value="${f.price ?? ''}" aria-label="Price paid"></label>${btn('delFood', '✕', i)}</div>`).join('') || '<p class="note">Nothing logged.</p>';
  return card('Left for the day', foodSummary(sel)) +
    card(`Menu ${menu}`, `<div class="row">${['A','B','C'].map(m => btn('menu', 'Menu ' + m, m, m === menu ? 'primary' : '')).join('')}</div>${meals}${btn('ateAll', 'I ate all of this menu', menu, 'wide')}<p class="${whey > P.wheyPerWeek ? 'alert' : 'note'}">Whey this week: ${whey} of ${P.wheyPerWeek} max.</p>`) +
    card('Logged', list + '<p class="note">Add ₱ only for drinks or eating out. It counts against the weekly budget.</p>') +
    card('Single foods', `<div class="tiles">${quick}</div>`) +
    card('Drinks', `<div class="tiles">${drinks}</div><h3>Add-ons</h3><div class="tiles">${addOns}</div>`) +
    card('Custom entry', `<form data-form="custom"><input name="name" id="cName" placeholder="Name" required><div class="grid3"><input name="kcal" id="cKcal" type="number" inputmode="numeric" min="0" placeholder="kcal" required><input name="p" id="cP" type="number" inputmode="decimal" min="0" step="any" placeholder="protein g"><input name="price" id="cPrice" type="number" inputmode="decimal" min="0" placeholder="₱"></div><button class="primary wide">Add</button></form>`) +
    btn('editEst', editing ? 'Done editing estimates' : 'Edit calorie and protein estimates', '', 'wide');
},
progress() {
  const weeks = P.expectedWeightKg.map(w => ({mon:monday(w.weekStart), exp:w.kg}));
  const labels = weeks.map(w => fmt(w.mon, {day:'numeric', month:'short'}));
  const actual = weeks.map((w, i) => [i, weekAvg(w.mon, S.weights)?.avg]).filter(p => p[1] != null);
  const waistDates = Object.keys(S.waist).sort();
  const names = [...new Set(loggedDates().flatMap(d => Object.keys(S.sessions[d].ex)))].filter(n => history(n).length).sort();
  if (!names.includes(liftPick)) liftPick = names[0] || '';
  const lh = liftPick ? history(liftPick) : [];
  const cur = monday(today()), prevW = add(cur, -7);
  const drops = names.filter(n => { const h = history(n); const a = h[h.length - 1], b = h[h.length - 2]; return b && a.d >= prevW && a.top < b.top; });
  return card('Weekly average weight (kg)', chart([{pts:weeks.map((w, i) => [i, w.exp]), cls:'exp'}, {pts:actual, cls:'act'}], labels) +
      `<p class="legend"><span class="k act"></span>Your average <span class="k exp"></span>Expected</p>` +
      `<table><tr><th>Week of</th><th>Average</th><th>Expected</th><th>Weigh-ins</th></tr>${weeks.map(w => { const a = weekAvg(w.mon, S.weights); return a ? `<tr><td>${fmt(w.mon, {day:'numeric', month:'short'})}</td><td>${r1(a.avg)}</td><td>${w.exp}</td><td>${a.n}</td></tr>` : ''; }).join('')}</table>`) +
    card('Weekly check-in', `<p><b>${checkIn()}</b></p><p class="note">Based on finished weeks only. Your calorie target changes only if you change it under Plan.</p>` +
      [prevW, cur].filter(m => m >= monday(P.startDate)).map(m => `<label class="tick"><input type="checkbox" id="drained|${m}" data-bind="drained|${m}" ${S.drained[m] ? 'checked' : ''}> Week of ${fmt(m, {day:'numeric', month:'short'})}: lifts dropping and I feel drained</label>`).join('') +
      (drops.length ? `<p class="note">Lower than the time before: ${drops.map(esc).join(', ')}.</p>` : '')) +
    card('Waist (cm)', waistDates.length ? chart([{pts:waistDates.map((d, i) => [i, S.waist[d]]), cls:'act'}], waistDates.map(d => fmt(d, {day:'numeric', month:'short'}))) : '<p class="note">No measurements yet.</p>') +
    card('Weight lifted (top set, kg)', names.length ? `<select id="liftPick" data-bind="liftPick">${names.map(n => `<option ${n === liftPick ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` + chart([{pts:lh.map((h, i) => [i, h.top]), cls:'act'}], lh.map(h => fmt(h.d, {day:'numeric', month:'short'}))) : '<p class="note">No sets logged yet.</p>');
},
plan() {
  const proj = projection(), t = today(), end = P.trip.end;
  let cal = '', month = '';
  for (let d = monday(P.startDate); d <= end; d = add(d, 7)) {
    const days = Array.from({length:7}, (_, i) => add(d, i));
    const m = fmt(days[6], {month:'long', year:'numeric'});
    if (m !== month) { month = m; cal += `<div class="month">${m}</div>`; }
    cal += days.map(x => {
      const trip = x >= P.trip.start && x <= end, out = x < P.startDate || x > end;
      const s = S.sessions[x], p = proj[x];
      let mark = logged(s) ? '✓' + s.type[0].toUpperCase() : p ? p.type[0].toUpperCase() : '';
      if (isHoliday(x)) mark += '★';
      if (x === P.endDate) mark += '✈';
      if (trip) mark = 'AU';
      return out ? '<span></span>' : `<button type="button" data-act="day" data-arg="${x}" ${trip ? 'disabled' : ''} class="${x === t ? 'now' : ''} ${logged(s) ? 'done' : p ? 'due' : ''}">${+x.slice(8)}<small>${mark}</small></button>`;
    }).join('');
  }
  const wk = monday(sel), shop = S.shop[wk] || {}, spend = S.spend[wk] || [];
  let paid = 0, lo = 0, hi = 0;
  const items = P.shopping.map((it, i) => {
    const v = shop[it.name] || {}, o = est('shop:' + it.name, it);
    if (v.price != null) paid += v.price; else { lo += o.lo; hi += o.hi; }
    return `<div class="item"><label class="tick"><input type="checkbox" id="shop|${i}|done" data-bind="shop|${i}|done" ${v.done ? 'checked' : ''}> <span>${esc(it.name)}<br><small>${it.amount} · about ₱${o.lo}${o.hi !== o.lo ? '–' + o.hi : ''}</small></span></label><label class="price">₱<input id="shop|${i}|price" data-bind="shop|${i}|price" type="number" inputmode="decimal" min="0" value="${v.price ?? ''}" aria-label="Actual price"></label></div>` +
      (editing ? `<div class="grid2">${field('Estimate low', `edit|shop:${it.name}|lo`, o.lo)}${field('Estimate high', `edit|shop:${it.name}|hi`, o.hi)}</div>` : '');
  }).join('');
  for (let i = 0; i < 7; i++) paid += foods(add(wk, i)).reduce((a, f) => a + (f.price || 0), 0);
  paid += spend.reduce((a, s) => a + s.php, 0);
  const B = P.weeklyBudgetPhp, tick = (k, label) => `<label class="tick"><input type="checkbox" id="tick|${k}" data-bind="tick|${k}" ${S.ticks[k] ? 'checked' : ''}> ${label}${S.ticks[k] ? ` <small>(${fmt(S.ticks[k])})</small>` : ''}</label>`;
  return btn('help', 'Stop and get help', '', 'wide danger') +
    card('Calendar', `<div class="cal">${['M','T','W','T','F','S','S'].map(x => `<b>${x}</b>`).join('')}${cal}</div><p class="note">U upper · L lower · ✓ done · ★ flexible day · ✈ flight. Tap a day to view or log it.</p>`) +
    card(`Shopping: week of ${fmt(wk, {day:'numeric', month:'short'})}`, items +
      spend.map((s, i) => `<div class="item"><span>${esc(s.name)} · ₱${s.php}</span>${btn('delSpend', '✕', i)}</div>`).join('') +
      `<form data-form="spend" class="grid3"><input name="name" id="sName" placeholder="Drink / eating out"><input name="php" id="sPhp" type="number" inputmode="decimal" min="0" placeholder="₱" required><button>Add</button></form>` +
      meter('Spent this week', paid, B, `₱${Math.round(paid)} / ₱${B}${paid > B ? ` · ₱${Math.round(paid - B)} over` : ''}`) +
      (hi ? `<p class="note">Items without a price yet: about ₱${lo}–${hi}.</p>` : '') +
      btn('editEst', editing ? 'Done editing estimates' : 'Edit price estimates', '', 'wide')) +
    card('Clearance', tick('pelvisLight', 'Confirmed: the OK for light training covers my pelvis (reminder only)') +
      tick('shoulder', 'Doctor or PT cleared my shoulder for the full split') + tick('pelvis', 'Doctor or PT cleared my pelvis for the full split') +
      tick('overhead', 'Doctor or PT cleared overhead pressing') +
      `<p class="note">Current phase: <b>${phaseOn(t)}</b>. The full splits unlock only when both full-split boxes are ticked: split1 for 4 weeks, then split2. Ask your PT about pec flys, standing lateral raises, wide-grip pulldowns and overhead triceps work.</p>`) +
    card('Daily calorie target', field(`kcal (minimum ${P.targets.minKcal})`, 'kcalTarget', kcalTarget())) +
    card('Backup', `<p class="note">Your data is stored only in this browser. Back it up weekly. ${S.lastExport ? 'Last backup: ' + fmt(S.lastExport) : 'No backup yet.'}</p>
      <div class="row">${btn('export', 'Save backup file', '', 'primary')}${btn('copy', 'Copy backup')}</div>
      <label class="field"><span>Import a backup file</span><input type="file" id="importFile" accept=".json,application/json"></label>
      <textarea id="importText" rows="3" placeholder="…or paste backup text here"></textarea>${btn('importText', 'Import pasted text', '', 'wide')}`);
}
};

function painSelect(bind, val) {
  return `<select id="${esc(bind)}" data-bind="${esc(bind)}" aria-label="Pain 0 to 10"><option value="">–</option>${Array.from({length:11}, (_, i) => `<option ${val === i ? 'selected' : ''}>${i}</option>`).join('')}</select>`;
}
function chart(series, labels) {
  const ys = series.flatMap(s => s.pts.map(p => p[1]));
  if (!ys.length) return '<p class="note">No data yet.</p>';
  const W = 340, H = 170, L = 34, lo = Math.floor(Math.min(...ys) - 1), hi = Math.ceil(Math.max(...ys) + 1), n = Math.max(1, labels.length - 1);
  const x = i => L + i * (W - L - 10) / n, y = v => 10 + (hi - v) * (H - 35) / (hi - lo);
  const grid = [lo, (lo + hi) / 2, hi].map(v => `<line x1="${L}" x2="${W - 5}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v) + 4}">${r1(v)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart">${grid}${series.map(s => `<polyline class="${s.cls}" points="${s.pts.map(p => `${x(p[0])},${y(p[1])}`).join(' ')}"/>` + s.pts.map(p => `<circle class="${s.cls}" cx="${x(p[0])}" cy="${y(p[1])}" r="3"/>`).join('')).join('')}
    <text x="${L}" y="${H - 5}">${labels[0]}</text><text x="${W - 5}" y="${H - 5}" text-anchor="end">${labels.length > 1 ? labels[labels.length - 1] : ''}</text></svg>`;
}

const HELP = `<h2>Stop and get help</h2>
<h3>See a doctor promptly</h3><p>Sudden weakness, numbness, a shoulder that looks out of place, a new lump in the groin, or trouble putting weight on a leg.</p>
<h3>Go to the ER</h3><p>Groin numbness, or new trouble controlling bladder or bowels.</p>
<h3>Stop the session and get medical help</h3><p>Chest pain, or dizziness that doesn't pass.</p>`;

function render() {
  const focus = document.activeElement?.id, y = scrollY;
  $('#date').textContent = (sel === today() ? 'Today · ' : '') + fmt(sel);
  $('#main').innerHTML = (storageOk ? '' : '<p class="alert">This browser is not saving data. Copy a backup from Plan before you close it.</p>') + screens[view]();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.arg === view));
  $('#modal').hidden = !modal;
  if (modal) $('#modal').innerHTML = `<div class="sheet">${modal.html}<div class="row">${modal.ok ? btn('ok', 'Replace my data', '', 'danger') : ''}${btn('close', 'Close', '', 'primary')}</div></div>`;
  if (focus) document.getElementById(focus)?.focus({preventScroll:true});
  scrollTo(0, y);
}

/* ---------- session records ---------- */
function record(d) {
  const s = sessionFor(d);
  return S.sessions[d] || (S.sessions[d] = {type:s.type, phase:phaseOn(d), ex:{}});
}
function exRecord(name) { const r = record(sel); if (!logged(r)) r.phase = phaseOn(sel); return r.ex[name] || (r.ex[name] = {sets:[]}); }

/* ---------- rest timer ---------- */
let timerEnd = 0, timerId = 0, audio;
function startTimer(min) {
  if (!min) return;
  try { audio = audio || new AudioContext(); audio.resume(); } catch (e) {}
  timerEnd = Date.now() + min * 6e4; clearInterval(timerId); timerId = setInterval(tickTimer, 250); tickTimer();
}
function tickTimer() {
  const left = Math.ceil((timerEnd - Date.now()) / 1000), box = $('#timer');
  box.hidden = false;
  if (left > 0) { $('#time').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; return; }
  $('#time').textContent = 'Go'; clearInterval(timerId); navigator.vibrate?.([300, 100, 300]);
  try { const o = audio.createOscillator(); o.connect(audio.destination); o.frequency.value = 880; o.start(); o.stop(audio.currentTime + 0.4); } catch (e) {}
}

/* ---------- backup ---------- */
const backup = () => JSON.stringify({app:KEY, exportedAt:new Date().toISOString(), data:S}, null, 1);
let downloads = null;
window.claude?.use?.('downloads').then(x => downloads = x).catch(() => {});
function askImport(text) {
  try {
    const o = JSON.parse(text);
    const obj = v => v && typeof v === 'object' && !Array.isArray(v);
    if (o.app !== KEY || !['sessions','food','weights'].every(k => obj(o.data?.[k]))) throw 0;
    modal = {html:'<h2>Import backup?</h2><p>This replaces everything in the app on this device.</p>', ok:() => { S = Object.assign(blank(), o.data); save(); toast('Backup imported'); }};
  } catch (e) { modal = {html:'<p>That is not a backup from this app. Nothing changed.</p>'}; }
  render();
}

/* ---------- events ---------- */
const actions = {
  view: a => { view = a; scrollTo(0, 0); },
  prev: () => sel = clamp(add(sel, -1)),
  next: () => sel = clamp(add(sel, 1)),
  now: () => sel = clamp(today()),
  day: a => { sel = a > P.endDate ? P.endDate : a; view = 'today'; scrollTo(0, 0); },
  help: () => modal = {html:HELP},
  close: () => modal = null,
  ok: () => { modal.ok(); modal = null; },
  setType: a => { const r = S.sessions[sel]; if (!logged(r)) S.sessions[sel] = {type:a, phase:phaseOn(sel), ex:r?.ex || {}}; save(); },
  water: a => { const d = S.day[sel] || (S.day[sel] = {}); d.water = Math.max(0, (d.water || 0) + +a); save(); },
  morning: a => { const [d, n, v] = JSON.parse(a); Object.assign(S.sessions[d].ex[n], {morning:v}, v === 'worse' && {cleared:false}); save(); },
  morningAll: d => { Object.values(S.sessions[d].ex).forEach(e => e.morning = e.morning || 'same'); save(); },
  restore: n => { Object.values(S.sessions).forEach(s => { if (s.ex?.[n]) s.ex[n].cleared = true; }); save(); },
  setDone: a => {
    const [name, i, rest] = JSON.parse(a), h = history(name, sel), last = h[h.length - 1], prev = last?.sets[i] || last?.sets[last.sets.length - 1];
    const cur = S.sessions[sel]?.ex?.[name]?.sets?.[i] || {};
    const w = cur.w ?? prev?.w ?? null, r = cur.r ?? prev?.r ?? null;
    if (r == null) return toast('Enter the reps first');
    Object.assign(exRecord(name).sets[i] || (exRecord(name).sets[i] = {}), {w, r});
    save(); if (sel === today()) startTimer(rest);
  },
  stopTimer: () => { clearInterval(timerId); $('#timer').hidden = true; },
  moreTimer: () => { timerEnd = Math.max(timerEnd, Date.now()) + 30000; clearInterval(timerId); timerId = setInterval(tickTimer, 250); tickTimer(); },
  menu: a => { S.menu[sel] = a; save(); },
  meal: a => logMeal(...JSON.parse(a)),
  tickMeal: a => { const [menu, i] = JSON.parse(a), meal = P.menus[menu][i].meal; if (ate(sel, meal)) { S.food[sel] = foods(sel).filter(f => f.meal !== meal); save(); } else logMeal(menu, i); },
  ateAll: menu => P.menus[menu].forEach((m, i) => { if (!ate(sel, m.meal)) logMeal(menu, i); }),
  quick: a => { const q = est('quick:' + a, P.quickFoods.find(x => x.name === a)); logFood(a, q.kcal, q.proteinG, {whey:/whey/i.test(a)}); },
  eggs: () => { const q = est('quick:Egg', P.quickFoods.find(x => x.name === 'Egg')); logFood('2 boiled eggs', q.kcal * 2, q.proteinG * 2); },
  drink: a => logFood(a, est('drink:' + a, P.starbucksTall.find(x => x.name === a)).kcal, 0),
  addon: a => logFood(a, est('addon:' + a, P.drinkAddOns.find(x => x.name === a)).kcal, 0),
  delFood: i => { S.food[sel].splice(+i, 1); save(); },
  delSpend: i => { S.spend[monday(sel)].splice(+i, 1); save(); },
  editEst: () => editing = !editing,
  export: async () => {
    const data = backup(), filename = `fitness-backup-${today()}.json`;
    try {
      if (downloads) await downloads.save({filename, data});
      else if (window.claude) return toast('File save is unavailable here. Use Copy backup.');
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type:'application/json'})); a.download = filename; a.click(); }
      S.lastExport = today(); save(); render();
    } catch (e) { toast('Not saved. Try Copy backup.'); }
  },
  copy: async () => {
    try { await navigator.clipboard.writeText(backup()); S.lastExport = today(); save(); toast('Backup copied. Paste it into a note.'); render(); }
    catch (e) { $('#importText').value = backup(); $('#importText').select(); toast('Select all and copy the text below'); }
  },
  importText: () => askImport($('#importText').value)
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  actions[act](b.dataset.arg);
  if (!['export','copy','importText','stopTimer','moreTimer'].includes(act)) render();
});
// Typed values save on every keystroke; the screen redraws only for choices, so taps aren't lost.
function bind(el) {
  const key = el.dataset.bind, [a, b, c, d] = key.split('|'), v = num(el.value);
  if (key === 'liftPick') liftPick = el.value;
  else if (key === 'weights' || key === 'waist') { if (v) S[key][sel] = v; else delete S[key][sel]; }
  else if (a.startsWith('day.')) (S.day[sel] || (S.day[sel] = {}))[a.slice(4)] = v;
  else if (a === 'kcalTarget') S.kcalTarget = v && Math.max(P.targets.minKcal, v);
  else if (a === 'set') { const x = exRecord(b); (x.sets[+c] || (x.sets[+c] = {}))[d] = v; if (d === 'p') x.cleared = false; }
  else if (a === 'pain') Object.assign(exRecord(b), {pain:v, cleared:false});
  else if (a === 'rest') { if (v != null) S.rest[b] = v; else delete S.rest[b]; }
  else if (a === 'price') S.food[sel][+b].price = v;
  else if (a === 'edit') { if (v != null) (S.edits[b] || (S.edits[b] = {}))[c] = v; }
  else if (a === 'drained') S.drained[b] = el.checked;
  else if (a === 'tick') { if (el.checked) S.ticks[b] = today(); else delete S.ticks[b]; }
  else if (a === 'shop') { const wk = S.shop[monday(sel)] || (S.shop[monday(sel)] = {}), n = P.shopping[+b].name; (wk[n] || (wk[n] = {}))[c] = c === 'done' ? el.checked : v; }
  save();
}
document.addEventListener('input', e => { if (e.target.dataset.bind) bind(e.target); });
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'importFile' && el.files[0]) return el.files[0].text().then(askImport);
  if (!el.dataset.bind) return;
  bind(el);
  if (el.tagName === 'SELECT' || el.type === 'checkbox') {
    if (el.tagName === 'SELECT' && el.value !== '' && +el.value >= 3 && /^(pain|set)\|/.test(el.dataset.bind)) modal = {html:'<h2>Pain 3 or more</h2><p><b>Stop this exercise, drop it and tell your doctor.</b></p>' + HELP};
    render();
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  if (e.target.dataset.form === 'custom') logFood(f.name, f.kcal, f.p, {price:num(f.price)});
  else { (S.spend[monday(sel)] || (S.spend[monday(sel)] = [])).push({name:f.name || 'Drink / eating out', php:+f.php}); save(); }
  e.target.reset(); document.activeElement.blur(); render();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
render();
navigator.storage?.persist?.().catch?.(() => {});
if (!window.claude && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
