'use strict';
/* Appli Forme : suivi simple des repas, de la muscu et des courses. Tout reste sur le téléphone (localStorage + IndexedDB). */

const KEY = 'af_v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => dkey(new Date());
const num = (x, dec = 1) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: dec });
const euro = x => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const DAYS_SHORT = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const longDate = d => DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Icônes ---------- */
const I = {
  today: '<path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/><circle cx="12" cy="12" r="4"/>',
  gym: '<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
  food: '<path d="M4 11h16a8 8 0 0 1-16 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  flame: '<path d="M12 21c4 0 7-2.7 7-6.6 0-3.4-2.3-5.6-4-7.4-.3 2-1.3 3.2-2.5 3.6C12.8 7.6 11.7 5 9.5 3c.2 3-1.6 5-3 6.8C5.4 11.2 5 12.6 5 14.4 5 18.3 8 21 12 21z"/>',
  play: '<path d="M7 5v14l12-7z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- Données ---------- */
const DEFAULT = () => ({
  v: 1, created: today(), days: {}, logs: [], next: 'A', active: null,
  plan: { days: [1, 4], time: '18:00', dur: 75, place: 'Salle de sport' },
  week: {}, snacks: [0, 1], checked: {}, badges: {}
});
let S;
try { S = Object.assign(DEFAULT(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEFAULT(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Mémoire pleine, fais une sauvegarde.'); } };
const day = k => (S.days[k] ||= { m: {}, en: 0, fo: 0 });

const MEALS = [['pdj', 'Petit-déj'], ['dej', 'Déjeuner'], ['din', 'Dîner']];
const MEAL_STATES = [[1, 'Équilibré'], [2, 'Moyen'], [3, 'Sauté']];

function dayDone(k) {
  const d = S.days[k]; if (!d) return false;
  const good = MEALS.filter(([m]) => d.m[m] === 1).length;
  return good >= 2 || !!d.s;
}
function streak() {
  let d = new Date();
  if (!dayDone(dkey(d))) d = addDays(d, -1);
  let n = 0;
  while (dayDone(dkey(d))) { n++; d = addDays(d, -1); }
  return n;
}
function bestStreak() {
  const keys = Object.keys(S.days).filter(dayDone).sort();
  let best = 0, cur = 0, prev = null;
  keys.forEach(k => { cur = prev && dkey(addDays(parseKey(prev), 1)) === k ? cur + 1 : 1; best = Math.max(best, cur); prev = k; });
  return best;
}

/* ---------- Muscu ---------- */
function lastLog(exId) {
  for (let i = S.logs.length - 1; i >= 0; i--) { const e = S.logs[i].ex[exId]; if (e && e.w !== '' && e.w != null) return e; }
  return null;
}
function suggestion(exId) {
  const ex = EXERCISES[exId], l = lastLog(exId);
  if (!l) return { w: '', why: ex.start };
  if (l.ok && ex.step) return { w: +l.w + ex.step, why: `Tu as tout réussi la dernière fois (${num(l.w)} ${ex.timeBased ? 's' : 'kg'}), on monte de ${num(ex.step)} kg.` };
  if (l.ok && ex.timeBased) return { w: +l.w + 5, why: `Tenu ${num(l.w)} s la dernière fois, vise 5 secondes de plus.` };
  return { w: +l.w, why: `Même charge que la dernière fois (${num(l.w)} ${ex.timeBased ? 's' : 'kg'}) jusqu'à réussir toutes les répétitions.` };
}
function nextPlannedDate(from = new Date()) {
  if (!S.plan.days.length) return null;
  for (let i = 0; i < 8; i++) { const d = addDays(from, i); if (S.plan.days.includes(d.getDay())) return d; }
  return null;
}
function weekStart(d) { const x = new Date(d); const w = (x.getDay() + 6) % 7; x.setDate(x.getDate() - w); x.setHours(0, 0, 0, 0); return x; }

/* ---------- Courses ---------- */
const recipe = id => RECIPES.find(r => r.id === id);
const costOf = ing => ing.reduce((s, [it, q]) => s + q / ITEMS[it].pack * ITEMS[it].p, 0);
function shoppingList() {
  const need = {};
  Object.entries(S.week).forEach(([id, n]) => { const r = recipe(id); if (r && n > 0) r.ing.forEach(([it, q]) => need[it] = (need[it] || 0) + q * n); });
  S.snacks.forEach(i => SNACKS[i] && SNACKS[i].ing.forEach(([it, q]) => need[it] = (need[it] || 0) + q));
  const rows = Object.entries(need).map(([it, q]) => {
    const x = ITEMS[it], packs = Math.max(1, Math.ceil(q / x.pack - 1e-9));
    return { it, n: x.n, r: x.r, q, packs, cost: packs * x.p, unit: x.u };
  });
  rows.sort((a, b) => a.r.localeCompare(b.r) || a.n.localeCompare(b.n));
  return rows;
}
function autoWeek() {
  // Peu de recettes différentes = moins de paquets entamés = courses moins chères.
  const pdj = RECIPES.filter(r => r.t === 'pdj'), rep = RECIPES.filter(r => r.t === 'repas');
  const pick = (arr, k, n) => { const s = [...arr].sort(() => Math.random() - .5).slice(0, k), out = {}; for (let i = 0; i < n; i++) out[s[i % k].id] = (out[s[i % k].id] || 0) + 1; return out; };
  const old = S.week, target = BUDGET_MONTH / 4.33; let best = null;
  for (let t = 0; t < 400; t++) {
    S.week = Object.assign(pick(pdj, 2, 7), pick(rep, 4, 12));
    const c = shoppingList().reduce((s, r) => s + r.cost, 0);
    if (c <= target && Math.random() < .5) { best = { w: S.week, c }; break; }
    if (!best || c < best.c) best = { w: S.week, c };
  }
  S.week = best ? best.w : old; S.checked = {};
}

/* ---------- Badges ---------- */
const BADGES = [
  ['s1', 'Première séance', 'Ta toute première séance de muscu'],
  ['s5', '5 séances', 'Cinq séances au compteur'],
  ['s10', '10 séances', 'Ça devient une habitude'],
  ['s25', '25 séances', 'Un vrai rythme'],
  ['s50', '50 séances', 'Respect'],
  ['st3', '3 jours d\'affilée', 'Trois journées réussies de suite'],
  ['st7', 'Une semaine', 'Sept journées réussies de suite'],
  ['st14', 'Deux semaines', 'Quatorze journées de suite'],
  ['st30', 'Un mois', 'Trente journées de suite'],
  ['wk', 'Semaine complète', 'Toutes les séances prévues d\'une semaine'],
  ['up', 'Plus fort', 'Première augmentation de charge'],
  ['ml', 'Bien noté', '7 jours avec les 3 repas notés'],
  ['sh', 'Courses prêtes', 'Première liste de courses terminée'],
  ['ph', 'Point de départ', 'Première photo de progression']
];
function checkBadges(photoCount = null) {
  const n = S.logs.length, st = bestStreak();
  const has = {
    s1: n >= 1, s5: n >= 5, s10: n >= 10, s25: n >= 25, s50: n >= 50,
    st3: st >= 3, st7: st >= 7, st14: st >= 14, st30: st >= 30,
    up: S.logs.some((l, i) => Object.entries(l.ex).some(([id, e]) => { for (let j = i - 1; j >= 0; j--) { const p = S.logs[j].ex[id]; if (p && p.w !== '') return +e.w > +p.w; } return false; })),
    ml: Object.values(S.days).filter(d => MEALS.every(([m]) => d.m[m])).length >= 7,
    wk: (() => { const per = {}; S.logs.forEach(l => { const k = dkey(weekStart(parseKey(l.d))); per[k] = (per[k] || 0) + 1; }); return S.plan.days.length > 0 && Object.values(per).some(c => c >= S.plan.days.length); })(),
    sh: !!S.shopDone, ph: photoCount != null ? photoCount > 0 : !!S.badges.ph
  };
  const fresh = [];
  BADGES.forEach(([id, name]) => { if (has[id] && !S.badges[id]) { S.badges[id] = today(); fresh.push(name); } });
  if (fresh.length) { save(); toast('Nouveau badge : ' + fresh.join(', ')); }
}

/* ---------- Interface générale ---------- */
let view = 'today';
const TABS = [['today', 'Aujourd\'hui', 'today'], ['muscu', 'Muscu', 'gym'], ['recettes', 'Recettes', 'food'], ['courses', 'Courses', 'cart'], ['progres', 'Progrès', 'chart']];
function nav() {
  $('#tabs').innerHTML = TABS.map(([v, l, i]) => `<button class="tab ${view === v ? 'on' : ''}" data-v="${v}" style="--tc:var(--c-${v})">${ic(i)}<span>${l}</span></button>`).join('');
}
function go(v) { view = v; document.body.dataset.view = v; render(); window.scrollTo(0, 0); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-v]'); if (t && t.classList.contains('tab')) go(t.dataset.v);
});

let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

function sheet(html, onReady) {
  const s = $('#sheet'); s.innerHTML = `<div class="sheet-card"><button class="x" data-close>${ic('close')}</button>${html}</div>`; s.classList.add('on');
  s.onclick = e => { if (e.target === s || e.target.closest('[data-close]')) closeSheet(); };
  onReady && onReady(s);
}
function closeSheet() { $('#sheet').classList.remove('on'); }

function render() {
  nav();
  const m = $('#main');
  checkBadges();
  m.innerHTML = ({ today: vToday, muscu: vMuscu, recettes: vRecettes, courses: vCourses, progres: vProgres, reglages: vReglages })[view]();
  ({ today: bToday, muscu: bMuscu, recettes: bRecettes, courses: bCourses, progres: bProgres, reglages: bReglages })[view](m);
  if (S.active) renderSession();
}

/* ---------- Aujourd'hui ---------- */
function vToday() {
  const k = today(), d = day(k), st = streak(), now = new Date();
  const planned = S.plan.days.includes(now.getDay());
  const nxt = nextPlannedDate(addDays(now, 1));
  let sess;
  if (d.s) sess = `<div class="row ok">${ic('check')}<div><b>Séance ${d.s} faite</b><small>Bien joué, récupère bien.</small></div></div>`;
  else if (planned) sess = `<div class="row"><div><b>${SESSIONS[S.next].name} prévue à ${S.plan.time}</b><small>${SESSIONS[S.next].focus} · environ ${S.plan.dur} min</small></div></div><button class="btn big" data-start>${ic('play')}Commencer</button>`;
  else sess = `<div class="row"><div><b>Jour de repos</b><small>${nxt ? 'Prochaine séance ' + DAYS[nxt.getDay()] + ' à ' + S.plan.time : 'Choisis tes jours de séance dans les réglages'}</small></div></div><button class="btn ghost" data-start>Faire une séance quand même</button>`;
  const ok = dayDone(k);
  return `
  <header class="top"><div><small>${cap(longDate(now))}</small><h1>Aujourd'hui</h1></div>
    <div class="pill ${st ? 'hot' : ''}">${ic('flame')}${st} j</div></header>
  <section class="card">
    <h2>Mes repas</h2>
    ${MEALS.map(([m, l]) => `<div class="meal"><span>${l}</span><div class="seg">${MEAL_STATES.map(([v, t]) => `<button data-meal="${m}" data-val="${v}" class="${d.m[m] === v ? 'on s' + v : ''}">${t}</button>`).join('')}</div></div>`).join('')}
    <p class="hint">Envie de grignoter ? Un fruit, un yaourt nature ou un œuf dur.</p>
  </section>
  <section class="card acc-gym"><h2>Sport</h2>${sess}</section>
  <section class="card">
    <h2>Comment je me sens</h2>
    ${[['en', 'Énergie'], ['fo', 'Forme']].map(([f, l]) => `<div class="meal"><span>${l}</span><div class="dots">${[1, 2, 3, 4, 5].map(v => `<button data-feel="${f}" data-val="${v}" class="${d[f] >= v ? 'on' : ''}" aria-label="${l} ${v}">${v}</button>`).join('')}</div></div>`).join('')}
  </section>
  <div class="status ${ok ? 'ok' : ''}">${ok ? ic('check') + 'Journée réussie' : 'Journée réussie avec 2 repas équilibrés ou une séance'}</div>`;
}
function bToday(m) {
  m.querySelectorAll('[data-meal]').forEach(b => b.onclick = () => {
    const d = day(today()), v = +b.dataset.val; d.m[b.dataset.meal] = d.m[b.dataset.meal] === v ? 0 : v; save(); render();
  });
  m.querySelectorAll('[data-feel]').forEach(b => b.onclick = () => {
    const d = day(today()), v = +b.dataset.val; d[b.dataset.feel] = d[b.dataset.feel] === v ? 0 : v; save(); render();
  });
  m.querySelectorAll('[data-start]').forEach(b => b.onclick = () => startSession(S.next));
}

/* ---------- Muscu ---------- */
function vMuscu() {
  const nxt = nextPlannedDate();
  const hist = S.logs.slice(-6).reverse();
  return `
  <header class="top"><div><small>${S.plan.days.length} séances par semaine</small><h1>Muscu</h1></div></header>
  <section class="card hero">
    <small>Prochaine séance</small>
    <h2>${SESSIONS[S.next].name} · ${SESSIONS[S.next].focus}</h2>
    <p>${nxt ? cap(dkey(nxt) === today() ? 'aujourd\'hui' : DAYS[nxt.getDay()]) + ' à ' + S.plan.time : 'Pas de jour choisi'} · environ ${S.plan.dur} min</p>
    <button class="btn big light" data-start="${S.next}">${ic('play')}Commencer la séance</button>
  </section>
  ${Object.entries(SESSIONS).map(([k, s]) => `
  <section class="card">
    <div class="h2row"><h2>${s.name}</h2><button class="link" data-start="${k}">Lancer</button></div>
    <p class="muted">${s.focus}</p>
    ${s.list.map(id => { const e = EXERCISES[id], l = lastLog(id); return `<button class="item" data-ex="${id}"><div><b>${e.name}</b><small>${e.sets} × ${e.reps}${l ? ' · dernière fois ' + num(l.w) + (e.timeBased ? ' s' : ' kg') : ''}</small></div>${ic('chev')}</button>`; }).join('')}
  </section>`).join('')}
  <section class="card"><h2>Comment ça progresse</h2>
    <p class="muted">Chaque exercice a une fourchette de répétitions (par exemple 10 à 12). Quand tu arrives à faire toutes les séries au maximum de la fourchette, coche la case : la prochaine fois, l'appli te propose une charge un peu plus lourde. Sinon, tu gardes la même charge.</p>
    <p class="muted">Commence toujours léger : tu dois finir chaque série en ayant l'impression de pouvoir en faire encore 2.</p>
  </section>
  ${hist.length ? `<section class="card"><h2>Historique</h2>${hist.map(l => `<div class="item static"><div><b>${SESSIONS[l.s].name}</b><small>${cap(longDate(parseKey(l.d)))}${l.min ? ' · ' + l.min + ' min' : ''}</small></div></div>`).join('')}</section>` : ''}`;
}
function exDetail(id) {
  const e = EXERCISES[id], sg = suggestion(id);
  return `<h2>${e.name}</h2><p class="muted">${e.muscles} · ${e.sets} séries de ${e.reps} · repos ${fmtRest(e.rest)}</p>
  <h3>Réglage</h3><p>${e.setup}</p>
  <h3>Mouvement</h3><ol>${e.how.map(h => `<li>${h}</li>`).join('')}</ol>
  <h3>À éviter</h3><p>${e.avoid}</p>
  <h3>Charge</h3><p>${sg.why}</p>`;
}
const fmtRest = s => s >= 60 ? (Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + s % 60 : '')) : s + ' s';
function bMuscu(m) {
  m.querySelectorAll('[data-start]').forEach(b => b.onclick = () => startSession(b.dataset.start));
  m.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => sheet(exDetail(b.dataset.ex)));
}

/* ---------- Séance en cours ---------- */
function startSession(k) {
  if (!S.active) {
    const ex = {};
    SESSIONS[k].list.forEach(id => { ex[id] = { w: suggestion(id).w, ok: false, done: 0 }; });
    S.active = { s: k, t0: Date.now(), ex, open: null };
    save();
  }
  renderSession();
}
let restEnd = 0, restTimer = null, clockTimer = null;
function renderSession() {
  const A = S.active, s = SESSIONS[A.s], el = $('#session');
  el.classList.add('on'); document.body.classList.add('noscroll');
  el.innerHTML = `
  <header class="stop"><button class="x" data-quit>${ic('close')}</button><div><small>${s.focus}</small><h1>${s.name}</h1></div><div class="pill" id="elapsed">0 min</div></header>
  <div class="sbody">
    ${block(WARMUP)}
    ${s.list.map((id, i) => { const e = EXERCISES[id], a = A.ex[id], sg = suggestion(id), open = A.open === id; return `
    <section class="card ex ${a.done >= e.sets ? 'done' : ''}">
      <button class="exhead" data-open="${id}"><span class="n">${i + 1}</span><div><b>${e.name}</b><small>${e.sets} × ${e.reps} · repos ${fmtRest(e.rest)}</small></div>${ic('chev', open ? 'rot' : '')}</button>
      ${open ? `<div class="how"><p><b>Réglage.</b> ${e.setup}</p><ol>${e.how.map(h => `<li>${h}</li>`).join('')}</ol><p class="warn">${e.avoid}</p></div>` : ''}
      <p class="sug">${sg.why}</p>
      <div class="exrow">
        <label class="wbox"><input type="number" inputmode="decimal" step="0.5" min="0" value="${a.w}" data-w="${id}"><span>${e.timeBased ? 's' : 'kg'}</span></label>
        <div class="sets">${Array.from({ length: e.sets }, (_, j) => `<button data-set="${id}" data-j="${j}" class="${a.done > j ? 'on' : ''}">${j + 1}</button>`).join('')}</div>
      </div>
      <label class="okbox"><input type="checkbox" data-ok="${id}" ${a.ok ? 'checked' : ''}><span>Toutes les séries au maximum (${e.reps})</span></label>
    </section>`; }).join('')}
    ${block(COOLDOWN)}
    <button class="btn big" data-finish>${ic('check')}Terminer la séance</button>
    <p class="hint center">Touche un numéro de série quand tu la finis : le minuteur de repos se lance tout seul.</p>
  </div>
  <div id="rest" class="rest"></div>`;
  el.querySelector('[data-quit]').onclick = () => { if (confirm('Abandonner cette séance ? Elle ne sera pas enregistrée.')) { S.active = null; save(); closeSession(); } };
  el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { A.open = A.open === b.dataset.open ? null : b.dataset.open; save(); renderSession(); });
  el.querySelectorAll('[data-w]').forEach(i => i.oninput = () => { A.ex[i.dataset.w].w = i.value === '' ? '' : +i.value; save(); });
  el.querySelectorAll('[data-ok]').forEach(i => i.onchange = () => { A.ex[i.dataset.ok].ok = i.checked; save(); });
  el.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
    const id = b.dataset.set, j = +b.dataset.j, a = A.ex[id];
    a.done = a.done > j ? j : j + 1; save(); renderSession();
    if (a.done === j + 1) startRest(EXERCISES[id].rest);
  });
  el.querySelector('[data-finish]').onclick = finishSession;
  const tick = () => { const e = $('#elapsed'); if (e && S.active) e.textContent = Math.floor((Date.now() - S.active.t0) / 60000) + ' min'; };
  tick(); clearInterval(clockTimer); clockTimer = setInterval(tick, 15000);
  drawRest();
}
function block(b) { return `<section class="card soft"><h2>${b.title} · ${b.min} min</h2><ol>${b.steps.map(s => `<li>${s}</li>`).join('')}</ol></section>`; }
function closeSession() { $('#session').classList.remove('on'); document.body.classList.remove('noscroll'); clearInterval(clockTimer); stopRest(); render(); }
function finishSession() {
  const A = S.active, k = today();
  const ex = {}; Object.entries(A.ex).forEach(([id, a]) => { ex[id] = { w: a.w, ok: a.ok && a.w !== '' }; });
  S.logs.push({ d: k, s: A.s, ex, min: Math.max(1, Math.round((Date.now() - A.t0) / 60000)) });
  day(k).s = A.s; S.next = A.s === 'A' ? 'B' : 'A'; S.active = null; save();
  closeSession(); toast('Séance enregistrée, bravo.');
}
function startRest(sec) { restEnd = Date.now() + sec * 1000; clearInterval(restTimer); restTimer = setInterval(drawRest, 250); drawRest(); unlockAudio(); }
function stopRest() { restEnd = 0; clearInterval(restTimer); const r = $('#rest'); if (r) r.classList.remove('on'); }
function drawRest() {
  const r = $('#rest'); if (!r) return;
  if (!restEnd) { r.classList.remove('on'); return; }
  const left = Math.ceil((restEnd - Date.now()) / 1000);
  if (left <= 0) { beep(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); stopRest(); toast('Repos terminé, série suivante.'); return; }
  r.classList.add('on');
  r.innerHTML = `${ic('clock')}<b>${Math.floor(left / 60)}:${pad(left % 60)}</b><button data-r="30">+30 s</button><button data-r="0">Passer</button>`;
  r.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { if (b.dataset.r === '0') stopRest(); else { restEnd += 30000; drawRest(); } });
}
let actx;
function unlockAudio() { try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { } }
function beep() {
  try { unlockAudio(); [0, .25, .5].forEach(t => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.2, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + t + .18); o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + .2); }); } catch (e) { }
}

/* ---------- Recettes ---------- */
let rFilter = 'all';
function vRecettes() {
  const list = RECIPES.filter(r => rFilter === 'all' || r.t === rFilter);
  return `
  <header class="top"><div><small>Zéro compétence, 15 min max</small><h1>Recettes</h1></div></header>
  <div class="chips">${[['all', 'Toutes'], ['pdj', 'Petit-déj'], ['repas', 'Repas']].map(([k, l]) => `<button data-f="${k}" class="${rFilter === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div class="grid">${list.map(r => `<button class="rcard" data-r="${r.id}"><b>${r.n}</b><small>${r.min} min · ${euro(costOf(r.ing))} la portion</small>${S.week[r.id] ? `<span class="badge">${S.week[r.id]} cette semaine</span>` : ''}</button>`).join('')}</div>
  <section class="card"><h2>Matériel</h2><p class="muted">Une casserole, une poêle, un micro-ondes. Sel, poivre et un filet d'huile pour la cuisson, c'est tout.</p></section>`;
}
function recipeSheet(id) {
  const r = recipe(id), n = S.week[id] || 0;
  sheet(`<h2>${r.n}</h2><p class="muted">${r.min} min · ${euro(costOf(r.ing))} la portion · 1 personne</p>
  <h3>Ingrédients</h3><ul>${r.ing.map(([it, q]) => `<li>${fmtQty(it, q)} ${ITEMS[it].n.replace(/ \(.*\)/, '').toLowerCase()}</li>`).join('')}</ul>
  <h3>Étapes</h3><ol>${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>
  <div class="stepper"><span>Cette semaine</span><button data-d="-1">${ic('minus')}</button><b>${n}</b><button data-d="1">${ic('plus')}</button></div>`, s => {
    s.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { S.week[id] = Math.max(0, (S.week[id] || 0) + +b.dataset.d); if (!S.week[id]) delete S.week[id]; save(); recipeSheet(id); render(); });
  });
}
function fmtQty(it, q) {
  const u = ITEMS[it].u;
  if (u === 'g' || u === 'ml') return num(q, 0) + ' ' + u;
  if (q < 1) return q === 0.5 ? '½' : q === 0.3 ? 'un peu de' : num(q);
  return num(q);
}
function bRecettes(m) {
  m.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { rFilter = b.dataset.f; render(); });
  m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => recipeSheet(b.dataset.r));
}

/* ---------- Courses ---------- */
function vCourses() {
  const rows = shoppingList(), total = rows.reduce((s, r) => s + r.cost, 0), wb = BUDGET_MONTH / 4.33;
  const chosen = Object.entries(S.week).filter(([, n]) => n > 0);
  const meals = chosen.reduce((s, [, n]) => s + n, 0);
  let lastR = '';
  return `
  <header class="top"><div><small>Budget ${BUDGET_MONTH} € par mois</small><h1>Courses</h1></div></header>
  <section class="card">
    <div class="h2row"><h2>Ma semaine</h2><span class="muted">${meals} repas</span></div>
    ${chosen.length ? chosen.map(([id, n]) => `<div class="item static"><div><b>${recipe(id).n}</b></div><div class="mini"><button data-wk="${id}" data-d="-1">${ic('minus')}</button><b>${n}</b><button data-wk="${id}" data-d="1">${ic('plus')}</button></div></div>`).join('') : '<p class="muted">Choisis des recettes dans l\'onglet Recettes, ou laisse l\'appli te proposer une semaine.</p>'}
    <div class="btns"><button class="btn" data-auto>Proposer une semaine</button>${chosen.length ? '<button class="btn ghost" data-clear>Vider</button>' : ''}</div>
  </section>
  <section class="card">
    <h2>En-cas de la semaine</h2>
    ${SNACKS.map((s, i) => `<label class="okbox"><input type="checkbox" data-snack="${i}" ${S.snacks.includes(i) ? 'checked' : ''}><span>${s.n}</span></label>`).join('')}
  </section>
  <section class="card">
    <div class="h2row"><h2>Budget estimé</h2><b class="${total > wb ? 'over' : ''}">${euro(total)}</b></div>
    <div class="bar"><i style="width:${Math.min(100, total / wb * 100)}%" class="${total > wb ? 'over' : ''}"></i></div>
    <p class="muted">Objectif environ ${euro(wb)} par semaine. Prix moyens de supermarché discount, à titre indicatif. Certains paquets durent plus d'une semaine.</p>
  </section>
  ${rows.length ? `<section class="card list">
    <div class="h2row"><h2>Liste</h2><span class="muted">${rows.filter(r => S.checked[r.it]).length}/${rows.length}</span></div>
    ${rows.map(r => { const h = r.r !== lastR ? `<h3>${r.r}</h3>` : ''; lastR = r.r; return h + `<label class="shop ${S.checked[r.it] ? 'got' : ''}"><input type="checkbox" data-chk="${r.it}" ${S.checked[r.it] ? 'checked' : ''}><span><b>${r.n}</b><small>${r.packs > 1 ? r.packs + ' × ' : ''}${ITEMS[r.it].u === 'pièce' && ITEMS[r.it].pack === 1 ? '' : ''}${r.unit === 'g' || r.unit === 'ml' ? 'il te faut ' + num(r.q, 0) + ' ' + r.unit : r.packs === 1 && ITEMS[r.it].pack === 1 ? '' : 'il te faut ' + num(Math.ceil(r.q)) + ' ' + r.unit + (Math.ceil(r.q) > 1 && !r.unit.endsWith('s') ? 's' : '')}</small></span><em>${euro(r.cost)}</em></label>`; }).join('')}
  </section>` : ''}`;
}
function bCourses(m) {
  m.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { const id = b.dataset.wk; S.week[id] = Math.max(0, (S.week[id] || 0) + +b.dataset.d); if (!S.week[id]) delete S.week[id]; save(); render(); });
  const a = m.querySelector('[data-auto]'); if (a) a.onclick = () => { autoWeek(); save(); render(); toast('Semaine proposée, ajuste si besoin.'); };
  const c = m.querySelector('[data-clear]'); if (c) c.onclick = () => { S.week = {}; S.checked = {}; save(); render(); };
  m.querySelectorAll('[data-snack]').forEach(i => i.onchange = () => { const n = +i.dataset.snack; S.snacks = i.checked ? [...new Set([...S.snacks, n])] : S.snacks.filter(x => x !== n); save(); render(); });
  m.querySelectorAll('[data-chk]').forEach(i => i.onchange = () => {
    S.checked[i.dataset.chk] = i.checked; if (!i.checked) delete S.checked[i.dataset.chk];
    const rows = shoppingList(); if (rows.length && rows.every(r => S.checked[r.it])) S.shopDone = true;
    save(); render();
  });
}

/* ---------- Progrès ---------- */
function vProgres() {
  const st = streak(), best = bestStreak(), n = S.logs.length;
  const ms = dkey(new Date()).slice(0, 7), month = S.logs.filter(l => l.d.startsWith(ms)).length;
  const days = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i - 13));
  const W = 320, H = 110, bw = W / 14;
  const chart = `<svg viewBox="0 0 ${W} ${H + 18}" class="chart">${days.map((d, i) => {
    const x = S.days[dkey(d)] || {}; const en = x.en || 0, fo = x.fo || 0;
    return `<rect x="${i * bw + 3}" y="${H - en * 20}" width="${bw / 2 - 3}" height="${en * 20}" rx="3" class="b1"/><rect x="${i * bw + bw / 2}" y="${H - fo * 20}" width="${bw / 2 - 3}" height="${fo * 20}" rx="3" class="b2"/><text x="${i * bw + bw / 2}" y="${H + 14}" text-anchor="middle">${DAYS_SHORT[d.getDay()]}</text>`;
  }).join('')}</svg>`;
  const prog = Object.keys(EXERCISES).map(id => {
    const ws = S.logs.map(l => l.ex[id]).filter(e => e && e.w !== '' && e.w != null).map(e => +e.w);
    if (!ws.length) return '';
    const e = EXERCISES[id], u = e.timeBased ? ' s' : ' kg', diff = ws[ws.length - 1] - ws[0];
    return `<div class="item static"><div><b>${e.name}</b><small>${num(ws[0])}${u} au début</small></div><div class="right"><b>${num(ws[ws.length - 1])}${u}</b>${diff > 0 ? `<small class="up">+${num(diff)}${u}</small>` : ''}</div></div>`;
  }).join('');
  return `
  <header class="top"><div><small>Sans balance, sans prise de tête</small><h1>Progrès</h1></div></header>
  <div class="stats">
    <div><b>${st}</b><small>jours d'affilée</small></div>
    <div><b>${best}</b><small>record</small></div>
    <div><b>${n}</b><small>séances</small></div>
    <div><b>${month}</b><small>ce mois-ci</small></div>
  </div>
  <section class="card"><div class="h2row"><h2>Énergie et forme</h2><span class="legend"><i class="l1"></i>Énergie <i class="l2"></i>Forme</span></div>${chart}<p class="muted">Les 14 derniers jours, notés dans Aujourd'hui.</p></section>
  <section class="card"><h2>Charges</h2>${prog || '<p class="muted">Tes charges apparaîtront ici après ta première séance.</p>'}</section>
  <section class="card"><h2>Badges</h2><div class="badges">${BADGES.map(([id, name, desc]) => `<div class="bd ${S.badges[id] ? 'on' : ''}" title="${esc(desc)}"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><path d="m13 20.5 5 5 9-10"/></svg><b>${name}</b><small>${S.badges[id] ? 'le ' + parseKey(S.badges[id]).toLocaleDateString('fr-FR') : desc}</small></div>`).join('')}</div></section>
  <section class="card"><div class="h2row"><h2>Photos</h2><label class="link">${ic('cam')}Ajouter<input type="file" accept="image/*" id="fPhoto" hidden></label></div>
    <p class="muted">Une photo par mois, toujours au même endroit et avec la même lumière, montre mieux les progrès qu'une balance. Elles restent uniquement sur ton téléphone.</p>
    <div class="photos" id="photos"></div></section>`;
}
function bProgres(m) {
  $('#fPhoto').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await addPhoto(f); toast('Photo ajoutée.'); } catch (err) { toast('Impossible d\'ajouter la photo.'); } e.target.value = ''; drawPhotos(); };
  drawPhotos();
}

/* Photos dans IndexedDB (trop lourdes pour localStorage) */
function db() {
  return new Promise((res, rej) => { const r = indexedDB.open('appli-forme', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
async function photosAll() { const d = await db(); return new Promise((res, rej) => { const q = d.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function photoPut(o) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('photos', 'readwrite'); t.objectStore('photos').put(o); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function photoDel(id) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('photos', 'readwrite'); t.objectStore('photos').delete(id); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function addPhoto(file) {
  const bmp = await createImageBitmap(file); const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .75));
  await photoPut({ id: 'p' + Date.now(), d: today(), blob });
}
async function drawPhotos() {
  const box = $('#photos'); if (!box) return;
  let list = []; try { list = (await photosAll()).sort((a, b) => a.id.localeCompare(b.id)); } catch (e) { }
  checkBadges(list.length);
  box.innerHTML = list.map(p => `<button data-ph="${p.id}"><img src="${URL.createObjectURL(p.blob)}" alt=""><small>${parseKey(p.d).toLocaleDateString('fr-FR')}</small></button>`).join('');
  box.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => {
    const p = list.find(x => x.id === b.dataset.ph);
    sheet(`<img class="big" src="${URL.createObjectURL(p.blob)}" alt=""><p class="muted">${cap(longDate(parseKey(p.d)))}</p><button class="btn ghost danger" data-del>Supprimer la photo</button>`, s => {
      s.querySelector('[data-del]').onclick = async () => { await photoDel(p.id); closeSheet(); drawPhotos(); };
    });
  });
}

/* ---------- Réglages et synchro planning ---------- */
function vReglages() {
  return `
  <header class="top"><div><small>Tout reste sur ton téléphone</small><h1>Réglages</h1></div></header>
  <section class="card"><h2>Mes séances</h2>
    <p class="muted">Choisis 2 ou 3 jours, avec au moins un jour de repos entre deux séances si possible.</p>
    <div class="wdays">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-day="${d}" class="${S.plan.days.includes(d) ? 'on' : ''}">${DAYS[d].slice(0, 3)}</button>`).join('')}</div>
    <div class="form">
      <label>Heure<input type="time" id="pTime" value="${esc(S.plan.time)}"></label>
      <label>Durée<select id="pDur">${[60, 75, 90].map(v => `<option value="${v}" ${S.plan.dur === v ? 'selected' : ''}>${v} min</option>`).join('')}</select></label>
      <label class="full">Lieu<input type="text" id="pPlace" value="${esc(S.plan.place)}"></label>
    </div>
  </section>
  <section class="card"><h2>Envoyer au planning</h2>
    <p class="muted">Crée tes séances des 8 prochaines semaines dans ton planning, avec la catégorie Sport.</p>
    <button class="btn" data-exp="planning">${ic('share')}Fichier pour mon planning</button>
    <ol class="small">
      <li>Envoie le fichier sur ton PC (mail à toi-même, OneDrive, WhatsApp Web…).</li>
      <li>Dans ton planning : Nouveau, puis Données, puis Restaurer une sauvegarde, et choisis ce fichier.</li>
      <li>Tes tâches et événements existants ne sont pas touchés, et un même fichier importé deux fois ne crée pas de doublons.</li>
    </ol>
    <p class="muted">Si tu changes d'horaire : dans ton planning, ouvre une séance et supprime toute la série, puis réimporte un nouveau fichier.</p>
    <button class="btn ghost" data-exp="ics">${ic('cal')}Ajouter au Calendrier de l'iPhone</button>
  </section>
  <section class="card"><h2>Sauvegarde</h2>
    <p class="muted">Pense à faire une sauvegarde de temps en temps (les photos ne sont pas incluses).</p>
    <div class="btns"><button class="btn ghost" data-exp="backup">Sauvegarder</button><label class="btn ghost">Restaurer<input type="file" accept=".json,application/json" id="fRestore" hidden></label></div>
    <button class="link danger" data-reset>Tout effacer</button>
  </section>
  <p class="hint center">Appli Forme · version 1</p>`;
}
function bReglages(m) {
  m.querySelectorAll('[data-day]').forEach(b => b.onclick = () => {
    const d = +b.dataset.day; S.plan.days = S.plan.days.includes(d) ? S.plan.days.filter(x => x !== d) : [...S.plan.days, d];
    if (S.plan.days.length > 3) toast('Plus de 3 séances, c\'est beaucoup pour commencer.');
    save(); render();
  });
  $('#pTime').onchange = e => { S.plan.time = e.target.value || '18:00'; save(); };
  $('#pDur').onchange = e => { S.plan.dur = +e.target.value; save(); };
  $('#pPlace').onchange = e => { S.plan.place = e.target.value.trim(); save(); };
  m.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => exportFile(b.dataset.exp));
  $('#fRestore').onchange = async e => {
    try { const o = JSON.parse(await e.target.files[0].text()); if (!o || o.v !== 1 || !o.days) throw 0; S = Object.assign(DEFAULT(), o); save(); render(); toast('Sauvegarde restaurée.'); }
    catch (err) { toast('Ce fichier n\'est pas une sauvegarde de l\'appli.'); }
    e.target.value = '';
  };
  m.querySelector('[data-reset]').onclick = () => { if (confirm('Effacer toutes tes données ? (les photos restent)')) { S = DEFAULT(); save(); go('today'); } };
}
function plannedSessions(weeks = 8) {
  const out = []; let k = S.active ? S.active.s : S.next;
  const now = new Date(); const [hh, mm] = S.plan.time.split(':').map(Number);
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(now, i); if (!S.plan.days.includes(d.getDay())) continue;
    if (i === 0 && day(dkey(d)).s) continue;
    const s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm), e = new Date(s.getTime() + S.plan.dur * 60000);
    if (e < now) continue;
    out.push({ s, e, k }); k = k === 'A' ? 'B' : 'A';
  }
  return out;
}
const loc = d => dkey(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
const icsDate = d => dkey(d).replace(/-/g, '') + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
async function exportFile(kind) {
  let name, text, type;
  const list = plannedSessions();
  if ((kind === 'planning' || kind === 'ics') && !list.length) { toast('Choisis d\'abord tes jours de séance.'); return; }
  if (kind === 'planning') {
    // Même format que la sauvegarde du planning : il fusionne les événements et ignore les identifiants déjà présents.
    text = JSON.stringify({ app: 'appli-forme', tasks: [], custom: list.map(x => ({ id: 'fx' + loc(x.s).replace(/\D/g, ''), k: 'sport', s: loc(x.s), e: loc(x.e), t: 'Muscu · ' + SESSIONS[x.k].name, l: S.plan.place || undefined, sid: 'appli-forme' })) }, null, 1);
    name = 'seances-muscu-planning.json'; type = 'application/json';
  } else if (kind === 'ics') {
    const stamp = icsDate(new Date());
    text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Appli Forme//FR', 'CALSCALE:GREGORIAN',
      ...list.flatMap(x => ['BEGIN:VEVENT', 'UID:fx' + icsDate(x.s) + '@appli-forme', 'DTSTAMP:' + stamp, 'DTSTART:' + icsDate(x.s), 'DTEND:' + icsDate(x.e), 'SUMMARY:Muscu · ' + SESSIONS[x.k].name, S.plan.place ? 'LOCATION:' + S.plan.place.replace(/[,;\\]/g, m => '\\' + m) : '', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Séance de muscu', 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT'].filter(Boolean)),
      'END:VCALENDAR'].join('\r\n');
    name = 'seances-muscu.ics'; type = 'text/calendar';
  } else {
    text = JSON.stringify(S); name = 'appli-forme-sauvegarde-' + today() + '.json'; type = 'application/json';
  }
  const file = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast('Fichier créé : ' + name);
}

/* ---------- Démarrage ---------- */
$('#gear').innerHTML = ic('gear');
$('#gear').onclick = () => go(view === 'reglages' ? 'today' : 'reglages');
document.body.dataset.view = view;
render();
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.active) render(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
