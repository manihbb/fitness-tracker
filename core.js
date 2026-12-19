/* Eisen – Datenmodell, Speicherung und Trainingslogik.
   Jede Übung hat EINEN Verlauf, egal an welchem Tag sie im Plan steht (z. B. Seitheben an Tag 1 und Tag 4).
   Einträge sind pro Training gespeichert: log["<woche>-<tag>-<h|m>"] = { w, r, at }.
   Hantel (h) und Maschine (m) haben je einen eigenen Verlauf.
   Daten liegen lokal im Browser (localStorage). Sync kann später über Eisen.sync angeschlossen werden. */
(function () {
  const KEY = 'eisen-v1';
  const DAY_MS = 864e5;
  const G = 'g', K = 'k'; // Grundübung 6–10 Wdh. / kleine Übung 8–12 Wdh.

  /* ---------- Übungskatalog ---------- */
  const CATALOG = [
    ['brustpresse', 'Brustpresse', G], ['schraege-brustpresse', 'Schräge Brustpresse', G], ['schulterdruecken', 'Schulterdrücken', G],
    ['seitheben', 'Seitheben', K], ['trizepsdruecken', 'Trizepsdrücken', K], ['trizeps-ueber-kopf', 'Trizepsdrücken über Kopf', K],
    ['latziehen', 'Latziehen', G], ['rudern', 'Rudern', G], ['butterfly-reverse', 'Butterfly reverse', K],
    ['rueckenstrecker', 'Rückenstrecker', K], ['bizepscurls', 'Bizepscurls', K], ['hammercurls', 'Hammercurls', K],
    ['beinpresse', 'Beinpresse', G], ['beinstrecker', 'Beinstrecker', K], ['beinbeuger', 'Beinbeuger', K],
    ['wadenheben', 'Wadenheben', K], ['crunches', 'Crunches', K], ['butterfly', 'Butterfly', K],
    ['dips', 'Dips', G], ['scottcurls', 'Scottcurls', K], ['beinheben', 'Beinheben hängend', K]
  ];
  const DAYS = [
    [1, 'Push', ['brustpresse', 'schraege-brustpresse', 'schulterdruecken', 'seitheben', 'trizepsdruecken', 'trizeps-ueber-kopf']],
    [2, 'Pull', ['latziehen', 'rudern', 'butterfly-reverse', 'rueckenstrecker', 'bizepscurls', 'hammercurls']],
    [3, 'Beine', ['beinpresse', 'beinstrecker', 'beinbeuger', 'wadenheben', 'crunches']],
    [4, 'Oberkörper', ['butterfly', 'seitheben', 'rudern', 'bizepscurls', 'trizepsdruecken', 'crunches']],
    [5, 'Brust + Arme', ['dips', 'schraege-brustpresse', 'scottcurls', 'hammercurls', 'trizeps-ueber-kopf']]
  ];
  const NOTES = {
    'dips': 'Dip-Maschine: Gewicht = Last.',
    'schraege-brustpresse': 'Maschine: Gewicht pro Seite.'
  };
  /* Hantel und Maschine haben je einen eigenen Verlauf. Schlüssel im Log: "<woche>-<tag>-<h|m>" */
  const EQ = { m: 'Maschine', h: 'Hantel', m2: 'Maschine 2', b: 'Körpergewicht' };
  // Varianten je Übung (Standard: Maschine + Hantel). Crunches: zwei verschiedene Maschinen. Beinheben: Körpergewicht.
  const VARIANTS = { crunches: ['m', 'm2'], beinheben: ['b'] };
  const BODYWEIGHT = ['beinheben']; // Fortschritt über Wiederholungen, Gewicht = optionales Zusatzgewicht
  /* Planänderungen mit Stichtag: gelten ab der genannten Woche, frühere Wochen behalten den alten Plan */
  const CHANGES = {
    3: [{ from: 4, name: 'Schultern + Bauch', items: ['butterfly', 'seitheben', 'butterfly-reverse', 'crunches', 'beinheben'] }],
    4: [{ from: 4, name: 'Rücken + Schultern', items: ['latziehen', 'rudern', 'butterfly-reverse', 'seitheben', 'schulterdruecken', 'beinheben'] }]
  };
  const variantsOf = ex => VARIANTS[ex.id] || ['m', 'h'];
  const eqLabel = (ex, eq) => T((ex && VARIANTS[ex.id] && eq === 'm') ? 'Maschine 1' : EQ[eq] || eq);
  // Frühere Hantel-Werte, die vorher aus dem Verlauf genommen wurden
  const HANTEL_SEED = {
    'seitheben': { '1-1': { w: 10, r: 8, at: '2026-12-01' }, '1-4': { w: 12.5, r: 8, at: '2026-12-05' }, '2-1': { w: 12.5, r: 8, at: '2026-12-07' } },
    'schraege-brustpresse': { '1-1': { w: 40, r: 8, at: '2026-12-01' } }
  };

  /* ---------- Startdaten (aus der bisherigen Tabelle, Stand 13.12.2026) ---------- */
  function seed() {
    if (APP.fresh) return freshSeed();
    // [Woche, Tag, Übung, Satz]
    const L = [
      [1, 1, 'brustpresse', '45x8'], [2, 1, 'brustpresse', '50x8'],
      [2, 1, 'schraege-brustpresse', '30x8'],
      [1, 1, 'schulterdruecken', '25x4'], [2, 1, 'schulterdruecken', '27,5x7'],
      [2, 4, 'seitheben', '40x8'], // Maschine
      [1, 1, 'trizepsdruecken', '16,25x5'], [2, 1, 'trizepsdruecken', '18,75x7'], [1, 4, 'trizepsdruecken', '18,75x7'], [2, 4, 'trizepsdruecken', '21,25x10'],
      [1, 1, 'trizeps-ueber-kopf', '13,75x4'], [2, 1, 'trizeps-ueber-kopf', '13,75x6'],
      [1, 2, 'latziehen', '60x8'], [2, 2, 'latziehen', '65x7'],
      [1, 2, 'rudern', '50x8'], [2, 2, 'rudern', '60x8'], [1, 4, 'rudern', '50x8'], [2, 4, 'rudern', '65x10'],
      [1, 2, 'butterfly-reverse', '15x7'], [2, 2, 'butterfly-reverse', '15x8'],
      [1, 2, 'rueckenstrecker', '10x8'], [2, 2, 'rueckenstrecker', '10x12'],
      [1, 2, 'bizepscurls', '13,75x8'], [2, 2, 'bizepscurls', '21,25x7'], [1, 4, 'bizepscurls', '18,75x7'], [2, 4, 'bizepscurls', '21,25x9'],
      [1, 2, 'hammercurls', '13,75x7'], [2, 2, 'hammercurls', '13,75x10'],
      [2, 3, 'beinpresse', '70x10'], [2, 3, 'beinstrecker', '50x10'], [2, 3, 'beinbeuger', '30x10'],
      [2, 3, 'crunches', '55x8'], [2, 5, 'crunches', '55x8'],
      [1, 4, 'butterfly', '17,5x9'], [2, 4, 'butterfly', '17,5x9']
    ];
    const exercises = CATALOG.map(([id, name, type]) => ({ id, name, type, note: NOTES[id] || '', log: {} }));
    L.forEach(([w, d, id, s]) => { exercises.find(e => e.id === id).log[w + '-' + d] = parseSet(s); });
    return changeFix(eqFix(planFix(dateFix({
      v: 3, start: '2026-11-30', // Montag von Woche 1
      days: DAYS.map(([day, name, items]) => ({ day, name, items: items.slice() })),
      exercises, body: {}, updatedAt: Date.now() // Körperwerte trägt jeder selbst ein (nicht im öffentlichen Code)
    }))));
  }

  /* Leere App (Android-Build): keine Einträge, aktueller Plan ohne Stichtag-Änderungen,
     Woche 1 = Woche der ersten Nutzung. Namen in der eingestellten Sprache. */
  function freshSeed() {
    const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    const days = DAYS.map(([day, name, items]) => {
      const c = (CHANGES[day] || []).slice(-1)[0];
      return c ? { day, name: T(c.name), items: c.items.slice() } : { day, name: T(name), items: items.slice() };
    });
    const used = new Set(days.flatMap(d => d.items));
    const exercises = CATALOG.filter(([id]) => used.has(id)).map(([id, name, type]) => ({ id, name: T(name), type, note: NOTES[id] ? T(NOTES[id]) : '', log: {} }));
    return { v: 8, start: ymd(mon), days, exercises, body: {}, updatedAt: Date.now() };
  }

  /* Ab Woche 4 (21.12.2026): Tag 3 = Schultern + Bauch (kein Beintag mehr), Tag 4 = Rücken + Schultern mit Beinheben hängend.
     Woche 1–3 bleibt wie trainiert. Fehlende Änderungen werden ergänzt, vorhandene nicht doppelt.
     Leere App (fresh): neue Änderungen gelten ab der nächsten Woche, Namen in der eingestellten Sprache. */
  function changeFix(s) {
    const fresh = APP.fresh, need = new Set(Object.values(CHANGES).flat().flatMap(c => c.items));
    CATALOG.forEach(([id, name, type]) => {
      if (s.exercises.some(e => e.id === id) || (fresh && !need.has(id))) return;
      s.exercises.push({ id, name: fresh ? T(name) : name, type, note: NOTES[id] ? (fresh ? T(NOTES[id]) : NOTES[id]) : '', log: {} });
    });
    const [y, m, dd] = s.start.split('-').map(Number), now = new Date(); now.setHours(0, 0, 0, 0);
    const nextWeek = Math.floor((now - new Date(y, m - 1, dd)) / (7 * DAY_MS)) + 2;
    const same = (a, b) => a.join() === b.join();
    s.days.forEach(d => (CHANGES[d.day] || []).forEach(c => {
      d.changes = d.changes || [];
      if (d.changes.some(x => same(x.items, c.items))) return; // schon eingetragen
      if (!d.changes.length && same(d.items, c.items)) return; // leere App startet schon mit dem neuen Plan
      d.changes.push({ from: fresh ? nextWeek : c.from, name: fresh ? T(c.name) : c.name, items: c.items.slice() });
      d.changes.sort((a, b) => a.from - b.from);
    }));
    s.v = 8;
    return s;
  }

  /* Ab 18.12.2026: jeder Eintrag ist Hantel oder Maschine. Bisherige Einträge = Maschine.
     Frühere Hantel-Werte kommen als eigener Hantel-Verlauf zurück. Tag 4 bekommt Crunches am Ende. */
  function eqFix(s) {
    s.exercises.forEach(ex => {
      const log = {};
      Object.keys(ex.log).forEach(k => { log[k.split('-').length === 3 ? k : k + '-m'] = ex.log[k]; });
      const h = HANTEL_SEED[ex.id];
      if (h) Object.keys(h).forEach(k => { if (!log[k + '-h']) log[k + '-h'] = Object.assign({}, h[k]); });
      ex.log = log;
      ex.note = NOTES[ex.id] || '';
    });
    const d4 = s.days.find(d => d.day === 4);
    if (d4 && !d4.items.includes('crunches')) d4.items.push('crunches');
    s.v = 6;
    return s;
  }

  /* Plan ab 18.12.2026: nur noch ein Beintag. Tag 5 = Brust + Arme. Alle Einträge bleiben erhalten. */
  function planFix(s) {
    CATALOG.forEach(([id, name, type]) => {
      if (!s.exercises.some(e => e.id === id)) s.exercises.push({ id, name, type, note: NOTES[id] || '', log: {} });
    });
    const d5 = DAYS.find(d => d[0] === 5);
    const day = s.days.find(d => d.day === 5);
    if (day) { day.name = d5[1]; day.items = d5[2].slice(); } else s.days.push({ day: 5, name: d5[1], items: d5[2].slice() });
    // Kniebeugen nur entfernen, wenn nie eingetragen
    s.exercises = s.exercises.filter(e => e.id !== 'kniebeugen' || Object.keys(e.log).length);
    s.v = 5;
    return s;
  }

  /* Echte Trainingstage von Woche 1–2 (vom Nutzer genannt) */
  const SEED_DATES = { '1-1': '2026-12-01', '1-2': '2026-12-03', '1-4': '2026-12-05',
    '2-1': '2026-12-07', '2-2': '2026-12-09', '2-3': '2026-12-10', '2-4': '2026-12-12', '2-5': '2026-12-12' };
  const DAY_OFFSET = { 1: 0, 2: 1, 3: 2, 4: 4, 5: 5 }; // Mo Di Mi | Fr Sa
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const localISO = d => `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  function planDate(start, w, d) { const [y, m, dd] = start.split('-').map(Number); return new Date(y, m - 1, dd + (w - 1) * 7 + DAY_OFFSET[d]); }

  /* Jeder Eintrag bekommt ein Datum (at). Alte Einträge: bekannter Trainingstag, sonst Plan-Datum. */
  function dateFix(s) {
    s.exercises.forEach(ex => Object.keys(ex.log).forEach(k => {
      const set = ex.log[k]; if (!set || set.at) return;
      const [w, d] = k.split('-').map(Number);
      set.at = SEED_DATES[k] || ymd(planDate(s.start, w, d));
    }));
    s.v = 4;
    return s;
  }

  /* Alte Version (ein Verlauf pro Tag) → neue (ein Verlauf pro Übung) */
  function migrate(old) {
    if (old.v === 8) return old;
    if (old.v === 7 || old.v === 6) return changeFix(old);
    if (old.v === 5) return changeFix(eqFix(old));
    if (old.v === 4) return changeFix(eqFix(planFix(old)));
    if (old.v === 3) return changeFix(eqFix(planFix(dateFix(old))));
    if (old.v === 2) return changeFix(eqFix(planFix(dateFix(machineFix(old)))));
    const next = seed();
    next.exercises.forEach(e => { e.log = {}; });
    next.body = old.body || next.body; next.start = old.start || next.start;
    const norm = s => s.toLowerCase().replace(/\s+/g, '');
    (old.exercises || []).forEach(o => {
      const ex = next.exercises.find(e => norm(e.name) === norm(o.name));
      if (!ex) return;
      Object.keys(o.entries || {}).forEach(w => { ex.log[w + '-' + o.day] = o.entries[w]; });
    });
    next.updatedAt = old.updatedAt || Date.now();
    return changeFix(eqFix(planFix(dateFix(machineFix(next)))));
  }

  /* Ab Woche 3 nur noch Maschine: alte Kurzhantel-Werte beim Seitheben entfernen, Maschinenwert 40×8 behalten */
  function machineFix(s) {
    const ex = s.exercises.find(e => e.id === 'seitheben');
    if (ex) {
      Object.keys(ex.log).forEach(k => { const [w] = k.split('-').map(Number); if (w <= 2 && ex.log[k] && ex.log[k].w < 20) delete ex.log[k]; });
      if (!ex.log['2-4']) ex.log['2-4'] = { w: 40, r: 8 };
      ex.note = NOTES.seitheben;
    }
    s.v = 3;
    return s;
  }

  function parseSet(s) {
    if (!s || s === '-') return null;
    const m = String(s).replace(/\s/g, '').match(/^\(?([\d.,]+)\)?[x×]([\d]+)/i);
    return m ? { w: parseFloat(m[1].replace(',', '.')), r: parseInt(m[2], 10) } : null;
  }

  /* ---------- Speicher ---------- */
  let state;
  const listeners = [];
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const s = JSON.parse(raw); const v = s.v; state = migrate(s); if (v !== 8) persist(); return; }
    } catch (e) { /* privat-Modus o. ä. */ }
    state = seed(); persist();
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; } }
  function save() { state.updatedAt = Date.now(); const ok = persist(); listeners.forEach(f => f(state)); if (Eisen.sync) Eisen.sync.push(state); return ok; }
  function replace(next) { if (!next || !Array.isArray(next.exercises)) throw new Error(T('Keine gültige Backup-Datei')); state = migrate(next); save(); }

  /* ---------- Datum & Wochen ---------- */
  const startDate = () => { const [y, m, d] = state.start.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const weekOf = d => Math.max(1, Math.floor((d - startDate()) / (7 * DAY_MS)) + 1);
  const weekStart = w => new Date(startDate().getTime() + (w - 1) * 7 * DAY_MS);
  const bodyDate = w => new Date(weekStart(w).getTime() + 6 * DAY_MS); // Sonntag der Woche
  const dayDate = (w, day) => new Date(weekStart(w).getTime() + DAY_OFFSET[day] * DAY_MS);
  const nextDay = () => [1, 2, 3, 4, 4, 5, 1][(today().getDay() + 6) % 7]; // Do/So = Pause → nächster Tag
  const currentWeek = () => weekOf(today());

  /* ---------- Einträge ---------- */
  const exById = id => state.exercises.find(e => e.id === id);
  /* Plan eines Tages in Woche w (ohne w: neuester Plan, inkl. kommender Änderungen) */
  function dayPlan(d, w) {
    const day = state.days.find(x => x.day === d); let p = { name: day.name, items: day.items, from: 1 };
    (day.changes || []).forEach(c => { if (w == null || w >= c.from) p = c; });
    return p;
  }
  const dayItems = (d, w = currentWeek()) => dayPlan(d, w).items.map(exById).filter(Boolean);
  const dayName = (d, w = currentWeek()) => dayPlan(d, w).name;
  const daysOf = (ex, w) => state.days.filter(d => dayPlan(d.day, w).items.includes(ex.id)).map(d => d.day);
  const upcomingChanges = () => state.days.flatMap(d => (d.changes || []).filter(c => c.from > currentWeek()).map(c => Object.assign({ day: d.day, oldName: d.name }, c)));
  const isBW = ex => BODYWEIGHT.includes(ex.id);
  const logKey = (w, d, eq) => `${w}-${d}-${eq}`;
  const entry = (ex, w, d, eq) => ex.log[logKey(w, d, eq)] || null;
  const entryAny = (ex, w, d) => variantsOf(ex).map(q => entry(ex, w, d, q)).find(Boolean) || null;
  function sessions(ex, eq) { // chronologisch: [{week, day, eq, set}]; mit eq nur Hantel oder nur Maschine
    return Object.keys(ex.log).map(k => { const [w, d, e] = k.split('-'); return { week: +w, day: +d, eq: e || 'm', set: ex.log[k] }; })
      .filter(s => s.set && (!eq || s.eq === eq))
      .sort((a, b) => (a.set.at || '').localeCompare(b.set.at || '') || a.week - b.week || a.day - b.day);
  }
  function defaultEq(ex) { const s = sessions(ex); return s.length ? s[s.length - 1].eq : variantsOf(ex)[0]; }
  /* Echtes Trainingsdatum eines Eintrags */
  function atDate(set) {
    if (!set || !set.at) return null;
    const [dp, tp] = set.at.split('T'), [y, m, d] = dp.split('-').map(Number);
    const [hh, mm] = tp ? tp.split(':').map(Number) : [0, 0];
    return new Date(y, m - 1, d, hh, mm);
  }
  const hasTime = set => !!(set && set.at && set.at.includes('T'));
  /* Alle Tage, an denen trainiert wurde: Map "JJJJ-MM-TT" → { count, days:Set } */
  function trainingDays() {
    const map = new Map();
    state.exercises.forEach(ex => Object.keys(ex.log).forEach(k => {
      const set = ex.log[k]; if (!set || !set.at) return;
      const key = set.at.slice(0, 10), d = +k.split('-')[1];
      if (!map.has(key)) map.set(key, { count: 0, days: new Set() });
      const v = map.get(key); v.count++; v.days.add(d);
    }));
    return map;
  }
  const before = (s, w, d) => s.week < w || (s.week === w && s.day < d);
  function lastBefore(ex, w, d, eq) { const s = sessions(ex, eq).filter(x => before(x, w, d)); return s.length ? s[s.length - 1] : null; }
  function bestOfWeek(ex, w, eq) { // bester Satz der Woche (höchstes geschätztes Maximalgewicht)
    let best = null;
    sessions(ex, eq).filter(s => s.week === w).forEach(s => { if (!best || e1rm(s.set) > e1rm(best.set)) best = s; });
    return best;
  }
  const maxWeek = () => Math.max(12, currentWeek(), ...state.exercises.flatMap(e => sessions(e).map(s => s.week)));

  /* ---------- Trainingslogik ---------- */
  // geschätztes Maximalgewicht (Epley); bei Körpergewicht ohne Zusatzgewicht zählen die Wiederholungen
  const e1rm = e => e ? (e.w > 0 ? e.w * (1 + e.r / 30) : e.r) : null;
  const range = ex => isBW(ex) ? [8, 15] : ex.type === G ? [6, 10] : [8, 12];
  function suggestion(ex, w, d, eq) {
    const last = lastBefore(ex, w, d, eq), [lo, hi] = range(ex);
    if (!last && isBW(ex)) return { w: 0, text: T('Erster Versuch'), detail: T('Ziel {0}–{1} Wdh., sauber ohne Schwung', lo, hi), up: false, r: lo };
    if (!last) return { text: T('Startgewicht finden'), detail: T('Ziel {0}–{1} Wdh., 1–2 im Tank', lo, hi), up: false, r: lo };
    const e = last.set;
    if (isBW(ex) && !(e.w > 0)) {
      if (e.r >= hi) return { w: 0, r: hi, up: true, text: T('Schwerer machen'), detail: T('{0} Wdh. geschafft: Zusatzgewicht oder langsamer', hi) };
      return { w: 0, r: e.r + 1, up: false, text: T('{0} Wdh.', e.r + 1), detail: T('1 Wdh. mehr (bis {0})', hi) };
    }
    if (e.r >= hi) return { w: e.w, r: lo, up: true, text: T('Gewicht erhöhen'), detail: T('{0} Wdh. mit {1} kg geschafft', hi, fmt(e.w, 2)) };
    const r = Math.min(e.r + 1, hi);
    return { w: e.w, r, up: false, text: `${fmt(e.w, 2)} kg × ${r}`, detail: T('Gleiches Gewicht, 1 Wdh. mehr (bis {0})', hi) };
  }
  function change(ex) { // letzte zwei Trainings derselben Variante wie das letzte, in %
    const all = sessions(ex); if (!all.length) return null;
    const s = sessions(ex, all[all.length - 1].eq); if (s.length < 2) return null;
    const a = e1rm(s[s.length - 2].set), b = e1rm(s[s.length - 1].set);
    return (b - a) / a * 100;
  }
  function sessionsInWeek(w) { // Anzahl echter Trainingstage in Woche w
    const a = ymd(weekStart(w)), b = ymd(new Date(weekStart(w).getTime() + 6 * DAY_MS));
    return [...trainingDays().keys()].filter(k => k >= a && k <= b).length;
  }
  const dayDone = (w, d) => dayItems(d, w).some(ex => entryAny(ex, w, d));
  function summary() {
    const ch = state.exercises.map(change).filter(v => v != null);
    const total = trainingDays().size;
    const bw = Object.keys(state.body).map(Number).filter(w => state.body[w].kg != null).sort((a, b) => a - b);
    const waists = Object.keys(state.body).map(Number).filter(w => state.body[w].waist).sort((a, b) => a - b);
    const nw = currentWeek() + 1;
    return {
      avgChange: ch.length ? ch.reduce((a, b) => a + b, 0) / ch.length : null,
      sessions: total, ups: state.exercises.filter(e => suggestion(e, nw, 1, defaultEq(e)).up).length,
      kgFirst: bw.length ? state.body[bw[0]].kg : null, kgNow: bw.length ? state.body[bw[bw.length - 1]].kg : null,
      kgWeek: bw.length ? bw[bw.length - 1] : null, kgFirstWeek: bw[0],
      waistNow: waists.length ? state.body[waists[waists.length - 1]].waist : null
    };
  }

  /* ---------- Änderungen ---------- */
  function setEntry(id, w, d, eq, wt, r) {
    const ex = exById(id);
    const k = logKey(w, d, eq), old = ex.log[k];
    // Datum: beim Ändern bleibt das ursprüngliche; neu in dieser Woche = jetzt; nachgetragen = Plan-Tag
    const at = old && old.at ? old.at : w >= currentWeek() ? localISO(new Date()) : ymd(dayDate(w, d));
    if ((wt > 0 || (isBW(ex) && wt === 0)) && r > 0) ex.log[k] = { w: Math.round(wt * 100) / 100, r: Math.round(r), at }; else delete ex.log[k];
    save();
  }
  function setBody(week, patch) {
    const cur = Object.assign({}, state.body[week] || {}, patch);
    Object.keys(cur).forEach(k => { if (cur[k] == null || cur[k] === '' || Number.isNaN(cur[k])) delete cur[k]; });
    if (Object.keys(cur).length) state.body[week] = cur; else delete state.body[week];
    save();
  }

  /* ---------- Format ---------- */
  const fmt = (n, d = 1) => n == null || Number.isNaN(n) ? '–' : n.toLocaleString(LOCALE, { maximumFractionDigits: d });
  const fmtSet = e => !e ? '–' : e.w > 0 ? `${fmt(e.w, 2)} × ${e.r}` : T('{0} Wdh.', e.r);
  const num = s => { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) ? v : null; };
  const dShort = d => d.toLocaleDateString(LOCALE, { day: '2-digit', month: '2-digit' });
  const fmtAt = set => { const d = atDate(set); if (!d) return ''; return d.toLocaleDateString(LOCALE, { weekday: 'short', day: '2-digit', month: '2-digit' }) + (hasTime(set) ? ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + T(' Uhr') : ''); };

  load();
  window.Eisen = {
    get state() { return state; }, save, replace, seed, migrate, onChange: f => listeners.push(f), sync: null,
    weekOf, weekStart, bodyDate, dayDate, nextDay, currentWeek, maxWeek, today,
    exById, dayItems, dayName, dayPlan, daysOf, upcomingChanges, isBW, entry, entryAny, sessions, defaultEq, EQ, variantsOf, eqLabel, lastBefore, bestOfWeek, atDate, trainingDays, ymd, fmtAt,
    e1rm, range, suggestion, change, sessionsInWeek, dayDone, summary,
    setEntry, setBody, parseSet, fmt, fmtSet, num, dShort
  };
})();
