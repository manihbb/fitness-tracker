/* Fitness-Tracker – kleine Menschfigur (vorne + hinten), trainierte Muskeln rot.
   p = Hauptmuskel (kräftig rot), s = mitarbeitend (hellrot). */
(function () {
  const NAMES = {
    chest: 'Brust', fdelt: 'Schulter vorn', sdelt: 'Schulter seitlich', rdelt: 'Schulter hinten',
    biceps: 'Bizeps', triceps: 'Trizeps', forearm: 'Unterarm', abs: 'Bauch',
    lats: 'Latissimus', upperback: 'oberer Rücken', lowerback: 'unterer Rücken',
    glutes: 'Po', quads: 'Oberschenkel vorn', hams: 'Oberschenkel hinten', calves: 'Waden'
  };
  const MAP = {
    'brustpresse': { p: ['chest'], s: ['fdelt', 'triceps'] },
    'schraege-brustpresse': { p: ['chest'], s: ['fdelt', 'triceps'] },
    'schulterdruecken': { p: ['fdelt', 'sdelt'], s: ['triceps', 'upperback'] },
    'seitheben': { p: ['sdelt'], s: ['fdelt', 'upperback'] },
    'trizepsdruecken': { p: ['triceps'], s: [] },
    'trizeps-ueber-kopf': { p: ['triceps'], s: [] },
    'latziehen': { p: ['lats'], s: ['biceps', 'rdelt', 'upperback'] },
    'rudern': { p: ['upperback', 'lats'], s: ['rdelt', 'biceps'] },
    'butterfly-reverse': { p: ['rdelt'], s: ['upperback'] },
    'rueckenstrecker': { p: ['lowerback'], s: ['glutes', 'hams'] },
    'bizepscurls': { p: ['biceps'], s: ['forearm'] },
    'hammercurls': { p: ['biceps', 'forearm'], s: [] },
    'scottcurls': { p: ['biceps'], s: ['forearm'] },
    'beinpresse': { p: ['quads', 'glutes'], s: ['hams'] },
    'beinstrecker': { p: ['quads'], s: [] },
    'beinbeuger': { p: ['hams'], s: ['calves'] },
    'wadenheben': { p: ['calves'], s: [] },
    'crunches': { p: ['abs'], s: [] },
    'butterfly': { p: ['chest'], s: ['fdelt'] },
    'dips': { p: ['chest', 'triceps'], s: ['fdelt'] },
    'beinheben': { p: ['abs'], s: ['forearm'] }
  };

  // Grundform (Silhouette), für vorne und hinten gleich
  const BASE = `<circle cx="50" cy="15" r="10"/><rect x="45" y="23" width="10" height="9" rx="2"/>
    <path d="M30 36Q50 30 70 36L72 60Q66 92 64 100L36 100Q34 92 28 60Z"/>
    <rect x="18" y="38" width="12" height="36" rx="6"/><rect x="70" y="38" width="12" height="36" rx="6"/>
    <rect x="14" y="71" width="10" height="33" rx="5"/><rect x="76" y="71" width="10" height="33" rx="5"/>
    <circle cx="19" cy="108" r="4"/><circle cx="81" cy="108" r="4"/>
    <path d="M36 98L64 98L62 112L50 116L38 112Z"/>
    <rect x="35" y="108" width="13" height="44" rx="6"/><rect x="52" y="108" width="13" height="44" rx="6"/>
    <rect x="36" y="150" width="10" height="34" rx="5"/><rect x="54" y="150" width="10" height="34" rx="5"/>
    <ellipse cx="41" cy="186" rx="6" ry="3"/><ellipse cx="59" cy="186" rx="6" ry="3"/>`;
  // Muskeln: [Schlüssel, Form]; "delt" vorne = fdelt/sdelt, hinten = rdelt/sdelt
  const FRONT = [
    ['fdelt sdelt', '<ellipse cx="28" cy="42" rx="7" ry="7"/><ellipse cx="72" cy="42" rx="7" ry="7"/>'],
    ['chest', '<path d="M49 40L35 40Q31 46 34 54Q42 59 49 56Z"/><path d="M51 40L65 40Q69 46 66 54Q58 59 51 56Z"/>'],
    ['biceps', '<ellipse cx="24" cy="58" rx="5" ry="10"/><ellipse cx="76" cy="58" rx="5" ry="10"/>'],
    ['forearm', '<ellipse cx="19" cy="87" rx="4.5" ry="12"/><ellipse cx="81" cy="87" rx="4.5" ry="12"/>'],
    ['abs', '<rect x="43" y="60" width="14" height="32" rx="4"/><ellipse cx="37" cy="77" rx="3.5" ry="10"/><ellipse cx="63" cy="77" rx="3.5" ry="10"/>'],
    ['quads', '<ellipse cx="41.5" cy="128" rx="6" ry="18"/><ellipse cx="58.5" cy="128" rx="6" ry="18"/>'],
    ['calves', '<ellipse cx="41" cy="165" rx="4" ry="12"/><ellipse cx="59" cy="165" rx="4" ry="12"/>']
  ];
  const BACK = [
    ['upperback', '<path d="M40 34L50 28L60 34L57 50L50 56L43 50Z"/>'],
    ['rdelt sdelt', '<ellipse cx="28" cy="42" rx="7" ry="7"/><ellipse cx="72" cy="42" rx="7" ry="7"/>'],
    ['lats', '<path d="M37 46Q31 58 38 78L47 74L46 56Z"/><path d="M63 46Q69 58 62 78L53 74L54 56Z"/>'],
    ['lowerback', '<rect x="44" y="76" width="12" height="18" rx="4"/>'],
    ['triceps', '<ellipse cx="24" cy="58" rx="5" ry="10"/><ellipse cx="76" cy="58" rx="5" ry="10"/>'],
    ['forearm', '<ellipse cx="19" cy="87" rx="4.5" ry="12"/><ellipse cx="81" cy="87" rx="4.5" ry="12"/>'],
    ['glutes', '<ellipse cx="44" cy="106" rx="7" ry="7"/><ellipse cx="56" cy="106" rx="7" ry="7"/>'],
    ['hams', '<ellipse cx="41.5" cy="130" rx="6" ry="17"/><ellipse cx="58.5" cy="130" rx="6" ry="17"/>'],
    ['calves', '<ellipse cx="41" cy="162" rx="5" ry="12"/><ellipse cx="59" cy="162" rx="5" ry="12"/>']
  ];

  function level(keys, m) {
    const ks = keys.split(' ');
    if (ks.some(k => m.p.includes(k))) return 'p';
    if (ks.some(k => m.s.includes(k))) return 's';
    return '';
  }
  const view = (parts, m, dx) => `<g transform="translate(${dx} 0)"><g class="mf-base">${BASE}</g>${parts.map(([k, shape]) => `<g class="mf-m ${level(k, m)}">${shape}</g>`).join('')}</g>`;

  // Links Vorderseite, rechts Rückseite
  function figure(id, size = 84) {
    const m = MAP[id] || { p: [], s: [] };
    const names = muscles(id);
    return `<svg class="mfig" viewBox="-2 2 204 190" width="${size}" height="${Math.round(size * 190 / 204)}" role="img" aria-label="${T('Trainierte Muskeln')}: ${names || T('keine Angabe')}"><title>${names}</title>${view(FRONT, m, 0)}${view(BACK, m, 100)}</svg>`;
  }
  function muscles(id) { const m = MAP[id]; return m ? m.p.concat(m.s).map(k => T(NAMES[k])).join(', ') : ''; }
  function primary(id) { const m = MAP[id]; return m ? m.p.map(k => T(NAMES[k])).join(' · ') : ''; }
  function secondary(id) { const m = MAP[id]; return m ? m.s.map(k => T(NAMES[k])).join(' · ') : ''; }

  window.Muscles = { figure, muscles, primary, secondary, MAP };
})();
