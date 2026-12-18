/* Eisen – kleine SVG-Diagramme ohne Bibliothek. Farben kommen aus CSS (.gl-*). */
(function () {
  const fmt = (n, d = 1) => n.toLocaleString(LOCALE, { maximumFractionDigits: d });
  let tipEl;
  function tip(x, y, html) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'gl-tip'; tipEl.setAttribute('role', 'status'); document.body.appendChild(tipEl); }
    if (html == null) { tipEl.hidden = true; return; }
    tipEl.innerHTML = html; tipEl.hidden = false;
    const r = tipEl.getBoundingClientRect();
    tipEl.style.left = Math.min(Math.max(8, x - r.width / 2), innerWidth - r.width - 8) + 'px';
    tipEl.style.top = Math.max(8, y - r.height - 12) + 'px';
  }
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.gl-hit')) tip(0, 0, null); });
  addEventListener('scroll', () => tip(0, 0, null), { passive: true });

  function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw))); const f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }

  /* o = { labels, values:[num|null], band:[{lo,hi}], h, minSpan, fmtY, tipLabel(i), aria } */
  function line(el, o) {
    const draw = () => {
      const W = Math.max(260, el.clientWidth), H = o.h || 200, m = { l: 40, r: 22, t: 20, b: 26 };
      const n = o.labels.length;
      const all = o.values.filter(v => v != null).concat((o.band || []).filter(Boolean).flatMap(b => [b.lo, b.hi]));
      if (!all.length) { el.innerHTML = '<p class="empty">' + T('Noch keine Einträge') + '</p>'; return; }
      let lo = Math.min(...all), hi = Math.max(...all);
      const span = Math.max(hi - lo, o.minSpan || 4), mid = (lo + hi) / 2;
      lo = mid - span * 0.62; hi = mid + span * 0.62;
      const step = niceStep((hi - lo) / 4); lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
      const X = i => m.l + (n === 1 ? (W - m.l - m.r) / 2 : i * (W - m.l - m.r) / (n - 1));
      const Y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
      let s = `<svg class="gl-chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria || 'Verlauf'}">`;
      for (let v = lo; v <= hi + 1e-9; v += step) s += `<line class="gl-grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="gl-axis" x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
      const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor((W - m.l - m.r) / 44))));
      o.labels.forEach((l, i) => { if (i % every === 0 || i === n - 1) s += `<text class="gl-axis" x="${X(i)}" y="${H - 6}" text-anchor="middle">${l}</text>`; });
      if (o.band) {
        const b = o.band.map((v, i) => v ? [i, v] : null).filter(Boolean);
        if (b.length) s += `<path class="gl-band" d="M${b.map(([i, v]) => X(i) + ',' + Y(v.hi)).join('L')}L${b.slice().reverse().map(([i, v]) => X(i) + ',' + Y(v.lo)).join('L')}Z"/>`;
      }
      const pts = o.values.map((v, i) => v == null ? null : [X(i), Y(v), i, v]).filter(Boolean);
      if (pts.length > 1) s += `<path class="gl-line" d="M${pts.map(p => p[0] + ',' + p[1]).join('L')}"/>`;
      pts.forEach((p, k) => { s += `<circle class="gl-dot${k === pts.length - 1 ? ' gl-last' : ''}" cx="${p[0]}" cy="${p[1]}" r="${k === pts.length - 1 ? 5.5 : 4.5}"/>`; });
      const p = pts[pts.length - 1];
      if (p) s += `<text class="gl-val" x="${p[0]}" y="${p[1] - 12}" text-anchor="${p[0] > W - 70 ? 'end' : p[0] < m.l + 30 ? 'start' : 'middle'}">${(o.fmtY || fmt)(p[3])}</text>`;
      pts.forEach(q => { s += `<circle class="gl-hit" data-i="${q[2]}" cx="${q[0]}" cy="${q[1]}" r="18" fill="transparent"/>`; });
      el.innerHTML = s + '</svg>';
      el.querySelectorAll('.gl-hit').forEach(c => {
        const show = () => { const i = +c.dataset.i, b = c.getBoundingClientRect(); tip(b.left + b.width / 2, b.top + 6, o.tipLabel ? o.tipLabel(i) : fmt(o.values[i])); };
        c.addEventListener('pointerenter', show); c.addEventListener('pointerdown', show);
        c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') tip(0, 0, null); });
      });
    };
    el._draw = draw; draw();
    if (!el._ro) { let w = el.clientWidth; el._ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; el._draw(); } }); el._ro.observe(el); }
  }

  function spark(values, w = 72, h = 26) {
    const pts = values.map((v, i) => v == null ? null : [i, v]).filter(Boolean);
    if (pts.length < 2) return `<svg class="gl-spark" width="${w}" height="${h}" aria-hidden="true">${pts.length ? `<circle class="gl-dot gl-last" cx="${w / 2}" cy="${h / 2}" r="3"/>` : `<line class="gl-grid" x1="0" x2="${w}" y1="${h / 2}" y2="${h / 2}"/>`}</svg>`;
    const vs = pts.map(p => p[1]), lo = Math.min(...vs), sp = (Math.max(...vs) - lo) || 1, i0 = pts[0][0], i1 = pts[pts.length - 1][0];
    const X = i => 3 + (i - i0) / (i1 - i0) * (w - 6), Y = v => h - 4 - (v - lo) / sp * (h - 8);
    return `<svg class="gl-spark" width="${w}" height="${h}" aria-hidden="true"><path class="gl-line" d="M${pts.map(p => X(p[0]) + ',' + Y(p[1])).join('L')}"/><circle class="gl-dot gl-last" cx="${X(i1)}" cy="${Y(pts[pts.length - 1][1])}" r="3"/></svg>`;
  }

  window.Charts = { line, spark, tip };
})();
