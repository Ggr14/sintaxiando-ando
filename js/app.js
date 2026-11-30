/* Aplicación: barra lateral por parcial, navegación por hash, lecciones, trabajos prácticos, parciales resueltos,
   cuestionarios con repaso de falladas, tarjetas de memoria, glosario, buscador, plan de estudio y progreso en localStorage. */
(function () {
  'use strict';
  const NEW = window.NEW, LABS = window.LABS;
  const main = document.getElementById('app');
  const side = document.getElementById('side');
  const esc = NEW.esc;

  const PARC = {
    p1: { name: 'Primer parcial', short: '1.er parcial', blurb: 'Lingüística matemática (alfabetos, palabras y lenguajes), gramáticas y jerarquía de Chomsky, proceso de compilación, expresiones regulares y autómatas finitos.', secs: ['lenguajes', 'compilacion', 'regulares', 'automatas'] },
    p2: { name: 'Segundo parcial', short: '2.º parcial', blurb: 'Gramáticas libres de contexto, árboles de derivación, formas normales, autómatas con pila y máquina de Turing.', secs: ['gic', 'pila', 'turing'] }
  };
  const SECS = {
    lenguajes: { p: 'p1', name: 'Lenguajes y gramáticas', long: 'Unidad 1', glyph: 'Σ*', blurb: 'Alfabetos, palabras y lenguajes, operaciones, gramáticas formales y jerarquía de Chomsky.' },
    compilacion: { p: 'p1', name: 'Proceso de compilación', long: 'Unidad 1', glyph: '&lt;/&gt;', blurb: 'Análisis léxico, sintáctico y semántico, síntesis, y los niveles de error de un lenguaje.' },
    regulares: { p: 'p1', name: 'Gramáticas y expresiones regulares', long: 'Unidad 2', glyph: 'ER', blurb: 'Gramáticas regulares, expresiones regulares y la equivalencia entre ambas.' },
    automatas: { p: 'p1', name: 'Autómatas finitos', long: 'Unidad 2', glyph: 'AF', blurb: 'MEF, AFD, AFND y AF-λ; construcción del AFD equivalente, operaciones y minimización.' },
    gic: { p: 'p2', name: 'Gramáticas libres de contexto', long: 'Unidad 3', glyph: 'GIC', blurb: 'Diseño de GIC, árboles de derivación, ambigüedad, BNF, formas normales de Chomsky y Greibach.' },
    pila: { p: 'p2', name: 'Autómatas con pila', long: 'Unidad 3', glyph: 'AP', blurb: 'Autómatas con pila, lenguajes libres de contexto y sus propiedades.' },
    turing: { p: 'p2', name: 'Máquina de Turing', long: 'Unidad 4', glyph: 'MT', blurb: 'Máquinas de Turing, lenguajes recursivos y lo que se puede (y no) computar.' }
  };
  const ORDER = Object.keys(SECS);
  const lessons = NEW.lessons.slice().sort((a, b) => (a.sec === b.sec ? a.n - b.n : ORDER.indexOf(a.sec) - ORDER.indexOf(b.sec)));
  const byId = Object.fromEntries(lessons.map(l => [l.id, l]));
  const ofSec = s => lessons.filter(l => l.sec === s);
  const ofParc = p => lessons.filter(l => SECS[l.sec].p === p);
  const allQ = ls => ls.flatMap(l => (l.quiz || []).map((q, i) => ({ qid: l.id + ':' + i, q, lesson: l })));
  const QZL = (NEW.cuestionarios || []).map(z => ({ id: 'qz' + z.n, qz: true, n: z.n, sec: z.sec, title: 'Quiz ' + z.n + ' · ' + z.title, short: z.title, quiz: z.qs }));
  const qzById = Object.fromEntries(QZL.map(z => [z.id, z]));
  const qzOfParc = p => QZL.filter(z => SECS[z.sec] && SECS[z.sec].p === p);
  const qById = Object.fromEntries(allQ(lessons.concat(QZL)).map(x => [x.qid, x]));
  const GLOS = (NEW.glossary || []).filter(g => byId[g.l]).map(g => Object.assign({ key: g.s + '|' + g.t }, g));
  const TPS = NEW.tps.slice().sort((a, b) => a.n - b.n);
  const tpById = Object.fromEntries(TPS.map(t => [t.id, t]));
  const tpOf = p => TPS.filter(t => SECS[t.sec].p === p);
  const EXS = NEW.examenes.slice().sort((a, b) => (a.orden || 0) - (b.orden || 0) || String(b.fecha).localeCompare(String(a.fecha)));
  const exById = Object.fromEntries(EXS.map(e => [e.id, e]));
  const exOf = p => EXS.filter(e => e.parc === p);
  const EX_TIPO = { parcial: 'Parcial práctico', recup: 'Recuperatorio', final: 'Final', modelo: 'Modelo de parcial' };

  // ---------- Progreso ----------
  const KEY = 'sintaxiando-v1';
  const fresh = () => ({ read: {}, best: {}, fail: {}, seen: {}, cards: {}, dates: {}, open: {}, tp: {}, ex: {}, last: null });
  let store = fresh();
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* sin almacenamiento */ }
  for (const k of Object.keys(fresh())) if (store[k] === undefined) store[k] = fresh()[k];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* idem */ } };
  const failedIn = ls => { const ids = new Set(ls.map(l => l.id)); return Object.keys(store.fail).filter(q => qById[q] && ids.has(qById[q].lesson.id)); };

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const bar = (v, label) => '<div class="bar" role="progressbar" aria-valuenow="' + v + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + label + '"><i style="width:' + v + '%"></i></div>';
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const tpDone = t => t.problemas.filter((_, i) => store.tp[t.id + ':' + i]).length;
  function stats(ls) {
    const qs = allQ(ls);
    return { lessons: ls.length, read: ls.filter(l => store.read[l.id]).length, qs: qs.length, ok: qs.filter(x => store.seen[x.qid] && !store.fail[x.qid]).length, fail: qs.filter(x => store.fail[x.qid]).length };
  }
  function donut(v, label, cls) {
    const r = 34, c = 2 * Math.PI * r;
    return '<svg class="donut ' + (cls || '') + '" viewBox="0 0 84 84" role="img" aria-label="' + label + ': ' + v + ' %"><circle cx="42" cy="42" r="' + r + '" class="d-bg"/>' + (v ? '<circle cx="42" cy="42" r="' + r + '" class="d-fg" stroke-dasharray="' + (c * v / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 42 42)"/>' : '') + '<text x="42" y="47">' + v + '%</text></svg>';
  }
  function daysTo(d) {
    if (!d) return null;
    const t = new Date(d + 'T00:00:00'), now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.round((t - now) / 86400000);
  }
  const countdown = p => {
    const n = daysTo(store.dates[p]);
    const que = 'el parcial';
    if (n === null) return '<a class="cd none" href="#/plan">Cargá la fecha</a>';
    if (n < 0) return '<span class="cd past">' + 'El parcial ya pasó' + '</span>';
    return '<span class="cd' + (n <= 7 ? ' soon' : '') + '" title="Días para ' + que + '"><b>' + (n === 0 ? '¡Hoy!' : n) + '</b>' + (n === 0 ? '' : n === 1 ? ' día' : ' días') + '</span>';
  };

  // ---------- Barra lateral ----------
  const ICO = { home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    sim: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/>', chk: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', cards: '<rect x="3" y="7" width="14" height="12" rx="2"/><path d="M7 7V5a2 2 0 012-2h10a2 2 0 012 2v9a2 2 0 01-2 2h-2"/>',
    tp: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>', pra: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', qz: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.2M12 17v.1"/>', sig: '<path d="M18 5H7l6 7-6 7h11"/>', aa: '<path d="M3 18l5-12 5 12M5 14h6M15 18v-6a3 3 0 016 0v6M15 15h6"/>', book: '<path d="M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h10"/>', folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>' };
  const ico = n => '<svg class="si" viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>';
  let sideIdx = 0, sideTabKey = null;
  function parcOfRoute(r) {
    if (r.name === 'p1' || r.name === 'p2') return r.name;
    if (r.name === 'leccion' && byId[r.arg]) return SECS[byId[r.arg].sec].p;
    if (SECS[r.name]) return SECS[r.name].p;
    if (r.name === 'tp' && tpById[r.arg]) return SECS[tpById[r.arg].sec].p;
    if (r.name === 'examen' && exById[r.arg]) return exById[r.arg].parc;
    if ((r.name === 'tps' || r.name === 'examenes' || r.name === 'parciales') && PARC[r.arg]) return r.arg;
    if (r.name === 'quiz' && r.arg) { const m = /^sim-(p[12])$/.exec(r.arg); if (m) return m[1]; if (qzById[r.arg]) return SECS[qzById[r.arg].sec].p; if (byId[r.arg]) return SECS[byId[r.arg].sec].p; }
    return null;
  }
  function renderSide(r) {
    const scroll = side.scrollTop;
    const cur = location.hash || '#/';
    const curLesson = r.name === 'leccion' ? byId[r.arg] : null;
    const isOn = href => cur === href || (href !== '#/' && cur.indexOf(href + '/') === 0) || (href === '#/labs' && r.name === 'lab') || (href === '#/practica' && r.name === 'quiz' && !/^sim-/.test(r.arg));
    const link = (href, label, extra, cls) => '<a class="side-link' + (cls ? ' ' + cls : '') + (isOn(href) ? ' on' : '') + '" href="' + href + '"' + (isOn(href) ? ' aria-current="page"' : '') + '>' + label + (extra || '') + '</a>';
    let h = '<div class="side-search"><input type="search" id="side-q" placeholder="Buscar en la guía" aria-label="Buscar en la guía" autocomplete="off"><kbd>/</kbd></div>';
    h += link('#/', ico('home') + 'Inicio') + link('#/plan', ico('cal') + 'Plan de estudio');
    const rp = parcOfRoute(r), tab = (sideTabKey === cur && PARC[store.tab]) ? store.tab : (rp || (PARC[store.tab] ? store.tab : 'p1'));
    if (rp && sideTabKey !== cur) store.tab = rp;
    h += '<div class="side-tabs" role="tablist" aria-label="Parcial">' + Object.keys(PARC).map(p => '<button type="button" role="tab" class="' + (p === tab ? 'on' : '') + '" aria-selected="' + (p === tab) + '" data-tab="' + p + '">' + PARC[p].name + '</button>').join('') + '</div>';
    sideIdx = 0;
    {
      const p = tab, P = PARC[p];
      h += '<div class="side-parc parc-' + p + '">';
      for (const s of P.secs) {
        const S = SECS[s], ls = ofSec(s), done = ls.filter(l => store.read[l.id]).length;
        const open = store.open[s] !== undefined ? store.open[s] : false;
        const isOpen = open || (curLesson && curLesson.sec === s);
        h += secRow('sec-' + s, '#/' + s, S.name, done, ls.length, s, isOpen, ls.map(l => {
          const on = curLesson && curLesson.id === l.id;
          return '<li><a href="#/leccion/' + l.id + '" class="' + (on ? 'on' : '') + (store.read[l.id] ? ' read' : '') + '"' + (on ? ' aria-current="page"' : '') + '><span class="n">' + (store.read[l.id] ? '✓' : l.n) + '</span><span>' + l.title + '</span></a></li>';
        }).join(''), cur);
      }
      h += sideTps(p, r, cur) + sideExs(p, r, cur) + sideQz(p, r, cur);
      h += link('#/quiz/sim-' + p, ico('pen') + 'Simulacro del ' + P.short + ' [parte teórica]', '', 'side-sim') + '</div>';
    }
    const nf = Object.keys(store.fail).filter(q => qById[q]).length;
    h += '<div class="side-h">Herramientas</div>' +
      link('#/labs', ico('sim') + 'Simuladores', '<span class="badge">' + Object.keys(LABS).filter(k => !LABS[k].hidden).length + '</span>') +
      link('#/practica', ico('chk') + 'Práctica y repaso', nf ? '<span class="badge warn">' + nf + '</span>' : '') +
      link('#/tarjetas', ico('cards') + 'Tarjetas de memoria') +
      link('#/formulario', ico('sig') + 'Machete') +
      link('#/glosario', ico('aa') + 'Glosario') +
      link('#/material', ico('folder') + 'Material de estudio') +
      link('#/biblio', ico('book') + 'Bibliografía');
    side.innerHTML = h;
    side.scrollTop = scroll;
    const q = document.getElementById('side-q');
    q.onkeydown = e => { if (e.key === 'Enter' && q.value.trim()) { location.hash = '#/buscar/' + encodeURIComponent(q.value.trim()); } };
  }
  function secRow(cls, href, label, done, total, key, isOpen, listHtml, cur, icon) {
    const n = icon ? 0 : ++sideIdx, w = total ? Math.round(100 * done / total) : 0;
    return '<div class="side-sec ' + cls + (isOpen ? ' open' : '') + (done === total && total ? ' full' : '') + '"><div class="side-st"><a href="' + href + '" class="side-sn' + (cur === href ? ' on' : '') + '">' + (icon ? '<span class="sn-i" aria-hidden="true">' + ico(icon) + '</span>' : '<span class="sn-n" aria-hidden="true">' + n + '</span>') + '<span class="sn-t">' + label + '</span></a>' +
      '<button type="button" class="side-tog" data-tog="' + key + '" aria-expanded="' + !!isOpen + '" aria-label="' + (isOpen ? 'Cerrar' : 'Abrir') + ' ' + label + '"><small>' + done + '/' + total + '</small><span class="chev" aria-hidden="true"></span></button>' +
      '<span class="sn-bar" aria-hidden="true"><i style="width:' + w + '%"></i></span></div><ol class="side-ls">' + listHtml + '</ol></div>';
  }
  function sideBlock(key, cls, href, label, items, cur, isCur, icon) {
    if (!items.length) return '';
    const isOpen = isCur || !!store.open[key];
    return secRow(cls, href, label, items.filter(x => x.done).length, items.length, key, isOpen, items.map(x => '<li><a href="' + x.href + '" class="' + (x.on ? 'on' : '') + (x.done ? ' read' : '') + '"' + (x.on ? ' aria-current="page"' : '') + '><span class="n">' + (x.done ? '✓' : x.n) + '</span><span>' + x.title + '</span></a></li>').join(''), cur, icon);
  }
  function sideTps(p, r, cur) {
    const ts = tpOf(p);
    const curTp = r.name === 'tp' ? tpById[r.arg] : null;
    return sideBlock('tps-' + p, 'sec-tps', '#/tps/' + p, 'TP y laboratorios', ts.map(t => ({ href: '#/tp/' + t.id, n: t.n, title: t.title, on: curTp === t, done: tpDone(t) === t.problemas.length })), cur, !!(curTp && SECS[curTp.sec].p === p), 'tp');
  }
  function sideExs(p, r, cur) {
    const xs = exOf(p);
    const curEx = r.name === 'examen' ? exById[r.arg] : null;
    return sideBlock('ex-' + p, 'sec-examenes', '#/examenes/' + p, 'Parciales: parte práctica resuelta', xs.map((e, i) => ({ href: '#/examen/' + e.id, n: i + 1, title: e.short || e.title, on: curEx === e, done: !!store.ex[e.id] })), cur, !!(curEx && curEx.parc === p), 'pra');
  }
  side.addEventListener('click', e => {
    const tb = e.target.closest('[data-tab]');
    if (tb) { store.tab = tb.dataset.tab; sideTabKey = location.hash || '#/'; save(); renderSide(route()); return; }
    const t = e.target.closest('[data-tog]');
    if (t) {
      const s = t.dataset.tog, el = t.closest('.side-sec');
      const now = !el.classList.contains('open');
      store.open[s] = now;
      save();
      el.classList.toggle('open', now);
      t.setAttribute('aria-expanded', String(now));
      return;
    }
    if (e.target.closest('a')) document.body.classList.remove('side-open');
  });
  document.getElementById('menu-btn').onclick = () => document.body.classList.toggle('side-open');
  document.getElementById('bn-menu').onclick = () => document.body.classList.toggle('side-open');
  document.getElementById('side-shade').onclick = () => document.body.classList.remove('side-open');

  // ---------- Vistas ----------
  const page = (over, title, lead, body) => '<header class="page-head"><p class="over">' + over + '</p><h1>' + title + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') + '</header>' + body;
  const notFound = () => '<header class="page-head"><h1>No encontré esa página</h1><p class="lead"><a href="#/">Volver al inicio</a></p></header>';
  const nLabs = () => Object.keys(LABS).filter(k => !LABS[k].hidden).length;
  const nProb = () => TPS.reduce((a, t) => a + t.problemas.length, 0);

  // Dibujos de ejemplo para la tarjeta del entorno de autómatas en el inicio
  function featSvg(k) {
    const nodes = [[80, 0], [260, 1], [440, 2]];
    const E = { af: [['M106 80h108', 'a', 160, 70], ['M286 80h108', 'b', 340, 70], ['M95 54C80 0 135 0 120 54', 'b', 108, 8], ['M260 54C245 0 300 0 285 54', 'a', 272, 8]],
      ap: [['M106 80h108', 'b,A,λ', 160, 70], ['M286 80h108', 'λ,Z,Z', 340, 70], ['M95 54C80 0 135 0 120 54', 'a,Z,AZ', 108, 8], ['M260 54C245 0 300 0 285 54', 'b,A,λ', 272, 8]],
      mt: [['M106 80h108', '0/1,D', 160, 70], ['M286 80h108', '_/_,N', 340, 70], ['M95 54C80 0 135 0 120 54', '1/0,D', 108, 8], ['M260 54C245 0 300 0 285 54', '1/1,D', 272, 8]] }[k];
    return '<svg class="fsvg" viewBox="0 -10 520 150" aria-hidden="true"><defs><marker id="fm' + k + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5 0 10z" fill="currentColor"/></marker></defs>' +
      '<g class="fe" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#fm' + k + ')"><path d="M20 80h40"/>' + E.map(e => '<path d="' + e[0] + '"/>').join('') + '</g>' +
      '<g class="fl">' + E.map(e => '<text x="' + e[2] + '" y="' + e[3] + '">' + e[1] + '</text>').join('') + '</g>' +
      nodes.map(n => '<g class="fn"><circle cx="' + n[0] + '" cy="80" r="26"/>' + (n[1] === 2 ? '<circle cx="' + n[0] + '" cy="80" r="21"/>' : '') + '<text x="' + n[0] + '" y="85">q' + n[1] + '</text></g>').join('') + '</svg>';
  }
  function featCard() {
    const M = [['Autómata finito', 'af', 'Dibujá un AFD, AFND o AF-λ', ['Probá cadenas y mirá el recorrido.', 'Pasá de AFND a AFD y minimizá.', 'Obtené la expresión regular.']],
      ['Autómata de pila', 'ap', 'Armá un autómata con pila', ['Se ve la pila en cada paso.', 'Aceptación por estado final o pila vacía.', 'AP a partir de una gramática.']],
      ['Máquina de Turing', 'mt', 'Programá una máquina de Turing', ['Una o varias cintas, a la vista.', 'Ejemplos de los TP ya cargados.', 'Ejecutá paso a paso o de corrido.']]];
    return '<section class="feat" aria-label="Entorno de autómatas"><div class="feat-tabs" role="tablist">' + M.map((m, i) => '<button type="button" role="tab" data-ft="' + i + '" class="' + (i ? '' : 'on') + '" aria-selected="' + !i + '">' + m[0] + '</button>').join('') + '</div>' +
      M.map((m, i) => '<div class="feat-body' + (i ? '' : ' on') + '" data-fb="' + i + '"><div><h2>' + m[2] + '</h2><ul>' + m[3].map(x => '<li>' + x + '</li>').join('') + '</ul><a class="btn" href="#/lab/editor">Abrir el entorno de autómatas</a></div><div class="feat-cv">' + featSvg(m[1]) + '</div></div>').join('') + '</section>';
  }
  function home() {
    const last = store.last && byId[store.last];
    const nf = Object.keys(store.fail).filter(q => qById[q]).length;
    const door = (href, t, d, c, extra) => '<a class="door" style="--c:var(' + c + ')" href="' + href + '"><b>' + t + '</b><span>' + d + '</span>' + (extra ? '<small>' + extra + '</small>' : '') + '<i aria-hidden="true">' + ico('ar') + '</i></a>';
    const pd = p => { const P = PARC[p], st = stats(ofParc(p)); return door('#/' + p, P.name, P.blurb, p === 'p1' ? '--compilacion' : '--gic', st.read + ' de ' + st.lessons + ' lecciones leídas'); };
    const ar = '<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i>';
    return '<section class="hero-e cartel"><h1 class="big" aria-label="Sintaxiando"><span id="dvf" aria-hidden="true">Sintaxiando</span></h1><p class="dvr" id="dvr" aria-hidden="true"></p>' +
      '<p class="lead">Guía de estudio de Sintaxis y Semántica de los Lenguajes (UTN-FRT): la teoría de la cátedra, los parciales con la respuesta explicada y ' + nLabs() + ' simuladores. El título se arma aplicando reglas de una gramática; probá vos con <code>S → aSb | ab</code>.</p>' +
      '<div class="pg"><p class="form" id="pgf" aria-live="polite"></p><div class="row"><button type="button" class="btn" id="pg1">S → aSb</button><button type="button" class="btn ghost" id="pg2">S → ab</button><button type="button" class="btn ghost" id="pg0">Empezar de nuevo</button></div><p class="muted" id="pgm"></p></div>' +
      (last || nf ? '<div class="resume-e">' + (last ? '<a href="#/leccion/' + last.id + '"><span><small>Seguí donde dejaste</small><b>' + last.title + '</b></span>' + ar + '</a>' : '') + (nf ? '<a class="fail" href="#/quiz/repaso"><span><small>Para repasar</small><b>Tus ' + nf + (nf === 1 ? ' pregunta fallada' : ' preguntas falladas') + '</b></span>' + ar + '</a>' : '') + '</div>' : '') + '</section>' +
      featCard() + '<h2 class="sub">Por dónde empezar</h2><div class="doors">' + pd('p1') + pd('p2') +
      door('#/parciales/p1', 'Quizzes de la cátedra', 'Los quizzes de Moodle con la respuesta explicada.', '--qz') +
      door('#/examenes', 'Parciales: parte práctica resuelta', 'Exámenes de años anteriores resueltos paso a paso.', '--pra') +
      door('#/tps/p1', 'TP y laboratorios', 'Los enunciados de 2026 con la resolución de cada problema.', '--tp') +
      door('#/labs', 'Simuladores', 'Autómatas, gramáticas y máquinas de Turing que podés ejecutar.', '--sim', nLabs() + ' simuladores') + '</div>' +
      '<p class="nav2"><a href="#/practica">Práctica y repaso</a><a href="#/formulario">Machete</a><a href="#/tarjetas">Tarjetas de memoria</a><a href="#/plan">Plan de estudio</a><a href="#/glosario">Glosario</a><a href="#/material">Material de estudio</a><a href="#/biblio">Bibliografía</a></p>';
  }
  function homeAfter() {
    const T = 'Sintaxiando', f = document.getElementById('dvf'), r = document.getElementById('dvr');
    if (!f) return;
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0, timer = 0;
    const NT = '<span class="nt">S</span>';
    const step = () => {
      if (!document.body.contains(f)) return;
      if (i > T.length) { f.classList.add('done'); r.innerHTML = '<button type="button" class="lk" id="rp">Derivar de nuevo</button>'; document.getElementById('rp').onclick = () => { i = 0; f.classList.remove('done'); step(); }; return; }
      f.innerHTML = T.slice(0, i) + (i < T.length ? NT : '');
      r.textContent = i < T.length ? 'S ⇒ ' + T[i] + 'S' : 'S ⇒ λ';
      i++;
      timer = setTimeout(step, i > T.length ? 400 : 230);
    };
    if (still) { f.textContent = T; f.classList.add('done'); r.textContent = ''; } else step();
    const fb = document.querySelector('.feat');
    if (fb) fb.querySelector('.feat-tabs').onclick = e => { const b = e.target.closest('[data-ft]'); if (!b) return; fb.querySelectorAll('[data-ft]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); }); fb.querySelectorAll('[data-fb]').forEach(x => x.classList.toggle('on', x.dataset.fb === b.dataset.ft)); };
    let form = 'S';
    const pf = document.getElementById('pgf'), pm = document.getElementById('pgm'), b1 = document.getElementById('pg1'), b2 = document.getElementById('pg2');
    const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    const draw1 = () => {
      pf.innerHTML = form.replace(/a/g, '<span class="fa">a</span>').replace(/b/g, '<span class="fb">b</span>').replace(/S/g, '<span class="fS">S</span>');
      const done = form.indexOf('S') < 0, n = form.length / 2;
      pm.textContent = done ? 'Generaste a' + sup(n) + 'b' + sup(n) + ', que pertenece al lenguaje. Probá otra.' : 'Elegí qué regla aplicar.';
      b1.disabled = done || form.length > 14; b2.disabled = done;
    };
    b1.onclick = () => { form = form.replace('S', 'aSb'); draw1(); };
    b2.onclick = () => { form = form.replace('S', 'ab'); draw1(); };
    document.getElementById('pg0').onclick = () => { form = 'S'; draw1(); };
    draw1();
  }

  function lessonRow(l) {
    const best = store.best[l.id];
    return '<li class="lesson-row sec-' + l.sec + '"><span class="num">' + l.n + '</span><div class="lr-main"><a class="lr-title" href="#/leccion/' + l.id + '">' + l.title + '</a><p>' + l.sub + '</p>' +
      '<p class="lr-meta">' + (store.read[l.id] ? '<span class="badge ok">Leída</span>' : '<span class="badge">Sin leer</span>') +
      (best !== undefined ? '<span class="badge ' + (best >= 70 ? 'ok' : 'warn') + '">Mejor nota: ' + best + ' %</span>' : '') + '<span class="muted">' + (l.quiz || []).length + ' preguntas</span></p></div>' +
      '<div class="lr-actions"><a class="btn" href="#/leccion/' + l.id + '">Leer</a><a class="btn ghost" href="#/quiz/' + l.id + '">Parcial</a></div></li>';
  }
  function parcial(p) {
    const P = PARC[p], st = stats(ofParc(p)), ts = tpOf(p), xs = exOf(p);
    return '<nav class="crumbs"><a href="#/">Inicio</a> / ' + P.name + '</nav><header class="page-head parc-' + p + '"><p class="over">' + P.short + '</p><h1>' + P.name + '</h1><p class="lead">' + P.blurb + '</p>' +
      '<p class="muted">' + st.read + ' de ' + st.lessons + ' lecciones leídas · ' + st.ok + ' de ' + st.qs + ' preguntas dominadas · ' + countdown(p) + '</p></header>' +
      P.secs.map(s => '<section class="sec-' + s + ' parc-sec"><h2 class="sub"><span class="glyph-inline" aria-hidden="true">' + SECS[s].glyph + '</span> <a href="#/' + s + '">' + SECS[s].name + '</a> <small class="muted">' + SECS[s].long + '</small></h2><ol class="lesson-list">' + ofSec(s).map(lessonRow).join('') + '</ol></section>').join('') +
      (qzOfParc(p).length ? '<section class="sec-examenes parc-sec"><h2 class="sub"><span class="glyph-inline" aria-hidden="true">✔</span> <a href="#/parciales/' + p + '">Quizzes</a></h2><p class="muted">' + qzOfParc(p).length + ' quizzes con ' + qzOfParc(p).reduce((a, z) => a + z.quiz.length, 0) + ' preguntas.</p><p><a class="btn" href="#/parciales/' + p + '">Ver los parciales</a></p></section>' : '') +
      (ts.length ? '<section class="sec-tps parc-sec"><h2 class="sub"><span class="glyph-inline" aria-hidden="true">✎</span> <a href="#/tps/' + p + '">TP y laboratorios</a></h2><div class="ej-grid">' + ts.map(tpCard).join('') + '</div></section>' : '') +
      (xs.length ? '<section class="sec-examenes parc-sec"><h2 class="sub"><span class="glyph-inline" aria-hidden="true">✓</span> <a href="#/examenes/' + p + '">' + ('Parciales: parte práctica resuelta') + '</a></h2><div class="ej-grid">' + xs.map(exCard).join('') + '</div></section>' : '') +
      '<div class="row end"><a class="btn" href="#/quiz/sim-' + p + '">Simulacro del ' + P.short + ' [parte teórica] (20 preguntas)</a>' + (st.fail ? '<a class="btn ghost" href="#/quiz/repaso-' + p + '">Repasar las ' + st.fail + ' falladas</a>' : '') + '</div>';
  }
  function section(sec) {
    const S = SECS[sec], st = stats(ofSec(sec)), P = PARC[S.p];
    const labs = Object.keys(LABS).filter(k => LABS[k].sec === sec && !LABS[k].hidden);
    const ts = TPS.filter(t => t.sec === sec);
    return '<nav class="crumbs"><a href="#/' + S.p + '">' + P.name + '</a> / ' + S.name + '</nav><header class="page-head sec-' + sec + '"><p class="over">' + S.long + '</p><h1><span class="glyph-inline" aria-hidden="true">' + S.glyph + '</span> ' + S.name + '</h1><p class="lead">' + S.blurb + '</p>' +
      '<p class="muted">' + st.read + ' de ' + st.lessons + ' lecciones leídas · ' + st.ok + ' de ' + st.qs + ' preguntas dominadas' + (st.fail ? ' · ' + st.fail + ' para repasar' : '') + '</p></header>' +
      '<ol class="lesson-list">' + ofSec(sec).map(lessonRow).join('') + '</ol>' +
      (ts.length ? '<h2 class="sub">Trabajos prácticos</h2><div class="ej-grid">' + ts.map(tpCard).join('') + '</div>' : '') +
      (labs.length ? '<h2 class="sub">Simuladores de esta sección</h2><div class="tiles">' + labs.map(labTile).join('') + '</div>' : '') +
      '<div class="row end"><a class="btn" href="#/quiz/sim-' + sec + '">Simulacro de ' + S.name + ' (15 preguntas)</a>' + (st.fail ? '<a class="btn ghost" href="#/quiz/repaso-' + sec + '">Repasar las ' + st.fail + ' falladas</a>' : '') + '</div>';
  }
  const videoBox = (vids, label) => vids.length ? '<div class="videos' + (vids.length > 1 ? ' multi' : '') + '">' + vids.map(v => '<div class="video" data-yt="' + v.id + '"><button type="button" class="video-btn" style="background-image:url(https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg)"><span class="play" aria-hidden="true">▶</span><span class="vt"><small>' + (label || 'Clase grabada de la cátedra') + '</small>' + esc(v.title) + '</span></button></div>').join('') + '</div>' : '';

  function lesson(id) {
    const l = byId[id];
    if (!l) return notFound();
    const P = PARC[SECS[l.sec].p];
    const seq = ofParc(SECS[l.sec].p), i = seq.indexOf(l), prev = seq[i - 1], next = seq[i + 1];
    const gl = GLOS.filter(g => g.l === id);
    const vids = l.videos || [];
    return '<article class="lesson"><nav class="crumbs"><a href="#/' + SECS[l.sec].p + '">' + P.name + '</a> / <a href="#/' + l.sec + '">' + SECS[l.sec].name + '</a> / Lección ' + l.n + '</nav>' +
      '<header class="page-head"><h1>' + l.title + '</h1><p class="lead">' + l.sub + '</p><p class="src">Fuente: ' + l.src + '</p></header>' +
      '<div class="lesson-grid"><div class="prose">' + (vids.length ? '<details class="vids-box"><summary>Clases grabadas de la cátedra (' + vids.length + ')</summary>' + videoBox(vids) + '</details>' : '') + l.body +
      (gl.length ? '<h2>Para memorizar</h2><dl class="mini-glos">' + gl.map(g => '<dt>' + esc(g.t) + '</dt><dd>' + esc(g.d) + '</dd>').join('') + '</dl><p><a class="btn ghost" href="#/tarjetas/' + l.sec + '">Practicar con tarjetas</a></p>' : '') +
      '</div><aside class="toc" aria-label="En esta lección"></aside></div>' +
      '<footer class="lesson-foot"><label class="chk big"><input type="checkbox" id="read-chk"' + (store.read[id] ? ' checked' : '') + '> Marcar la lección como leída</label>' +
      ((l.quiz || []).length ? '<a class="btn" href="#/quiz/' + id + '">Hacer el parcial (' + l.quiz.length + ' preguntas)</a>' : '') + '</footer>' +
      '<nav class="pager">' + (prev ? '<a href="#/leccion/' + prev.id + '">← ' + prev.title + '</a>' : '<span></span>') + (next ? '<a href="#/leccion/' + next.id + '">' + next.title + ' →</a>' : '<a href="#/quiz/sim-' + SECS[l.sec].p + '">Simulacro [parte teórica] →</a>') + '</nav></article>';
  }

  // ---------- Trabajos prácticos ----------
  function tpCard(t) {
    const d = tpDone(t), n = t.problemas.length;
    return '<a class="ej-card sec-tps" href="#/tp/' + t.id + '"><span class="ej-badge parcial">' + (t.etq || 'TP ' + t.n) + '</span>' + (d === n ? '<span class="badge ok ej-done">Completo</span>' : '') +
      '<h3>' + t.title + '</h3><p>' + t.sub + '</p><p class="muted">' + n + ' problemas · ' + t.problemas.filter(x => x.sol).length + ' resueltos paso a paso</p>' + bar(pct(d, n), 'Problemas hechos') + '</a>';
  }
  function tpsPage(p) {
    const ps = PARC[p] ? [p] : Object.keys(PARC);
    return (PARC[p] ? '<nav class="crumbs"><a href="#/' + p + '">' + PARC[p].name + '</a> / Trabajos prácticos</nav>' : '') +
      page(PARC[p] ? PARC[p].short : 'Práctica', 'Trabajos prácticos', 'Los enunciados de los TP de la cátedra (2026) con la respuesta de cada problema. Los problemas tipo tienen la resolución completa, paso a paso, y muchos un simulador para comprobar el resultado.',
        ps.map(q => '<h2 class="sub">' + PARC[q].name + '</h2><div class="ej-grid">' + tpOf(q).map(tpCard).join('') + '</div>').join(''));
  }
  function probBlock(t, pr, i) {
    const key = t.id + ':' + i;
    return '<section class="prob' + (store.tp[key] ? ' done' : '') + '" id="p' + (i + 1) + '"><h2><span class="pn">' + (pr.n || i + 1) + '</span>' + (pr.titulo || 'Problema ' + (pr.n || i + 1)) + (pr.sol ? ' <em class="tag-p">paso a paso</em>' : '') + '</h2>' +
      '<div class="enun">' + pr.enun + '</div>' +
      (pr.lab ? '<details class="prob-lab"><summary>⚛ Probalo en el simulador</summary>' + NEW.lab(pr.lab, pr.labArg) + '</details>' : '') +
      '<div class="prob-acts">' + (pr.resp ? '<button type="button" class="btn ghost sm" data-show="r' + i + '">Ver respuesta</button>' : '') + (pr.sol ? '<button type="button" class="btn sm" data-show="s' + i + '">Ver resolución</button>' : '') +
      '<label class="chk"><input type="checkbox" data-tpchk="' + key + '"' + (store.tp[key] ? ' checked' : '') + '> Lo hice</label></div>' +
      (pr.resp ? '<div class="prob-resp" id="r' + i + '" hidden>' + pr.resp + '</div>' : '') +
      (pr.sol ? '<div class="prob-sol" id="s' + i + '" hidden>' + pr.sol + '</div>' : '') + '</section>';
  }
  function tpPage(id) {
    const t = tpById[id];
    if (!t) return notFound();
    const P = PARC[SECS[t.sec].p], seq = TPS, i = seq.indexOf(t), prev = seq[i - 1], next = seq[i + 1];
    return '<article class="lesson tp sec-' + t.sec + '"><nav class="crumbs"><a href="#/' + SECS[t.sec].p + '">' + P.name + '</a> / <a href="#/tps/' + SECS[t.sec].p + '">Trabajos prácticos</a> / ' + (t.etq || 'TP ' + t.n) + '</nav>' +
      '<header class="page-head"><span class="ej-badge parcial">' + (t.etq || 'Trabajo práctico N.º ' + t.n) + '</span><h1>' + t.title + '</h1><p class="lead">' + t.sub + '</p>' +
      '<p class="muted">' + tpDone(t) + ' de ' + t.problemas.length + ' problemas hechos · Teoría: ' + (t.lecciones || []).map(x => byId[x] ? '<a href="#/leccion/' + x + '">' + byId[x].title + '</a>' : '').filter(Boolean).join(', ') + '</p></header>' +
      '<div class="lesson-grid"><div class="prose">' + (t.intro || '') +
      (t.videos && t.videos.length ? '<details class="vids-box"><summary>Videos de resolución de la cátedra (' + t.videos.length + ')</summary><p class="muted">Grabados en 2021: la numeración de los TP de ese año no coincide con la de 2026, pero los temas sí.</p>' + videoBox(t.videos, 'Práctica · cátedra 2021') + '</details>' : '') +
      t.problemas.map((pr, k) => probBlock(t, pr, k)).join('') +
      '</div><aside class="toc" aria-label="Problemas"></aside></div>' +
      '<nav class="pager">' + (prev ? '<a href="#/tp/' + prev.id + '">← TP ' + prev.n + ': ' + prev.title + '</a>' : '<span></span>') + (next ? '<a href="#/tp/' + next.id + '">TP ' + next.n + ': ' + next.title + ' →</a>' : '<span></span>') + '</nav></article>';
  }

  // ---------- Exámenes ----------
  function exCard(e) {
    return '<a class="ej-card sec-examenes" href="#/examen/' + e.id + '"><span class="ej-badge ' + (e.tipo === 'parcial' || e.tipo === 'final' ? 'parcial' : 'practica') + '">' + EX_TIPO[e.tipo] + '</span>' + (store.ex[e.id] ? '<span class="badge ok ej-done">Resuelto</span>' : '') +
      '<h3>' + e.title + '</h3><p>' + (e.sub || '') + '</p><p class="ej-cs">' + (e.temas || []).map(c => '<span>' + c + '</span>').join('') + '</p></a>';
  }
  function examenesPage(p) {
    const ps = PARC[p] ? [p] : Object.keys(PARC);
    return (PARC[p] ? '<nav class="crumbs"><a href="#/' + p + '">' + PARC[p].name + '</a> / Exámenes</nav>' : '') +
      page(PARC[p] ? PARC[p].short : 'Exámenes', 'Parciales: parte práctica resuelta', 'Enunciados reales de la cátedra, transcriptos con los dibujos rehechos, y resueltos paso a paso. Intentá cada problema antes de abrir la resolución: así se entrena el parcial.',
        ps.map(q => '<h2 class="sub">' + PARC[q].name + '</h2><div class="ej-grid">' + exOf(q).map(exCard).join('') + '</div>').join(''));
  }
  function examenPage(id) {
    const e = exById[id];
    if (!e) return notFound();
    const xs = exOf(e.parc), i = xs.indexOf(e), prev = xs[i - 1], next = xs[i + 1];
    return '<article class="lesson examen sec-examenes"><nav class="crumbs"><a href="#/' + e.parc + '">' + PARC[e.parc].name + '</a> / <a href="#/examenes/' + e.parc + '">' + 'Prácticos' + '</a> / ' + esc(e.short || e.title) + '</nav>' +
      '<header class="page-head"><span class="ej-badge parcial">' + EX_TIPO[e.tipo] + '</span><h1>' + e.title + '</h1><p class="lead">' + (e.sub || '') + '</p><p class="ej-cs">' + (e.temas || []).map(c => '<span>' + c + '</span>').join('') + '</p>' + (e.nota ? '<p class="muted">' + e.nota + '</p>' : '') + '</header>' +
      '<div class="lesson-grid"><div class="prose">' +
      e.problemas.map((pr, k) => '<section class="prob" id="p' + (k + 1) + '"><h2><span class="pn">' + (k + 1) + '</span>' + (pr.titulo || 'Problema ' + (k + 1)) + (pr.pts ? ' <small class="muted">(' + pr.pts + ')</small>' : '') + '</h2><div class="ej-enun parcial"><div class="ej-enun-tag">Enunciado</div>' + pr.enun + '</div>' +
        (pr.lab ? '<details class="prob-lab"><summary>⚛ Probalo en el simulador</summary>' + NEW.lab(pr.lab, pr.labArg) + '</details>' : '') +
        '<div class="prob-acts">' + (pr.resp ? '<button type="button" class="btn ghost sm" data-show="r' + k + '">Ver resultados</button>' : '') + '<button type="button" class="btn sm" data-show="s' + k + '">Ver resolución</button></div>' +
        (pr.resp ? '<div class="prob-resp" id="r' + k + '" hidden>' + pr.resp + '</div>' : '') + '<div class="prob-sol" id="s' + k + '" hidden>' + pr.sol + '</div></section>').join('') +
      (e.tips ? '<h2>Para el examen</h2>' + e.tips : '') +
      '</div><aside class="toc" aria-label="Problemas"></aside></div>' +
      '<footer class="lesson-foot"><label class="chk big"><input type="checkbox" id="ex-chk"' + (store.ex[id] ? ' checked' : '') + '> Lo resolví por mi cuenta</label><a class="btn ghost" href="#/examenes/' + e.parc + '">Ver todos</a></footer>' +
      '<nav class="pager">' + (prev ? '<a href="#/examen/' + prev.id + '">← ' + (prev.short || prev.title) + '</a>' : '<span></span>') + (next ? '<a href="#/examen/' + next.id + '">' + (next.short || next.title) + ' →</a>' : '<span></span>') + '</nav></article>';
  }

  function buildToc(label, sel) {
    const toc = main.querySelector('.toc');
    const hs = Array.from(main.querySelectorAll(sel || '.prose > h2, .prose > section > h2'));
    if (toc && hs.length) {
      toc.innerHTML = '<p class="over">' + label + '</p><ol>' + hs.map((h, i) => '<li><button type="button" data-i="' + i + '">' + h.textContent + '</button></li>').join('') + '</ol>';
      toc.querySelectorAll('button').forEach(b => { b.onclick = () => hs[+b.dataset.i].scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    }
  }
  function bindVideos() {
    main.querySelectorAll('.video-btn').forEach(b => {
      b.onclick = () => {
        const box = b.parentNode;
        box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1" title="Video de la cátedra" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      };
    });
  }
  function lessonAfter(id) {
    store.last = id;
    save();
    const chk = document.getElementById('read-chk');
    if (chk) chk.onchange = () => { if (chk.checked) store.read[id] = true; else delete store.read[id]; save(); renderSide(route()); };
    buildToc('En esta lección', '.prose > h2');
    bindVideos();
  }
  function probAfter() {
    buildToc('Problemas', '.prose > section.prob > h2');
    bindVideos();
    main.querySelectorAll('[data-tpchk]').forEach(c => {
      c.onchange = () => { if (c.checked) store.tp[c.dataset.tpchk] = true; else delete store.tp[c.dataset.tpchk]; c.closest('.prob').classList.toggle('done', c.checked); save(); renderSide(route()); };
    });
    const ex = document.getElementById('ex-chk');
    if (ex) ex.onchange = () => { const id = route().arg; if (ex.checked) store.ex[id] = true; else delete store.ex[id]; save(); renderSide(route()); };
  }

  function practica() {
    const nf = Object.keys(store.fail).filter(q => qById[q]).length;
    const secBlock = s => '<section class="sec-' + s + ' prac-sec"><h3>' + SECS[s].name + '</h3><ol class="prac-list">' + ofSec(s).map(l => {
      const best = store.best[l.id];
      return '<li><a href="#/quiz/' + l.id + '"><span class="num">' + l.n + '</span><span class="pt">' + l.title + '</span>' +
        (best !== undefined ? '<span class="badge ' + (best >= 70 ? 'ok' : 'warn') + '">' + best + ' %</span>' : '<span class="badge">sin hacer</span>') + '</a></li>';
    }).join('') + '</ol><a class="btn ghost" href="#/quiz/sim-' + s + '">Simulacro de ' + SECS[s].name + '</a></section>';
    return page('Práctica', 'Parciales', 'Afirmaciones verdaderas o falsas y preguntas de opción múltiple, como en el parcial. Si marcás falso tenés que justificar, y la explicación aparece debajo de la misma pregunta. Cada pregunta que fallás vuelve a aparecer al final y queda en el repaso.',
      '<div class="tiles"><a class="tile strong" href="#/quiz/repaso"><h3>Repaso de lo fallado</h3><p>' + (nf ? nf + (nf === 1 ? ' pregunta pendiente.' : ' preguntas pendientes.') + ' Sale de la lista la que respondés bien al primer intento.' : 'No tenés preguntas pendientes. Cuando falles alguna, aparece acá.') + '</p></a>' +
      '<a class="tile sec-regulares" href="#/quiz/sim-p1"><h3>Simulacro del 1.er parcial [parte teórica]</h3><p>20 preguntas al azar de lenguajes, compilación, ER y autómatas.</p></a>' +
      '<a class="tile sec-gic" href="#/quiz/sim-p2"><h3>Simulacro del 2.º parcial [parte teórica]</h3><p>20 preguntas de GIC, autómatas con pila y máquina de Turing.</p></a>' +
      '<a class="tile" href="#/quiz/final"><h3>Simulacro general</h3><p>25 preguntas de toda la materia.</p></a></div>' +
      Object.keys(PARC).map(p => '<h2 class="sub">' + PARC[p].name + '</h2><div class="prac-grid">' + PARC[p].secs.map(secBlock).join('') + '</div>').join('') +
      '<p class="row end"><button type="button" class="btn ghost" id="reset-btn">Borrar todo mi progreso</button></p>');
  }

  const labTile = k => '<a class="tile lab-tile sec-simuladores" href="#/lab/' + k + '"><span class="over">' + SECS[LABS[k].sec].name + (LABS[k].d3 ? ' · <b class="tag3d">3D</b>' : '') + '</span><h3>' + LABS[k].title + '</h3><p>' + LABS[k].desc + '</p></a>';
  // Dibujos chicos de cada simulador para la pantalla de simuladores
  const LILL = {
    editor: '<svg viewBox="0 0 150 80" aria-hidden="true"><circle class="hl" cx="28" cy="46" r="13"/><circle cx="82" cy="30" r="13"/><circle cx="124" cy="52" r="13"/><circle cx="124" cy="52" r="9"/><path class="a" d="M41 42l28-8M95 34l20 12M10 46h5"/><path class="a pen" d="M112 12l14 14-20 6 6-20z"/></svg>',
    chomsky: '<svg viewBox="0 0 150 80" aria-hidden="true"><circle cx="75" cy="14" r="10" class="hl"/><circle cx="35" cy="48" r="10"/><circle cx="75" cy="48" r="10"/><circle cx="115" cy="48" r="10"/><path class="a" d="M70 22L40 40M75 24v14M80 22l30 18"/><text x="75" y="17">S</text><text x="35" y="51">a</text><text x="75" y="51">S</text><text x="115" y="51">b</text></svg>',
    er: '<svg viewBox="0 0 150 80" aria-hidden="true"><rect class="o" x="6" y="22" width="138" height="36" rx="18"/><text x="75" y="45" class="mono">(a+b)*.c</text></svg>',
    afd: '<svg viewBox="0 0 150 80" aria-hidden="true"><circle cx="22" cy="40" r="13" class="hl"/><circle cx="75" cy="40" r="13"/><circle cx="128" cy="40" r="13"/><circle cx="128" cy="40" r="9"/><path class="a" d="M0 40h9M35 40h27M88 40h27"/><text x="49" y="34">a</text><text x="102" y="34">b</text></svg>',
    ascensor: '<svg viewBox="0 0 150 80" aria-hidden="true"><rect class="o" x="52" y="4" width="46" height="72" rx="4"/><path class="a" d="M52 22h46M52 40h46M52 58h46"/><rect class="f" x="58" y="44" width="34" height="13" rx="3"/><text x="30" y="14">4</text><text x="30" y="32">3</text><text x="30" y="50">2</text><text x="30" y="68">1</text></svg>',
    gramatica: '<svg viewBox="0 0 150 80" aria-hidden="true"><text x="12" y="26" class="l">S → aSb | λ</text><text x="12" y="46" class="l s">⇒ FNC · FNG</text><path class="a dash" d="M12 58h120"/></svg>',
    ap: '<svg viewBox="0 0 150 80" aria-hidden="true"><circle cx="30" cy="40" r="14" class="hl"/><circle cx="85" cy="40" r="14"/><path class="a" d="M44 40h27"/><rect class="o" x="112" y="6" width="26" height="68" rx="4"/><rect class="f" x="116" y="50" width="18" height="10" rx="2"/><rect class="f" x="116" y="38" width="18" height="10" rx="2" opacity=".6"/><rect class="f" x="116" y="26" width="18" height="10" rx="2" opacity=".3"/></svg>',
    mt: '<svg viewBox="0 0 150 80" aria-hidden="true"><rect class="o" x="6" y="40" width="22" height="24" rx="3"/><rect class="o" x="30" y="40" width="22" height="24" rx="3"/><rect class="hl" x="54" y="40" width="22" height="24" rx="3"/><rect class="o" x="78" y="40" width="22" height="24" rx="3"/><rect class="o" x="102" y="40" width="22" height="24" rx="3"/><path class="a pen" d="M65 8v22M58 22l7 8 7-8"/><text x="17" y="57">a</text><text x="41" y="57">b</text><text x="65" y="57">a</text><text x="89" y="57">_</text></svg>'
  };
  const labRow = k => '<a class="lab-row" href="#/lab/' + k + '"><div class="il">' + (LILL[k] || '') + '</div><div class="lr-t"><h3>' + LABS[k].title + (LABS[k].d3 ? ' <b class="tag3d">3D</b>' : '') + '</h3><p>' + LABS[k].desc + '</p><span class="tag">' + SECS[LABS[k].sec].name + '</span></div><span class="lr-go">Probar<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>';
  const editorHero = () => !LABS.editor ? '' : '<a class="lab-hero" href="#/lab/editor"><div class="lh-t"><span class="over">Lo más completo · tipo JFLAP</span><h2>Entorno de autómatas</h2><p>Un lienzo único para dibujar, simular y convertir cualquier autómata de la materia: elegís el modelo, armás estados y transiciones y probás cadenas.</p>' +
    '<ul><li><b>Tres modelos:</b> autómatas finitos (AFD, AFND, AF-λ), autómatas de pila y máquinas de Turing (una o varias cintas).</li><li><b>Simulación paso a paso</b> con el camino recorrido, la pila o las cintas a la vista, y prueba de varias cadenas a la vez.</li><li><b>Análisis:</b> tipo de autómata, determinismo, estados inaccesibles y tabla de transición.</li><li><b>Conversiones:</b> AFND → AFD por subconjuntos, minimización, equivalencia, complemento, AF → ER y GR, ER → AF por Thompson, y AP desde una gramática.</li><li><b>Ejemplos de la cátedra</b> listos para cargar y modificar.</li></ul><span class="btn">Abrir el entorno</span></div><div class="il lh-il">' + LILL.editor + '</div></a>';
  function labsPage() {
    return page('Simuladores', 'Para tocar y ver qué pasa', 'Cada ley de la materia en un simulador: cambiá los datos, mirá el movimiento y compará con lo que da la cuenta. Los marcados 3D se giran arrastrando y se acercan con la rueda del mouse.',
      editorHero() +
      Object.keys(PARC).map(p => {
        const ks = Object.keys(LABS).filter(k => !LABS[k].hidden && k !== 'editor' && PARC[p].secs.indexOf(LABS[k].sec) >= 0);
        return ks.length ? '<h2 class="sub">' + PARC[p].name + '</h2><div class="lab-rows">' + ks.map(labRow).join('') + '</div>' : '';
      }).join(''));
  }
  function labPage(id) {
    if (!LABS[id] || LABS[id].hidden) return notFound();
    const L = LABS[id];
    const where = lessons.filter(l => l.body.includes('data-lab="' + id));
    return '<nav class="crumbs"><a href="#/labs">Simuladores</a> / ' + L.title + '</nav><header class="page-head sec-' + L.sec + '"><h1>' + L.title + (L.d3 ? ' <span class="tag3d">3D</span>' : '') + '</h1><p class="lead">' + L.desc + '</p>' +
      (where.length ? '<p class="muted">Se explica en: ' + where.map(l => '<a href="#/leccion/' + l.id + '">' + l.title + '</a>').join(', ') + '</p>' : '') + '</header><div data-lab="' + id + '"></div>';
  }

  // ---------- Tarjetas de memoria (Leitner) ----------
  let fc = null;
  function deckOf(f) {
    if (!f) return GLOS;
    if (PARC[f]) return GLOS.filter(g => SECS[g.s].p === f);
    return GLOS.filter(g => g.s === f);
  }
  function tarjetas(f) {
    if (!fc || fc.f !== (f || '')) {
      const deck = deckOf(f);
      const sorted = shuffle(deck).sort((a, b) => (store.cards[a.key] || 0) - (store.cards[b.key] || 0));
      fc = { f: f || '', queue: sorted, i: 0, flip: false, done: { si: 0, mas: 0, no: 0 } };
    }
    const deck = deckOf(f);
    const boxes = [0, 0, 0, 0, 0, 0];
    deck.forEach(g => { boxes[store.cards[g.key] || 0]++; });
    const chips = '<div class="chips deck">' + [['', 'Todas'], ['p1', '1.er parcial'], ['p2', '2.º parcial']].concat(ORDER.map(s => [s, SECS[s].name])).map(([k, n]) => '<a class="chiplink' + ((f || '') === k ? ' on' : '') + '" href="#/tarjetas' + (k ? '/' + k : '') + '">' + n + '</a>').join('') + '</div>';
    const maxB = Math.max.apply(null, boxes) || 1;
    const chart = '<div class="leitner" role="img" aria-label="Tarjetas por nivel">' + boxes.map((n, i) => '<div class="lb"><span class="lb-n">' + n + '</span><i style="height:' + Math.round(70 * n / maxB + 2) + 'px" class="lv' + i + '"></i><small>' + (i === 0 ? 'nuevas' : 'nivel ' + i) + '</small></div>').join('') + '</div>';
    let card;
    if (!deck.length) card = '<p class="muted">Este mazo todavía no tiene tarjetas.</p>';
    else if (fc.i >= fc.queue.length) {
      card = '<div class="fc-end"><h2>¡Ronda terminada!</h2><p>' + fc.done.si + ' sabidas · ' + fc.done.mas + ' más o menos · ' + fc.done.no + ' para repasar.</p><button type="button" class="btn" id="fc-again">Otra ronda</button></div>';
    } else {
      const g = fc.queue[fc.i];
      card = '<div class="fc-wrap"><p class="muted">Tarjeta ' + (fc.i + 1) + ' de ' + fc.queue.length + ' · nivel ' + (store.cards[g.key] || 0) + '</p>' +
        '<button type="button" class="fc' + (fc.flip ? ' flip' : '') + ' sec-' + g.s + '" id="fc-card" aria-label="Dar vuelta la tarjeta"><span class="fc-in"><span class="fc-front"><small>' + SECS[g.s].name + '</small><b>' + esc(g.t) + '</b><em>Tocá o presioná espacio para ver la definición</em></span>' +
        '<span class="fc-back"><small>' + esc(g.t) + '</small><span>' + esc(g.d) + '</span><em>Lección: ' + esc(byId[g.l] ? byId[g.l].title : '') + '</em></span></span></button>' +
        (fc.flip ? '<div class="fc-ans"><button type="button" class="btn ghost bad" data-fc="0">1 · No la sabía</button><button type="button" class="btn ghost" data-fc="1">2 · Más o menos</button><button type="button" class="btn" data-fc="2">3 · La sabía</button></div>' : '<div class="fc-ans"><button type="button" class="btn" id="fc-flip">Ver la definición</button></div>') + '</div>';
    }
    return page('Herramientas', 'Tarjetas de memoria', 'Leé el término, intentá recordar la definición y después dala vuelta. Las que sabés suben de nivel y aparecen menos; las que no, vuelven al principio (método Leitner).',
      chips + '<div class="fc-grid"><div>' + card + '</div><div><p class="lbl">Tus tarjetas en este mazo</p>' + chart + '<p class="muted">' + deck.length + ' tarjetas. Nivel 5 = dominada.</p></div></div>');
  }
  function fcAnswer(v) {
    const g = fc.queue[fc.i];
    const b = store.cards[g.key] || 0;
    store.cards[g.key] = v === 2 ? Math.min(5, b + 1) : v === 0 ? 0 : b;
    fc.done[['no', 'mas', 'si'][v]]++;
    if (v === 0) fc.queue.splice(Math.min(fc.queue.length, fc.i + 4), 0, g);
    save();
    fc.i++;
    fc.flip = false;
    draw();
  }

  // ---------- Glosario ----------
  function glosario() {
    return page('Herramientas', 'Glosario', 'Los términos de toda la materia, con su definición corta y un enlace a la lección donde se explican.',
      '<div class="row"><input type="search" class="gl-q" placeholder="Filtrar términos…" aria-label="Filtrar términos"><div class="chips">' + [['', 'Todos']].concat(ORDER.map(s => [s, SECS[s].name])).map(([k, n]) => '<button type="button" class="chiplink gl-s' + (k === '' ? ' on' : '') + '" data-s="' + k + '">' + n + '</button>').join('') + '</div></div><div class="gl-list"></div>');
  }
  function glosarioAfter() {
    let sec = '';
    const q = main.querySelector('.gl-q');
    const drawList = () => {
      const n = norm(q.value.trim());
      const items = GLOS.filter(g => (!sec || g.s === sec) && (!n || norm(g.t + ' ' + g.d).includes(n))).sort((a, b) => a.t.localeCompare(b.t, 'es'));
      let letter = '', h = '';
      for (const g of items) {
        const L = norm(g.t)[0].toUpperCase();
        if (L !== letter) { if (letter) h += '</dl>'; letter = L; h += '<h3 class="gl-l">' + L + '</h3><dl class="gl">'; }
        h += '<dt class="sec-' + g.s + '"><span class="dot" aria-hidden="true"></span>' + esc(g.t) + '</dt><dd>' + esc(g.d) + ' <a href="#/leccion/' + g.l + '">' + esc(byId[g.l] ? byId[g.l].title : '') + ' →</a></dd>';
      }
      main.querySelector('.gl-list').innerHTML = items.length ? h + '</dl>' : '<p class="muted">No hay términos que coincidan.</p>';
    };
    q.oninput = drawList;
    main.querySelectorAll('.gl-s').forEach(b => { b.onclick = () => { sec = b.dataset.s; main.querySelectorAll('.gl-s').forEach(x => x.classList.toggle('on', x === b)); drawList(); }; });
    drawList();
  }

  // ---------- Buscador ----------
  let INDEX = null;
  function buildIndex() {
    const div = document.createElement('div');
    const txt = h => { div.innerHTML = h.replace(/<math[\s\S]*?<\/math>/g, ' ').replace(/<(?=\/?(td|th|li|p|h2|h3|dt|dd|tr|div|figure|blockquote)\b)/g, ' <'); return div.textContent.replace(/\s+/g, ' ').trim(); };
    INDEX = lessons.map(l => {
      const text = txt(l.body);
      div.innerHTML = l.body;
      return { kind: 'l', href: '#/leccion/' + l.id, title: l.title, sub: l.sub, sec: l.sec, where: SECS[l.sec].name, text, n: norm(text), heads: Array.from(div.querySelectorAll('h2, h3')).map(h => h.textContent.trim()) };
    });
    TPS.forEach(t => t.problemas.forEach((pr, i) => { const text = txt(pr.enun); INDEX.push({ kind: 'tp', href: '#/tp/' + t.id, title: 'TP ' + t.n + ' · problema ' + (pr.n || i + 1), sub: t.title, sec: t.sec, where: 'Trabajo práctico', text, n: norm(text), heads: [] }); }));
    EXS.forEach(e => e.problemas.forEach((pr, i) => { const text = txt(pr.enun); INDEX.push({ kind: 'ex', href: '#/examen/' + e.id, title: (e.short || e.title) + ' · problema ' + (i + 1), sub: e.title, sec: 'examenes', where: EX_TIPO[e.tipo], text, n: norm(text), heads: [] }); }));
  }
  function buscar(q) {
    return page('Herramientas', 'Buscar', '', '<input type="search" class="bq" value="' + esc(q || '') + '" placeholder="Por ejemplo: tiro oblicuo, rozamiento, Steiner, Bernoulli" aria-label="Buscar en la guía"><div class="bres" aria-live="polite"></div>');
  }
  function buscarAfter() {
    if (!INDEX) buildIndex();
    const inp = main.querySelector('.bq');
    const run = () => {
      const raw = inp.value.trim(), n = norm(raw);
      if (n.length < 2) { main.querySelector('.bres').innerHTML = '<p class="muted">Escribí al menos dos letras.</p>'; return; }
      const mark = (txt, at, len) => esc(txt.slice(Math.max(0, at - 70), at)) + '<mark>' + esc(txt.slice(at, at + len)) + '</mark>' + esc(txt.slice(at + len, at + len + 90));
      const res = [];
      for (const x of INDEX) {
        let score = 0;
        if (norm(x.title).includes(n)) score += 10;
        if (norm(x.sub).includes(n)) score += 4;
        const hh = x.heads.filter(h => norm(h).includes(n));
        score += hh.length * 3;
        let count = 0, at = x.n.indexOf(n), first = at;
        while (at >= 0 && count < 20) { count++; at = x.n.indexOf(n, at + n.length); }
        score += count;
        if (x.kind !== 'l') score *= 0.6;
        if (score) res.push({ x, score, hh, first, count });
      }
      res.sort((a, b) => b.score - a.score);
      const gl = GLOS.filter(g => norm(g.t + ' ' + g.d).includes(n)).slice(0, 8);
      const lb = Object.keys(LABS).filter(k => !LABS[k].hidden && norm(LABS[k].title + ' ' + LABS[k].desc).includes(n));
      let h = '';
      if (gl.length) h += '<h2 class="sub">En el glosario</h2><dl class="gl">' + gl.map(g => '<dt class="sec-' + g.s + '"><span class="dot"></span>' + esc(g.t) + '</dt><dd>' + esc(g.d) + ' <a href="#/leccion/' + g.l + '">Ir a la lección →</a></dd>').join('') + '</dl>';
      if (lb.length) h += '<h2 class="sub">Simuladores</h2><div class="tiles">' + lb.map(labTile).join('') + '</div>';
      const lr = res.filter(r => r.x.kind === 'l'), pr = res.filter(r => r.x.kind !== 'l').slice(0, 30);
      const item = r => '<li class="sec-' + r.x.sec + '"><a href="' + r.x.href + '"><b>' + esc(r.x.title) + '</b></a> <span class="muted">' + esc(r.x.where) + (r.count ? ' · ' + r.count + (r.count === 1 ? ' coincidencia' : ' coincidencias') : '') + '</span>' +
        (r.hh.length ? '<p class="bh">Secciones: ' + r.hh.map(esc).join(' · ') + '</p>' : '') + (r.first >= 0 ? '<p class="snip">…' + mark(r.x.text, r.first, n.length) + '…</p>' : '') + '</li>';
      h += '<h2 class="sub">Lecciones (' + lr.length + ')</h2>' + (lr.length ? '<ol class="bl">' + lr.map(item).join('') + '</ol>' : '<p class="muted">Ninguna lección menciona «' + esc(raw) + '».</p>');
      if (pr.length) h += '<h2 class="sub">Problemas de TP y de exámenes (' + pr.length + ')</h2><ol class="bl">' + pr.map(item).join('') + '</ol>';
      main.querySelector('.bres').innerHTML = h;
    };
    inp.oninput = () => { history.replaceState(null, '', '#/buscar/' + encodeURIComponent(inp.value.trim())); run(); };
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
    run();
  }

  // ---------- Plan de estudio ----------
  function ring(v, n, label, c) {
    return '<figure class="rg rg-' + c + '"><div class="rg-d" role="progressbar" aria-valuenow="' + v + '" aria-valuemin="0" aria-valuemax="' + n + '" aria-label="' + label + '" style="--p:' + pct(v, n) + '"><b>' + v + '<small>de ' + n + '</small></b></div><figcaption>' + label + '</figcaption></figure>';
  }
  function plan() {
    const stop = p => {
      const P = PARC[p], ls = ofParc(p), st = stats(ls), n = daysTo(store.dates[p]);
      const pend = ls.filter(l => !store.read[l.id]);
      const weak = ls.filter(l => store.best[l.id] !== undefined && store.best[l.id] < 70);
      const ts = tpOf(p), tpPend = ts.reduce((a, t) => a + t.problemas.length - tpDone(t), 0);
      let tip;
      if (n === null) tip = 'Cargá la fecha para ver cuántas lecciones por día te conviene leer.';
      else if (n < 0) tip = 'La fecha ya pasó. Si te toca el recuperatorio, cargá la nueva fecha.';
      else if (!pend.length) tip = 'Ya leíste todo. Usá los días que quedan para resolver parciales viejos, el repaso de lo fallado y las tarjetas.';
      else tip = 'Te quedan <b>' + pend.length + '</b> lecciones por leer y <b>' + tpPend + '</b> problemas de TP en <b>' + n + '</b> ' + (n === 1 ? 'día' : 'días') + ': unas <b>' + Math.max(1, Math.ceil(pend.length / Math.max(1, n - 2))) + '</b> lecciones por día, dejando los dos últimos días para repasar.';
      return '<section class="ptl-stop parc-' + p + '"><span class="ptl-node" aria-hidden="true"></span><div class="ptl-head"><h2>' + P.name + '</h2>' + countdown(p) + '</div>' +
        '<label class="plan-date">Fecha del parcial <input type="date" data-p="' + p + '" value="' + (store.dates[p] || '') + '"></label>' +
        '<p class="tip">' + tip + '</p>' +
        '<div class="ptl-rings">' + ring(st.read, st.lessons, 'lecciones leídas', 'teo') + (ts.length ? ring(ts.reduce((a, t) => a + tpDone(t), 0), ts.reduce((a, t) => a + t.problemas.length, 0), 'problemas de TP', 'tp') : '') + '</div>' +
        (pend.length ? '<p class="lbl">Por leer</p><ol class="plan-list">' + pend.map(l => '<li class="sec-' + l.sec + '"><span class="dot"></span><a href="#/leccion/' + l.id + '">' + l.title + '</a></li>').join('') + '</ol>' : '') +
        (weak.length ? '<p class="lbl">Parciales por debajo del 70 %</p><ol class="plan-list">' + weak.map(l => '<li class="sec-' + l.sec + '"><span class="dot"></span><a href="#/quiz/' + l.id + '">' + l.title + '</a> <span class="badge warn">' + store.best[l.id] + ' %</span></li>').join('') + '</ol>' : '') +
        '<div class="row"><a class="btn" href="#/quiz/sim-' + p + '">Simulacro [parte teórica]</a><a class="btn ghost" href="#/examenes/' + p + '">Exámenes</a><a class="btn ghost" href="#/tarjetas/' + p + '">Tarjetas</a></div></section>';
    };
    return page('Herramientas', 'Plan de estudio', 'Cargá la fecha de cada parcial y la guía te dice cuánto te falta y qué conviene repasar. Todo queda guardado en este navegador.',
      '<div class="ptl"><div class="ptl-today"><span class="ptl-node" aria-hidden="true"></span><b>Hoy</b></div>' + stop('p1') + stop('p2') + '</div>');
  }
  function planAfter() {
    main.querySelectorAll('input[type=date]').forEach(i => {
      i.onchange = () => { if (i.value) store.dates[i.dataset.p] = i.value; else delete store.dates[i.dataset.p]; save(); draw(); };
    });
  }

  // ---------- Cuestionarios ----------
  let quiz = null;
  const kindOf = q => q.kind || (q.vf ? 'vf' : 'mc');
  const stripTags = s => String(s).replace(/<[^>]*>/g, '');
  const normTxt = s => norm(stripTags(s)).replace(/[^a-z0-9λ]/g, '');
  const rightOf = q => (q.vf ? (q.a ? 0 : 1) : (q.right || 0));
  const sameSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));
  const rightText = q => {
    const k = kindOf(q);
    if (k === 'vf') return q.a ? 'Verdadero' : 'Falso. ' + (q.j || '');
    if (k === 'x') return q.a.map(i => q.o[i]).join(' · ');
    if (k === 'match') return q.items.map(it => it[0] + ' → ' + [].concat(it[1]).join(' o ')).join(' · ');
    if (k === 'fill') return q.blanks.map(b => b.k + ': ' + b.a[0]).join(' · ');
    return q.o[q.right || 0];
  };
  const itemOpts = (q, it) => it[2] || q.opts || [];
  function buildQuiz(id) {
    let pool, title, sec = '', back = '#/practica', keep = true;
    if (byId[id]) { pool = allQ([byId[id]]); title = byId[id].title; sec = byId[id].sec; back = '#/leccion/' + id; }
    else if (qzById[id]) { const z = qzById[id]; pool = allQ([z]); title = z.title; sec = z.sec; back = '#/parciales/' + SECS[z.sec].p; }
    else if (/^sim-/.test(id) && SECS[id.slice(4)]) { sec = id.slice(4); pool = shuffle(allQ(ofSec(sec).concat(QZL.filter(z => z.sec === sec)))).slice(0, 15); title = 'Simulacro de ' + SECS[sec].name; back = '#/' + sec; }
    else if (/^sim-/.test(id) && PARC[id.slice(4)]) { const p = id.slice(4); pool = shuffle(allQ(ofParc(p).concat(qzOfParc(p)))).slice(0, 20); title = 'Simulacro del ' + PARC[p].short + ' [parte teórica]'; back = '#/' + p; sec = PARC[p].secs[0]; }
    else if (id === 'final') { pool = shuffle(allQ(lessons.concat(QZL))).slice(0, 25); title = 'Simulacro general'; }
    else if (/^repaso/.test(id)) {
      const f = id.split('-')[1] || '';
      const ls = !f ? lessons.concat(QZL) : PARC[f] ? ofParc(f).concat(qzOfParc(f)) : SECS[f] ? ofSec(f).concat(QZL.filter(z => z.sec === f)) : null;
      if (!ls) return null;
      pool = failedIn(ls).map(q => qById[q]);
      title = 'Repaso de lo fallado' + (f ? ': ' + (PARC[f] ? PARC[f].name : SECS[f].name) : '');
      keep = false;
      if (SECS[f]) sec = f;
    } else return null;
    return { id, title, sec, back, keep, queue: shuffle(pool).map(x => ({ x, retry: false })), pos: 0, total: pool.length, firstOk: 0, missed: [], cur: null };
  }
  function quizBody(q, c, done) {
    const kind = kindOf(q);
    if (kind === 'x') {
      return '<p class="muted">Elegí todas las correctas.</p><div class="opts">' + q.o.map((o, i) => {
        const on = c.sel.includes(i), right = q.a.includes(i); let cls = 'opt' + (on ? ' sel' : '');
        if (done) cls = 'opt' + (right ? ' right' : on ? ' wrong' : ' dim');
        return '<button type="button" class="' + cls + '" data-x="' + i + '"' + (done ? ' disabled' : '') + '><span class="key">' + (on && !done ? '✓' : i + 1) + '</span><span class="otext">' + o + '</span></button>';
      }).join('') + '</div>' + (done ? '' : '<div class="row"><button type="button" class="btn" id="x-btn"' + (c.sel.length ? '' : ' disabled') + '>Corregir</button></div>');
    }
    if (kind === 'match') {
      return '<div class="mtable">' + q.items.map((it, i) => {
        const opts = itemOpts(q, it), v = c.vals[i]; const ok = done && [].concat(it[1]).includes(opts[v]);
        return '<div class="mrow' + (done ? (ok ? ' right' : ' wrong') : '') + '"><span class="ml">' + it[0] + '</span><select data-m="' + i + '"' + (done ? ' disabled' : '') + '><option value="">Elegí…</option>' + opts.map((o, k) => '<option value="' + k + '"' + (String(v) === String(k) ? ' selected' : '') + '>' + esc(stripTags(o)) + '</option>').join('') + '</select>' + (done && !ok ? '<span class="mfix">→ ' + [].concat(it[1]).join(' o ') + '</span>' : '') + '</div>';
      }).join('') + '</div>' + (done ? '' : '<div class="row"><button type="button" class="btn" id="m-btn"' + (q.items.every((_, i) => c.vals[i] !== undefined && c.vals[i] !== '') ? '' : ' disabled') + '>Corregir</button></div>');
    }
    if (kind === 'fill') {
      return '<div class="mtable">' + q.blanks.map((b, i) => '<div class="mrow' + (done ? (c.fillOk && c.fillOk[i] ? ' right' : ' wrong') : '') + '"><span class="ml">' + b.k + '</span><input type="text" data-f="' + i + '" value="' + esc(c.vals[i] || '') + '"' + (done ? ' disabled' : '') + ' autocomplete="off" spellcheck="false">' + (done && !(c.fillOk && c.fillOk[i]) ? '<span class="mfix">→ ' + esc(b.a[0]) + '</span>' : '') + '</div>').join('') + '</div>' + (done ? '' : '<div class="row"><button type="button" class="btn" id="f-btn">Corregir</button></div>');
    }
    const vf = kind === 'vf', right = rightOf(q), qo = vf ? ['Verdadero', 'Falso'] : q.o;
    return '<div class="opts">' + c.order.map((oi, k) => {
      let cls = 'opt';
      if (done) cls += oi === right ? ' right' : oi === c.chosen ? ' wrong' : ' dim';
      else if (c.stage === 'just') cls += oi === 1 ? ' sel' : ' dim';
      return '<button type="button" class="' + cls + '" data-o="' + oi + '"' + (done || c.stage === 'just' ? ' disabled' : '') + '><span class="key">' + (k + 1) + '</span><span class="otext">' + qo[oi] + '</span></button>';
    }).join('') + '</div>';
  }
  function quizView() {
    const z = quiz;
    if (!z.total) return '<header class="page-head"><p class="over">Práctica</p><h1>' + z.title + '</h1><p class="lead">No hay preguntas para mostrar todavía. Hacé un parcial o un simulacro y las que falles van a aparecer en el repaso.</p><p><a class="btn" href="#/practica">Ir a la práctica</a></p></header>';
    if (z.pos >= z.queue.length) return quizEnd();
    const item = z.queue[z.pos], q = item.x.q, kind = kindOf(q), vf = kind === 'vf', L = item.x.lesson;
    if (!z.cur || z.cur.item !== item) z.cur = { item, order: vf ? [0, 1] : kind === 'mc' && !q.noShuffle ? shuffle(q.o.map((_, i) => i)) : (q.o || []).map((_, i) => i), chosen: null, stage: null, just: '', sel: [], vals: [], ok: null };
    const c = z.cur, done = c.chosen !== null, retries = z.queue.length - z.total;
    let fb = '', justBox = '';
    if (!done && c.stage === 'just') justBox = '<div class="just"><label for="just-t">Marcaste falso: justificá por qué</label><textarea id="just-t" placeholder="Escribí la justificación con tus palabras (mínimo una oración)"></textarea><div class="row"><button type="button" class="btn" id="just-btn" disabled>Corregir</button><button type="button" class="btn ghost" id="just-cancel">Cambiar la respuesta</button></div></div>';
    if (done) {
      const ok = c.ok;
      fb = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '"><strong>' + (ok ? (c.recovered ? 'Correcto. Sale de tu lista de repaso.' : item.retry ? 'Correcto esta vez. Queda en el repaso para confirmarla otro día.' : 'Correcto.') : 'Incorrecto. Te la vuelvo a preguntar al final.') + '</strong>' +
        (vf && c.chosen === 1 && c.just ? '<p class="mine"><b>Tu justificación:</b> ' + esc(c.just) + '</p>' : '') + (vf && !q.a && q.j ? '<p><b>Justificación correcta:</b> ' + q.j + '</p>' : '') +
        (!ok && kind !== 'vf' && kind !== 'mc' ? '<p><b>Respuesta correcta:</b> ' + rightText(q) + '</p>' : '') + (q.e && !(vf && !q.a && q.j === q.e) ? '<p>' + q.e + '</p>' : '') +
        (L.qz ? '<p class="muted">Del parcial: <a href="#/parciales/' + SECS[L.sec].p + '">' + L.title + '</a></p>' : '<p class="muted">De la lección: <a href="#/leccion/' + L.id + '">' + L.title + '</a></p>') + '</div>' +
        '<div class="row end"><button type="button" class="btn" id="next-btn">' + (z.pos + 1 >= z.queue.length ? 'Ver el resultado' : 'Siguiente') + ' →</button></div>';
    }
    const kindBadge = { vf: 'Verdadero o falso', x: 'Varias correctas', match: 'Emparejar', fill: 'Completar' }[kind];
    return '<div class="quiz sec-' + L.sec + '"><nav class="crumbs"><a href="' + z.back + '">← Salir</a> / ' + z.title + '</nav>' +
      '<div class="quiz-top"><span>Pregunta ' + (z.pos + 1) + ' de ' + z.queue.length + (retries ? ' <span class="muted">(incluye ' + retries + (retries === 1 ? ' reintento' : ' reintentos') + ')</span>' : '') + '</span>' +
      '<span><span class="badge">' + SECS[L.sec].name + '</span>' + (item.retry ? '<span class="badge warn">Reintento</span>' : '') + '</span></div>' + bar(pct(z.pos, z.queue.length), 'Avance del parcial') +
      '<h2 class="qtext">' + (kindBadge ? '<span class="badge">' + kindBadge + '</span> ' : '') + q.q + '</h2>' + (q.imgs || []).map(s => '<figure class="qimg"><img src="' + s + '" alt="Figura de la consigna" loading="lazy"></figure>').join('') + quizBody(q, c, done) + justBox + fb + '</div>';
  }
  function pick(oi) {
    const c = quiz.cur;
    if (c.chosen !== null) return;
    if (c.item.x.q.vf && oi === 1) { c.stage = 'just'; draw(); const t = document.getElementById('just-t'); if (t) t.focus(); return; }
    answer(oi);
  }
  function answer(oi) { const c = quiz.cur; if (c.chosen !== null) return; c.chosen = oi; finish(oi === rightOf(c.item.x.q)); }
  function finish(ok) {
    const z = quiz, c = z.cur, item = c.item, qid = item.x.qid;
    c.ok = ok; store.seen[qid] = true;
    if (ok) {
      if (!item.retry) { z.firstOk++; if (store.fail[qid]) { delete store.fail[qid]; c.recovered = true; } }
    } else {
      store.fail[qid] = (store.fail[qid] || 0) + 1;
      if (!item.retry) z.missed.push(item.x);
      z.queue.push({ x: item.x, retry: true });
    }
    save();
    draw();
    const nb = document.getElementById('next-btn');
    if (nb) nb.focus();
  }
  function gradeX() { const c = quiz.cur, q = c.item.x.q; if (c.chosen !== null || !c.sel.length) return; c.chosen = true; finish(sameSet(new Set(c.sel), new Set(q.a))); }
  function gradeM() { const c = quiz.cur, q = c.item.x.q; if (c.chosen !== null) return; c.chosen = true; finish(q.items.every((it, i) => [].concat(it[1]).includes(itemOpts(q, it)[c.vals[i]]))); }
  function gradeF() { const c = quiz.cur, q = c.item.x.q; if (c.chosen !== null) return; c.chosen = true; c.fillOk = q.blanks.map((b, i) => b.a.some(a => normTxt(a) === normTxt(c.vals[i] || ''))); finish(c.fillOk.every(Boolean)); }
  function quizEnd() {
    const z = quiz, p = pct(z.firstOk, z.total);
    if (z.keep && !z.saved) { if (byId[z.id] || qzById[z.id]) store.best[z.id] = Math.max(store.best[z.id] || 0, p); z.saved = true; save(); }
    const msg = p === 100 ? 'Impecable.' : p >= 70 ? 'Bien. Repasá las que fallaste y queda cerrado.' : 'Todavía falta. Releé la lección y volvé a intentarlo.';
    const missed = z.missed.length ? '<h2 class="sub">Las que fallaste al primer intento</h2><ul class="missed">' + z.missed.map(x => '<li><p class="mq">' + x.q.q + '</p><p><span class="badge ok">Respuesta</span> ' + rightText(x.q) + '</p><p class="muted">' + (x.q.e || '') + ' ' + (x.lesson.qz ? '<a href="#/parciales/' + SECS[x.lesson.sec].p + '">Ver los parciales</a>' : '<a href="#/leccion/' + x.lesson.id + '">Ver la lección</a>') + '</p></li>').join('') + '</ul>' : '';
    const nf = Object.keys(store.fail).filter(q => qById[q]).length;
    return '<div class="quiz"><header class="page-head"><p class="over">' + z.title + '</p><h1>' + z.firstOk + ' de ' + z.total + ' al primer intento</h1>' + bar(p, 'Resultado') + '<p class="lead">' + p + ' %. ' + msg + '</p></header>' +
      '<div class="row">' + (nf ? '<a class="btn" href="#/quiz/repaso" data-restart="repaso">Repasar las falladas (' + nf + ')</a>' : '') + '<a class="btn ghost" href="#/quiz/' + z.id + '" data-restart="' + z.id + '">Hacerlo de nuevo</a><a class="btn ghost" href="' + z.back + '">Volver</a></div>' + missed + '</div>';
  }

  // ---------- Parciales teóricos de la cátedra (quizzes 1 a 44) ----------
  const qzRow = z => {
    const best = store.best[z.id];
    return '<li class="lesson-row sec-quizzes"><span class="num">' + z.n + '</span><div class="lr-main"><a class="lr-title" href="#/quiz/' + z.id + '">' + z.short + '</a><p>' + SECS[z.sec].name + '</p><p class="lr-meta">' +
      (best !== undefined ? '<span class="badge ' + (best >= 70 ? 'ok' : 'warn') + '">Mejor nota: ' + best + ' %</span>' : '<span class="badge">Sin hacer</span>') + '<span class="muted">' + z.quiz.length + ' preguntas</span></p></div><div class="lr-actions"><a class="btn" href="#/quiz/' + z.id + '">Hacer el parcial</a></div></li>';
  };
  function qzPage(p) {
    const P = PARC[p]; if (!P) return notFound();
    const zs = qzOfParc(p), nq = zs.reduce((a, z) => a + z.quiz.length, 0);
    return '<nav class="crumbs"><a href="#/' + p + '">' + P.name + '</a> / Quizzes</nav><header class="page-head parc-' + p + '"><p class="over">' + P.short + '</p><h1>Quizzes</h1><p class="lead">Los ' + zs.length + ' quizzes de Moodle que tomó la cátedra, con ' + nq + ' preguntas: verdadero o falso, opción múltiple, varias correctas, emparejar y completar. En el verdadero o falso hay que justificar cuando se marca falso, y la explicación aparece debajo de la misma pregunta.</p></header>' +
      P.secs.map(s => { const l = zs.filter(z => z.sec === s); return l.length ? '<section class="sec-' + s + ' parc-sec"><h2 class="sub"><span class="glyph-inline" aria-hidden="true">' + SECS[s].glyph + '</span> ' + SECS[s].name + ' <small class="muted">' + SECS[s].long + '</small></h2><ol class="lesson-list">' + l.map(qzRow).join('') + '</ol></section>' : ''; }).join('') +
      '<div class="row end"><a class="btn" href="#/quiz/sim-' + p + '">Simulacro del ' + P.short + ' [parte teórica] (20 preguntas)</a></div>';
  }
  function sideQz(p, r, cur) {
    const zs = qzOfParc(p), curQ = r.name === 'quiz' && qzById[r.arg] ? qzById[r.arg] : null;
    return sideBlock('qz-' + p, 'sec-quizzes', '#/parciales/' + p, 'Quizzes', zs.map(z => ({ href: '#/quiz/' + z.id, n: z.n, title: z.short, on: curQ === z, done: (store.best[z.id] || 0) >= 70 })), cur, !!(curQ && SECS[curQ.sec].p === p) || r.name === 'parciales' && r.arg === p, 'qz');
  }

  // ---------- Router ----------
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const i = h.indexOf('/');
    const name = (i < 0 ? h : h.slice(0, i)) || 'home';
    let arg = i < 0 ? '' : h.slice(i + 1);
    try { arg = decodeURIComponent(arg); } catch (e) { /* se usa tal cual */ }
    return { name, arg };
  }
  let lastHash = null;
  function draw() {
    const r = route();
    let html, after = null, sec = '';
    if (window.stopLabs) window.stopLabs();
    if (r.name !== 'tarjetas') fc = null;
    if (r.name === 'quiz') {
      if (!quiz || quiz.id !== r.arg || quiz.hash !== location.hash) { quiz = buildQuiz(r.arg); if (quiz) quiz.hash = location.hash; }
      html = quiz ? quizView() : notFound();
      sec = quiz ? quiz.sec : '';
    } else {
      quiz = null;
      if (r.name === 'home') { html = home(); after = homeAfter; }
      else if (PARC[r.name]) { html = parcial(r.name); sec = 'parc-' + r.name; }
      else if (SECS[r.name]) { html = section(r.name); sec = r.name; }
      else if (r.name === 'leccion') { html = lesson(r.arg); sec = byId[r.arg] ? byId[r.arg].sec : ''; after = () => lessonAfter(r.arg); }
      else if (r.name === 'tps') { html = tpsPage(r.arg); sec = 'tps'; }
      else if (r.name === 'tp') { html = tpPage(r.arg); sec = tpById[r.arg] ? tpById[r.arg].sec : ''; after = probAfter; }
      else if (r.name === 'parciales') { html = qzPage(r.arg); sec = 'examenes'; }
      else if (r.name === 'examenes') { html = examenesPage(r.arg); sec = 'examenes'; }
      else if (r.name === 'examen') { html = examenPage(r.arg); sec = 'examenes'; after = probAfter; }
      else if (r.name === 'practica') html = practica();
      else if (r.name === 'labs') html = labsPage();
      else if (r.name === 'lab') { html = labPage(r.arg); sec = LABS[r.arg] ? LABS[r.arg].sec : ''; }
      else if (r.name === 'tarjetas') { const f = PARC[r.arg] || SECS[r.arg] ? r.arg : ''; html = tarjetas(f); sec = SECS[f] ? f : ''; }
      else if (r.name === 'glosario') { html = glosario(); after = glosarioAfter; }
      else if (r.name === 'buscar') { html = buscar(r.arg); after = buscarAfter; }
      else if (r.name === 'plan') { html = plan(); after = planAfter; }
      else if (r.name === 'formulario') { html = page('Machete', 'Resumen de la materia', 'Definiciones, notación y esquemas ordenados por unidad. Ideal para la víspera; no reemplaza a las lecciones.', '<div class="prose wide formulario">' + (NEW.pages.formulario || '') + '</div>'); after = () => buildToc('Unidades', '.prose > h2'); }
      else if (r.name === 'material') html = page('Material de estudio', 'Apuntes de la cátedra', 'Los PDF de la carpeta de la cátedra, cargados como páginas.', '<div class="prose wide">' + (NEW.pages.material || '') + '</div>');
      else if (r.name === 'biblio') html = page('Bibliografía', 'De dónde sale cada cosa', 'El material de la cátedra, los libros del programa y qué leer para cada unidad.', '<div class="prose wide">' + (NEW.pages.biblio || '') + '</div>');
      else html = notFound();
    }
    if (r.name === 'quiz') sec = 'quizzes'; else if (r.name === 'tp' || r.name === 'tps') sec = 'tps'; else if (r.name === 'lab' || r.name === 'labs') sec = 'simuladores';
    document.body.dataset.sec = sec;
    main.innerHTML = html;
    window.mountLabs(main);
    main.querySelectorAll('.prose table').forEach(t => { if (t.closest('.lab')) return; const w = document.createElement('div'); w.className = 'table-wrap'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
    if (after) after();
    renderSide(r);
    document.querySelectorAll('.bnav [data-r]').forEach(x => x.classList.toggle('on', x.dataset.r.split(',').indexOf(r.name) >= 0));
    const titles = { home: '', practica: 'Práctica', labs: 'Simuladores', formulario: 'Machete', material: 'Material de estudio', biblio: 'Bibliografía', tarjetas: 'Tarjetas de memoria', glosario: 'Glosario', buscar: 'Buscar', plan: 'Plan de estudio', tps: 'Trabajos prácticos', examenes: 'Exámenes resueltos', parciales: 'Quizzes' };
    const t = r.name === 'tp' && tpById[r.arg] ? tpById[r.arg].title : r.name === 'examen' && exById[r.arg] ? exById[r.arg].title : r.name === 'leccion' && byId[r.arg] ? byId[r.arg].title : r.name === 'quiz' && quiz ? quiz.title : r.name === 'lab' && LABS[r.arg] ? LABS[r.arg].title : PARC[r.name] ? PARC[r.name].name : SECS[r.name] ? SECS[r.name].name : titles[r.name] || '';
    document.title = (t ? t + ' · ' : '') + 'Sintaxiando';
    if (lastHash !== location.hash) {
      const sameSearch = lastHash && /^#\/buscar/.test(lastHash) && /^#\/buscar/.test(location.hash);
      if (!sameSearch) window.scrollTo(0, 0);
      lastHash = location.hash;
    }
  }

  main.addEventListener('click', e => {
    const opt = e.target.closest('.opt');
    if (e.target.id === 'just-btn' && quiz) { const t = document.getElementById('just-t'); quiz.cur.just = t.value.trim(); answer(1); return; }
    if (e.target.id === 'just-cancel' && quiz) { quiz.cur.stage = null; draw(); return; }
    const xo = e.target.closest('[data-x]');
    if (xo && quiz && quiz.cur && quiz.cur.chosen === null) { const i = +xo.dataset.x, a = quiz.cur.sel, k = a.indexOf(i); if (k < 0) a.push(i); else a.splice(k, 1); draw(); return; }
    if (e.target.id === 'x-btn' && quiz) { gradeX(); return; }
    if (e.target.id === 'm-btn' && quiz) { gradeM(); return; }
    if (e.target.id === 'f-btn' && quiz) { gradeF(); return; }
    if (opt && quiz && opt.dataset.o !== undefined) { pick(+opt.dataset.o); return; }
    if (e.target.id === 'next-btn' && quiz) { quiz.pos++; draw(); window.scrollTo(0, 0); return; }
    const rs = e.target.closest('[data-restart]');
    if (rs) { quiz = null; if (location.hash === rs.getAttribute('href')) { e.preventDefault(); draw(); window.scrollTo(0, 0); } return; }
    if (e.target.closest('#fc-card') || e.target.id === 'fc-flip') { if (fc) { fc.flip = !fc.flip; draw(); } return; }
    const fa = e.target.closest('[data-fc]');
    if (fa && fc) { fcAnswer(+fa.dataset.fc); return; }
    if (e.target.id === 'fc-again') { fc = null; draw(); return; }
    const sh = e.target.closest('[data-show]');
    if (sh) {
      const box = document.getElementById(sh.dataset.show);
      if (box) { box.hidden = !box.hidden; sh.classList.toggle('on', !box.hidden); sh.textContent = sh.textContent.replace(/^(Ver|Ocultar)/, box.hidden ? 'Ver' : 'Ocultar'); if (!box.hidden) window.mountLabs(box); }
      return;
    }
    if (e.target.id === 'reset-btn') {
      if (window.confirm('¿Borrar las lecciones leídas, las notas, las tarjetas, los problemas marcados y la lista de preguntas falladas? No se puede deshacer.')) { const d = store.dates; store = fresh(); store.dates = d; save(); draw(); }
    }
  });
  main.addEventListener('input', e => { if (e.target.id === 'just-t') { const b = document.getElementById('just-btn'); if (b) b.disabled = e.target.value.trim().length < 12; } });
  main.addEventListener('change', e => { const t = e.target; if (quiz && quiz.cur && t.matches && t.matches('select[data-m]')) { quiz.cur.vals[+t.dataset.m] = t.value; const q = quiz.cur.item.x.q, b = document.getElementById('m-btn'); if (b) b.disabled = !q.items.every((_, i) => quiz.cur.vals[i] !== undefined && quiz.cur.vals[i] !== ''); } });
  main.addEventListener('input', e => { const t = e.target; if (quiz && quiz.cur && t.matches && t.matches('input[data-f]')) quiz.cur.vals[+t.dataset.f] = t.value; });
  document.addEventListener('keydown', e => {
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    if (e.key === '/' && !e.ctrlKey && !e.metaKey) { const q = document.getElementById('side-q'); if (q) { e.preventDefault(); document.body.classList.add('side-open'); q.focus(); } return; }
    if (e.key === 'Escape') document.body.classList.remove('side-open');
    if (quiz && quiz.cur && quiz.cur.chosen === null && quiz.cur.stage !== 'just' && ['mc', 'vf'].includes(kindOf(quiz.cur.item.x.q)) && /^[1-4]$/.test(e.key)) { const oi = quiz.cur.order[+e.key - 1]; if (oi !== undefined) pick(oi); return; }
    if (fc && route().name === 'tarjetas' && fc.i < fc.queue.length) {
      if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest && e.target.closest('a')) return; e.preventDefault(); fc.flip = !fc.flip; draw(); }
      else if (fc.flip && /^[1-3]$/.test(e.key)) fcAnswer(+e.key - 1);
    }
  });
  window.addEventListener('hashchange', draw);

  // ---------- Botón ♥: datos del autor ----------
  const meBtn = document.getElementById('me-btn'), mePop = document.getElementById('me-pop');
  if (meBtn && mePop) {
    const abrir = v => { mePop.hidden = !v; meBtn.setAttribute('aria-expanded', String(v)); };
    meBtn.onclick = e => { e.stopPropagation(); abrir(mePop.hidden); };
    document.addEventListener('click', e => { if (!mePop.hidden && !mePop.contains(e.target)) abrir(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mePop.hidden) { abrir(false); meBtn.focus(); } });
  }

  // ---------- Tema ----------
  const tbtn = document.getElementById('theme-btn');
  const applyTheme = t => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; window.dispatchEvent(new Event('themechange')); };
  let theme = null;
  try { theme = localStorage.getItem('sintaxiando-tema'); } catch (e) { /* sin almacenamiento */ }
  applyTheme(theme);
  if (tbtn) tbtn.onclick = () => {
    const dark = theme ? theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme = dark ? 'light' : 'dark';
    applyTheme(theme);
    try { localStorage.setItem('sintaxiando-tema', theme); } catch (e) { /* idem */ }
  };

  window.NEWAPP = { SECS, PARC, quiz: () => quiz };
  draw();
})();
