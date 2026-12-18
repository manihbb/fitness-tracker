/* Eisen – Oberfläche */
(function () {
  const E = Eisen, C = Charts;
  const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const VIEWS = ['training', 'fortschritt', 'koerper', 'plan'];

  const ui = {
    view: VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'training',
    week: E.currentWeek() + (E.today().getDay() === 0 ? 1 : 0), // sonntags schon die nächste Woche zeigen
    day: E.nextDay(), exSel: E.state.exercises[0].id, bodyWeek: E.currentWeek(),
    eq: {}, chartEq: {} // gewählte Variante (Hantel/Maschine) pro Übung
  };
  // Design ist bewusst nur dunkel (Schwarz/Rot): kein Hell-Modus mehr

  const ico = {
    warn: '<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2zM12 10v5M12 18h.01"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>'
  };
  const themeBtn = '';
  const dayName = d => E.state.days.find(x => x.day === d).name;
  const weekLabels = n => Array.from({ length: n }, (_, i) => 'W' + (i + 1));

  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(t._t); t._t = setTimeout(() => t.hidden = true, 2200); }

  function render() {
    $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.v === ui.view));
    ({ training, fortschritt, koerper, plan })[ui.view]();
  }
  function go(v) { ui.view = v; history.replaceState(null, '', '#' + v); render(); scrollTo({ top: 0 }); }

  /* ---------------- Training ---------------- */
  function training() {
    const w = ui.week, d = ui.day, date = E.dayDate(w, d);
    const exs = E.dayItems(d, w);
    const isNow = w === E.currentWeek();
    $('#main').innerHTML = `
    ${installHint()}
    <div class="head"><div><div class="eyebrow">Woche ${w} · ${date.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit' })}</div>
      <h1>Tag ${d} <em>${esc(E.dayName(d, w))}</em></h1></div>${themeBtn}</div>
    <div class="weekbar">
      <button class="iconbtn" data-act="wprev" aria-label="Vorherige Woche" ${w <= 1 ? 'disabled' : ''}>${ico.left}</button>
      <div class="lbl">Woche ${w}<small>${isNow ? 'diese Woche' : E.dShort(E.weekStart(w)) + ' – ' + E.dShort(E.bodyDate(w))}</small></div>
      <button class="iconbtn" data-act="wnext" aria-label="Nächste Woche">${ico.right}</button>
    </div>
    <div class="chips" role="group" aria-label="Trainingstag">${E.state.days.map(x => {
      const done = E.dayDone(w, x.day);
      return `<button class="chip" data-day="${x.day}" aria-pressed="${x.day === d}">${done ? '<span class="ok" aria-label="erledigt"></span>' : ''}Tag ${x.day}<small>${esc(E.dayName(x.day, w))}</small></button>`;
    }).join('')}</div>
    <div class="grid two">${exs.map(ex => exCard(ex, w, d)).join('')}</div>`;
    $$('.chip').forEach(c => c.onclick = () => { ui.day = +c.dataset.day; render(); });
    $$('[data-eqid]').forEach(b => b.onclick = () => { ui.eq[b.dataset.eqid] = b.dataset.eq; render(); });
    $$('form.log').forEach(f => f.onsubmit = e => {
      e.preventDefault();
      const id = f.dataset.id, eq = f.dataset.eq, wv = E.num(f.querySelector('[name=w]').value || f.querySelector('[name=w]').placeholder), rv = E.num(f.querySelector('[name=r]').value || f.querySelector('[name=r]').placeholder);
      const bw = E.isBW(E.exById(id));
      if (!((wv > 0 || (bw && wv === 0)) && rv > 0)) { toast(bw ? 'Bitte Wiederholungen eintragen' : 'Bitte Gewicht und Wiederholungen eintragen'); return; }
      E.setEntry(id, w, d, eq, wv, rv); toast(`Gespeichert (${E.eqLabel(E.exById(id), eq)}): ` + E.fmtSet({ w: wv, r: rv })); render();
    });
    $$('[data-clear]').forEach(b => b.onclick = () => { E.setEntry(b.dataset.clear, w, d, b.dataset.eq, 0, 0); toast('Eintrag gelöscht'); render(); });
  }

  /* Gewählte Variante einer Übung: angetippt > heute schon eingetragen > zuletzt benutzt */
  function cardEq(ex, w, d) {
    if (ui.eq[ex.id]) return ui.eq[ex.id];
    const today = E.variantsOf(ex).find(q => E.entry(ex, w, d, q));
    return today || E.defaultEq(ex);
  }
  const eqSeg = (ex, eq, attr) => E.variantsOf(ex).length < 2 ? '' : `<div class="seg eqseg" role="group" aria-label="Variante">${E.variantsOf(ex).map(k => `<button type="button" ${attr}="${ex.id}" data-eq="${k}" aria-pressed="${k === eq}">${E.eqLabel(ex, k)}</button>`).join('')}</div>`;

  function exCard(ex, w, d) {
    const eq = cardEq(ex, w, d);
    const last = E.lastBefore(ex, w, d, eq), s = E.suggestion(ex, w, d, eq), [lo, hi] = E.range(ex), cur = E.entry(ex, w, d, eq);
    const other = E.daysOf(ex, w).filter(x => x !== d);
    return `<article class="card ${E.entryAny(ex, w, d) ? 'done' : ''}">
      <div class="ex-top">
        <div class="ex-head">${Muscles.figure(ex.id, 86)}
          <div class="ex-title"><div class="ex-name">${esc(ex.name)}</div>
            <div class="mus"><b>${Muscles.primary(ex.id)}</b>${Muscles.secondary(ex.id) ? ' · ' + Muscles.secondary(ex.id) : ''}</div></div></div>
        <span class="badge">${ex.type === 'g' ? 'Grund' : 'Klein'} · ${lo}–${hi}</span></div>
      ${other.length ? `<div class="small muted" style="margin-top:4px">Gemeinsamer Verlauf mit Tag ${other.join(', ')}</div>` : ''}
      ${eqSeg(ex, eq, 'data-eqid')}
      <div class="ex-row">
        <div class="kv"><div class="k">Letztes Mal · ${E.eqLabel(ex, eq)}</div><div class="v">${last ? E.fmtSet(last.set) : '–'}</div><div class="d">${last ? E.fmtAt(last.set) + ' · Tag ' + last.day : 'noch kein Eintrag mit ' + E.eqLabel(ex, eq)}</div></div>
        <div class="kv"><div class="k">Anpeilen</div><div class="v ${s.up ? 'up' : ''}">${s.up ? '↑ ' : ''}${s.text}</div><div class="d">${s.detail}</div></div>
      </div>
      ${ex.note ? `<div class="note">${ico.warn}<span>${esc(ex.note)}</span></div>` : ''}
      <form class="log" data-id="${ex.id}" data-eq="${eq}" autocomplete="off">
        <div class="field"><label for="w-${ex.id}">${E.isBW(ex) ? 'Zusatz (kg)' : 'Gewicht (kg)'}</label><input id="w-${ex.id}" name="w" inputmode="decimal" enterkeyhint="next" placeholder="${s.w != null && !s.up ? E.fmt(s.w, 2) : 'neu'}" value="${cur ? E.fmt(cur.w, 2) : ''}"></div>
        <div class="field"><label for="r-${ex.id}">Wdh.</label><input id="r-${ex.id}" name="r" inputmode="numeric" enterkeyhint="done" placeholder="${s.r || lo}" value="${cur ? cur.r : ''}"></div>
        <button class="btn" type="submit">${cur ? 'Ändern' : 'Sichern'}</button>
      </form>
      ${cur ? `<div class="saved"><span>✓ ${E.eqLabel(ex, eq)} ${E.fmtSet(cur)} · ${E.fmtAt(cur)}</span><button class="linkbtn" data-clear="${ex.id}" data-eq="${eq}">Löschen</button></div>` : ''}
      ${E.variantsOf(ex).filter(q => q !== eq && E.entry(ex, w, d, q)).map(q => `<div class="saved"><span>✓ Heute schon mit ${E.eqLabel(ex, q)}: ${E.fmtSet(E.entry(ex, w, d, q))}</span></div>`).join('')}
    </article>`;
  }

  /* ---------------- Fortschritt ---------------- */
  function fortschritt() {
    const S = E.summary(), n = E.maxWeek(), cw = E.currentWeek();
    const ex = E.state.exercises.find(e => e.id === ui.exSel) || E.state.exercises[0];
    const ceq = ui.chartEq[ex.id] || E.defaultEq(ex);
    const best = Array.from({ length: n }, (_, i) => E.bestOfWeek(ex, i + 1, ceq));
    const vals = best.map(b => b ? E.e1rm(b.set) : null);
    const weekly = e => { const q = E.defaultEq(e); return Array.from({ length: n }, (_, i) => { const b = E.bestOfWeek(e, i + 1, q); return b ? E.e1rm(b.set) : null; }); };
    $('#main').innerHTML = `
    <div class="head"><div><div class="eyebrow">Stand ${E.today().toLocaleDateString('de-DE')}</div><h1>Dein <em>Fortschritt</em></h1></div>${themeBtn}</div>
    <div class="stats">
      <div class="card stat"><div class="eyebrow">Kraft zur Vorwoche</div><div class="num accent">${S.avgChange == null ? '–' : (S.avgChange >= 0 ? '+' : '') + E.fmt(S.avgChange, 1) + ' %'}</div><div class="sub">Ø geschätztes Maximalgewicht, letzte zwei Einträge je Übung</div></div>
      <div class="card stat"><div class="eyebrow">Trainings</div><div class="num">${S.sessions}</div><div class="sub">seit ${E.dShort(E.weekStart(1))}</div></div>
      <div class="card stat"><div class="eyebrow">Steigern</div><div class="num">${S.ups}</div><div class="sub">Übungen bereit für mehr Gewicht</div></div>
    </div>
    ${heatmap()}
    <div class="grid two">
      <section class="card">
        <div class="ex-top"><h2>Verlauf</h2><select id="exsel" aria-label="Übung wählen">${E.state.exercises.map(e => `<option value="${e.id}" ${e.id === ex.id ? 'selected' : ''}>${esc(e.name)} (Tag ${E.daysOf(e).join(' + ')})</option>`).join('')}</select></div>
        ${eqSeg(ex, ceq, 'data-ceqid')}
        <p class="small muted" style="margin:8px 0 0">${E.isBW(ex) ? 'Wiederholungen pro Woche (bester Satz)' : E.eqLabel(ex, ceq) + ': geschätztes Maximalgewicht für 1 Wdh. (kg), bester Satz der Woche'}${E.daysOf(ex).length > 1 ? ' aus Tag ' + E.daysOf(ex).join(' und ') : ''}</p>
        <div class="chartbox" id="exchart"></div>
        ${ex.note ? `<div class="note">${ico.warn}<span>${esc(ex.note)}</span></div>` : ''}
        <table style="margin-top:12px"><thead><tr><th>Training</th><th>Variante</th><th>Bester Satz</th><th>Max.</th></tr></thead>
        <tbody>${E.sessions(ex).reverse().map(s => `<tr><td>${E.fmtAt(s.set)} · T${s.day}</td><td>${E.eqLabel(ex, s.eq)}</td><td>${E.fmtSet(s.set)}</td><td>${E.fmt(E.e1rm(s.set), 1)} kg</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Noch keine Einträge</td></tr>'}</tbody></table>
      </section>
      <div class="grid">
        <section class="card"><h2>Alle Übungen</h2><p class="small muted" style="margin:6px 0 4px">Veränderung zum vorherigen Eintrag</p>
          <div class="list">${E.state.exercises.map(e => { const c = E.change(e), ss = E.sessions(e), l = ss[ss.length - 1]; return `<button class="li" data-id="${e.id}"><span class="n">${esc(e.name)}<small>Tag ${E.daysOf(e).join(' + ')} · ${l ? E.eqLabel(e, l.eq) + ' ' + E.fmtSet(l.set) + ' (' + E.dShort(E.atDate(l.set)) + ')' : 'noch leer'}</small></span>${C.spark(weekly(e))}<span class="pct ${c == null ? 'na' : c >= 0 ? 'pos' : 'neg'}">${c == null ? '–' : (c >= 0 ? '+' : '') + E.fmt(c, 0) + ' %'}</span></button>`; }).join('')}</div>
        </section>
      </div>
    </div>`;
    C.line($('#exchart'), { labels: weekLabels(n), values: vals, h: 220, minSpan: 10, aria: 'Verlauf ' + ex.name, fmtY: v => E.fmt(v, 1) + (E.isBW(ex) ? ' Wdh.' : ' kg'),
      tipLabel: i => `Woche ${i + 1} · ${E.fmtAt(best[i].set)}<br><b>${E.fmtSet(best[i].set)}</b>${E.isBW(ex) ? '' : ' → ' + E.fmt(vals[i], 1) + ' kg max.'}` });
    $$('.hm-cell[data-tip]').forEach(c => {
      const show = () => { const b = c.getBoundingClientRect(); C.tip(b.left + b.width / 2, b.top, c.dataset.tip); };
      c.addEventListener('pointerenter', show); c.addEventListener('pointerdown', show);
      c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') C.tip(0, 0, null); });
    });
    const hs = $('.hm-scroll'), td = hs && hs.querySelector('.today'); // heute sichtbar machen
    if (td) hs.scrollLeft = Math.max(0, td.offsetLeft - hs.clientWidth / 2);
    $$('[data-ceqid]').forEach(b => b.onclick = () => { ui.chartEq[b.dataset.ceqid] = b.dataset.eq; render(); });
    $('#exsel').onchange = e => { ui.exSel = e.target.value; render(); };
    $$('.li').forEach(b => b.onclick = () => { ui.exSel = b.dataset.id; render(); scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* Trainingskalender im GitHub-Stil: Spalte = Woche, Zeile = Wochentag, Farbe = Anteil der Übungen erledigt */
  function heatmap() {
    // Ein ganzes Jahr (53 Wochen): ab Trainingsstart, nach dem ersten Jahr immer die letzten 12 Monate
    const n = 53, cw = E.currentWeek(), first = Math.max(1, cw - 52), t = E.today().getTime();
    const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], TD = E.trainingDays();
    let cells = '', months = '', lastMonth = -1, lastYear = -1;
    for (let w = first; w < first + n; w++) {
      const col = w - first + 1;
      const thu = new Date(E.weekStart(w).getTime() + 3 * 864e5), m = thu.getMonth(), y = thu.getFullYear(); // Monat der Woche = Monat ihres Donnerstags
      const label = m !== lastMonth ? thu.toLocaleDateString('de-DE', { month: 'short' }).replace('.', '') + (y !== lastYear && lastYear !== -1 ? ' ' + String(y).slice(2) : '') : '';
      months += `<span>${label}</span>`;
      lastMonth = m; lastYear = y;
      for (let i = 0; i < 7; i++) {
        const date = new Date(E.weekStart(w).getTime() + i * 864e5), info = TD.get(E.ymd(date));
        const isToday = date.getTime() === t, future = date.getTime() > t;
        const c = info ? info.count : 0, lvl = !c ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : c <= 6 ? 3 : 4;
        const tipTxt = `${WD[i]} ${E.dShort(date)}<br><b>${info ? 'Training · ' + c + ' Übung' + (c === 1 ? '' : 'en') + ' (Tag ' + [...info.days].join(' + ') + ')' : future ? '–' : 'kein Training'}</b>`;
        cells += `<i class="hm-cell l${lvl}${future && !info ? ' future' : ''}${isToday ? ' today' : ''}" style="grid-column:${col};grid-row:${i + 1}" data-tip="${tipTxt}"></i>`;
      }
    }
    return `<section class="card" style="margin-bottom:12px">
      <div class="ex-top"><h2>Trainingskalender</h2><span class="small muted" style="text-align:right">${TD.size} Trainings · diese Woche ${E.sessionsInWeek(cw)}</span></div>
      <div class="hm-scroll"><div class="hm" style="--weeks:${n}">
        <div class="hm-months">${months}</div>
        <div class="hm-days"><span>Mo</span><span></span><span>Mi</span><span></span><span>Fr</span><span></span><span>So</span></div>
        <div class="hm-grid" role="img" aria-label="Trainingskalender: ${TD.size} Trainingstage">${cells}</div>
      </div></div>
      <div class="hm-legend"><span>Weniger</span><i class="hm-cell l0"></i><i class="hm-cell l1"></i><i class="hm-cell l2"></i><i class="hm-cell l3"></i><i class="hm-cell l4"></i><span>Mehr</span><span class="muted" style="margin-left:auto">Farbe = Übungen an dem Tag</span></div>
    </section>`;
  }

  /* ---------------- Körper ---------------- */
  function koerper() {
    const S = E.summary(), B = E.state.body, n = Math.max(13, E.maxWeek()), bw = ui.bodyWeek, cur = B[bw] || {};
    const kgs = Array.from({ length: n }, (_, i) => B[i + 1] && B[i + 1].kg != null ? B[i + 1].kg : null);
    const waists = Array.from({ length: n }, (_, i) => B[i + 1] && B[i + 1].waist ? B[i + 1].waist : null);
    const fw = S.kgFirstWeek;
    const band = kgs.map((_, i) => fw && i + 1 >= fw ? { lo: S.kgFirst + 0.25 * (i + 1 - fw), hi: S.kgFirst + 0.5 * (i + 1 - fw) } : null);
    const labels = Array.from({ length: n }, (_, i) => E.dShort(E.bodyDate(i + 1)));
    const perWeek = S.kgWeek && fw && S.kgWeek > fw ? (S.kgNow - S.kgFirst) / (S.kgWeek - fw) : null;
    const waistDue = (bw - 1) % 2 === 0, photoDue = (bw - 1) % 4 === 0;
    $('#main').innerHTML = `
    <div class="head"><div><div class="eyebrow">Ziel: +0,25–0,5 kg pro Woche</div><h1>Kör<em>per</em></h1></div>${themeBtn}</div>
    <div class="stats">
      <div class="card stat"><div class="eyebrow">Aktuell</div><div class="num accent">${E.fmt(S.kgNow, 1)} kg</div><div class="sub">${S.kgWeek ? E.dShort(E.bodyDate(S.kgWeek)) : ''}, morgens nüchtern</div></div>
      <div class="card stat"><div class="eyebrow">Pro Woche</div><div class="num">${perWeek == null ? '–' : (perWeek >= 0 ? '+' : '') + E.fmt(perWeek, 2)}</div><div class="sub">kg im Schnitt seit Start (Ziel 0,25–0,5)</div></div>
      <div class="card stat"><div class="eyebrow">Bauch</div><div class="num">${S.waistNow ? E.fmt(S.waistNow, 1) + ' cm' : '–'}</div><div class="sub">alle 2 Wochen messen</div></div>
    </div>
    <div class="grid two">
      <section class="card"><h2>Gewicht</h2><p class="small muted" style="margin:6px 0 0">Grüner Bereich = Zielkorridor für sauberen Aufbau</p><div class="chartbox" id="kgchart"></div>
        ${perWeek != null && perWeek > 0.5 ? '<p class="small muted">Gerade über dem Ziel. Am Anfang ist das oft Wasser durch Kreatin und mehr Essen. Entscheidend ist der Trend über 2–3 Wochen.</p>' : ''}</section>
      <section class="card"><h2>Eintragen</h2>
        <div class="weekbar" style="margin-top:10px">
          <button class="iconbtn" data-act="bprev" aria-label="Vorherige Woche" ${bw <= 1 ? 'disabled' : ''}>${ico.left}</button>
          <div class="lbl">${E.bodyDate(bw).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })}<small>Woche ${bw}${bw === E.currentWeek() ? ' · diese Woche' : ''}</small></div>
          <button class="iconbtn" data-act="bnext" aria-label="Nächste Woche">${ico.right}</button></div>
        <form class="log" id="bodyform" autocomplete="off">
          <div class="field"><label for="bkg">Gewicht (kg)</label><input id="bkg" inputmode="decimal" value="${cur.kg != null ? E.fmt(cur.kg, 1) : ''}" placeholder="${S.kgNow ? E.fmt(S.kgNow, 1) : 'kg'}"></div>
          <div class="field"><label for="bw">Bauch (cm)${waistDue ? ' · fällig' : ''}</label><input id="bw" inputmode="decimal" value="${cur.waist ? E.fmt(cur.waist, 1) : ''}" placeholder="${waistDue ? 'messen' : 'optional'}"></div>
          <button class="btn" type="submit">Sichern</button></form>
        <label class="check"><input type="checkbox" id="bphoto" ${cur.photo ? 'checked' : ''}> Foto gemacht${photoDue ? ' <span class="small muted">(Fotowoche)</span>' : ''}</label>
        <div id="waistbox" ${waists.filter(Boolean).length > 1 ? '' : 'hidden'}><h2 style="margin-top:18px">Bauchumfang</h2><div class="chartbox" id="waistchart" style="min-height:160px"></div></div>
        <p class="small muted" style="margin-top:14px">Gewicht jede Woche morgens nüchtern · Bauch auf Höhe Bauchnabel · Foto alle 4 Wochen, gleiches Licht und gleiche Pose.</p>
      </section>
    </div>`;
    C.line($('#kgchart'), { labels, values: kgs, band, h: 220, minSpan: 3, aria: 'Körpergewicht', fmtY: v => E.fmt(v, 1) + ' kg',
      tipLabel: i => `${labels[i]}<br><b>${E.fmt(kgs[i], 1)} kg</b>${waists[i] ? ' · Bauch ' + E.fmt(waists[i], 1) + ' cm' : ''}` });
    if (waists.filter(Boolean).length > 1) C.line($('#waistchart'), { labels, values: waists, h: 160, minSpan: 4, aria: 'Bauchumfang', fmtY: v => E.fmt(v, 1) + ' cm' });
    $('#bodyform').onsubmit = e => {
      e.preventDefault();
      E.setBody(bw, { kg: E.num($('#bkg').value), waist: E.num($('#bw').value) });
      toast('Körperwerte gespeichert'); render();
    };
    $('#bphoto').onchange = e => { E.setBody(bw, { photo: e.target.checked || null }); toast(e.target.checked ? 'Foto abgehakt' : 'Foto zurückgesetzt'); };
  }

  /* ---------------- Plan & Daten ---------------- */
  function plan() {
    const rh = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], map = [1, 2, 3, 0, 4, 5, 0];
    const upd = new Date(E.state.updatedAt);
    $('#main').innerHTML = `
    <div class="head"><div><div class="eyebrow">5 Tage pro Woche</div><h1>Dein <em>Plan</em></h1></div>${themeBtn}</div>
    <section class="card" style="margin-bottom:12px"><h2>Wochenrhythmus</h2>
      <div class="rhythm">${rh.map((d, i) => `<div class="${map[i] ? 'on' : ''}">${d}<b>${map[i] ? 'T' + map[i] : '–'}</b></div>`).join('')}</div></section>
    ${E.upcomingChanges().map(c => `<section class="card upcoming" style="margin-bottom:12px"><div class="eyebrow" style="color:var(--accent)">Neu ab Woche ${c.from} · Mo ${E.dShort(E.weekStart(c.from))}</div><h3 style="margin-top:6px">Tag ${c.day} · ${esc(c.name)} <span class="small muted" style="text-transform:none">statt ${esc(E.dayName(c.day))}</span></h3><ul class="plan-list">${c.items.map(E.exById).filter(Boolean).map(e => `<li>${Muscles.figure(e.id, 60)}<span><b>${esc(e.name)}</b> <span class="small muted">${E.range(e).join('–')}</span><br><span class="mus">${Muscles.primary(e.id)}</span></span></li>`).join('')}</ul></section>`).join('')}
    <div class="grid three plan">${E.state.days.map(d => `<section class="card"><h3>Tag ${d.day} · ${esc(E.dayName(d.day))}</h3><ul class="plan-list">${E.dayItems(d.day).map(e => `<li>${Muscles.figure(e.id, 60)}<span><b>${esc(e.name)}</b> <span class="small muted">${E.range(e).join('–')}</span><br><span class="mus">${Muscles.primary(e.id)}</span></span></li>`).join('')}</ul></section>`).join('')}
      <section class="card"><h3>Steigerung</h3><p class="small" style="margin:0">2–3 Sätze, 1–2 Wdh. im Tank. Grundübungen 6–10 Wdh., kleine 8–12. Wenn die Obergrenze in den ersten 2 Sätzen sauber klappt, zeigt die App „Gewicht erhöhen“. Wie viel, entscheidest du. Immer dieselbe Maschine nutzen.</p></section>
    </div>
    <section class="card" style="margin-top:12px"><h2>Deine Daten</h2>
      <p class="small muted" style="margin:6px 0 0">Gespeichert auf diesem Gerät · zuletzt geändert ${upd.toLocaleDateString('de-DE')} ${upd.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}<br>Sync zwischen iPhone und Desktop: kommt mit Supabase.</p>
      <div class="actions">
        <button class="btn ghost" data-act="export">Backup speichern</button>
        <button class="btn ghost" data-act="import">Backup laden</button>
      </div>
      <div class="actions"><button class="btn danger" data-act="reset">Alles auf Startdaten zurücksetzen</button></div>
      <p class="small muted" id="resetconfirm" hidden>Nochmal tippen zum Bestätigen. Alle Einträge auf diesem Gerät werden ersetzt.</p>
    </section>`;
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(E.state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'eisen-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Backup gespeichert');
  }
  $('#importfile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { E.replace(JSON.parse(await f.text())); toast('Backup geladen'); render(); } catch (err) { toast('Datei konnte nicht gelesen werden'); }
    e.target.value = '';
  };

  function installHint() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    let dismissed = false; try { dismissed = localStorage.getItem('eisen-hint') === '1'; } catch (e) {}
    if (standalone || !ios || dismissed) return '';
    return `<div class="install"><span>Als App installieren: unten auf <b>Teilen</b> tippen, dann <b>Zum Home-Bildschirm</b>.</span><button class="linkbtn" data-act="hint" aria-label="Hinweis ausblenden">OK</button></div>`;
  }

  /* ---------------- Aktionen ---------------- */
  let resetArmed = false;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'theme') { const r = document.documentElement, t = getComputedStyle(r).colorScheme.includes('dark') ? 'light' : 'dark'; r.dataset.theme = t; try { localStorage.setItem('eisen-theme', t); } catch (er) {} }
    if (a === 'wprev') { ui.week = Math.max(1, ui.week - 1); render(); }
    if (a === 'wnext') { ui.week++; render(); }
    if (a === 'bprev') { ui.bodyWeek = Math.max(1, ui.bodyWeek - 1); render(); }
    if (a === 'bnext') { ui.bodyWeek++; render(); }
    if (a === 'export') exportData();
    if (a === 'import') $('#importfile').click();
    if (a === 'hint') { try { localStorage.setItem('eisen-hint', '1'); } catch (er) {} render(); }
    if (a === 'reset') {
      if (!resetArmed) { resetArmed = true; $('#resetconfirm').hidden = false; b.textContent = 'Ja, zurücksetzen'; return; }
      resetArmed = false; E.replace(E.seed()); toast('Auf Startdaten zurückgesetzt'); render();
    }
  });
  $$('.tab').forEach(t => t.onclick = () => go(t.dataset.v));
  addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS.includes(v) && v !== ui.view) { ui.view = v; render(); } });
  render();
})();
