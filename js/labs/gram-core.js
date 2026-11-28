/* Núcleo de gramáticas independientes del contexto: lectura, simplificación, FNC, FNG y verificación por enumeración.
   Sin dependencias del navegador, para poder probarlo con Node. Una gramática es { axiom, order: [N…], rules: { N: [[símbolo…]…] } }.
   Los no terminales son una mayúscula seguida de dígitos o apóstrofes (S, S1, F'); todo lo demás es terminal; λ es la palabra vacía. */
(function (root) {
  'use strict';
  const isNT = s => /^[A-Z][0-9']*$/.test(s);
  const tok = str => {
    const out = []; let i = 0; str = str.replace(/\s+/g, '').replace(/lambda/gi, 'λ');
    while (i < str.length) {
      const c = str[i];
      if (/[A-Z]/.test(c)) { let j = i + 1; while (j < str.length && /[0-9'’]/.test(str[j])) j++; out.push(str.slice(i, j).replace('’', "'")); i = j; }
      else if (c === 'λ' || c === 'Λ') i++;
      else { out.push(c); i++; }
    }
    return out;
  };
  function parse(text) {
    const g = { axiom: null, order: [], rules: {} };
    text.split(/\n/).forEach(line => {
      line = line.trim(); if (!line) return;
      const m = line.split(/→|->|➔|::=/); if (m.length < 2) return;
      const N = m[0].trim(); if (!isNT(N)) return;
      if (!g.axiom) g.axiom = N;
      if (!g.rules[N]) { g.rules[N] = []; g.order.push(N); }
      m.slice(1).join('→').split('|').forEach(alt => { const r = tok(alt); if (!g.rules[N].some(x => x.join(' ') === r.join(' '))) g.rules[N].push(r); });
    });
    return g;
  }
  const clone = g => ({ axiom: g.axiom, order: g.order.slice(), rules: Object.fromEntries(Object.entries(g.rules).map(([k, v]) => [k, v.map(r => r.slice())])) });
  const show = r => (r.length ? r.join('') : 'λ');
  const format = g => g.order.filter(N => g.rules[N] && g.rules[N].length).map(N => N + ' → ' + g.rules[N].map(show).join(' | ')).join('\n');
  const addRule = (g, N, r) => { if (!g.rules[N]) { g.rules[N] = []; g.order.push(N); } if (!g.rules[N].some(x => x.join(' ') === r.join(' '))) g.rules[N].push(r); };
  const freshName = (g, prefer) => {
    const used = new Set(g.order); Object.values(g.rules).forEach(rs => rs.forEach(r => r.forEach(s => used.add(s))));
    for (const p of prefer) if (isNT(p) && !used.has(p)) return p;
    for (const L of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') if (!used.has(L)) return L;
    let k = 1; while (used.has('N' + k)) k++; return 'N' + k;
  };

  // ---------- Simplificación ----------
  function generating(g) {
    const gen = new Set(); let ch = true;
    while (ch) { ch = false; for (const N of g.order) if (!gen.has(N) && (g.rules[N] || []).some(r => r.every(s => !isNT(s) || gen.has(s)))) { gen.add(N); ch = true; } }
    return gen;
  }
  function reachable(g) {
    const rs = new Set([g.axiom]), st = [g.axiom];
    while (st.length) { const N = st.pop(); (g.rules[N] || []).forEach(r => r.forEach(s => { if (isNT(s) && !rs.has(s)) { rs.add(s); st.push(s); } })); }
    return rs;
  }
  function nullable(g) {
    const nu = new Set(); let ch = true;
    while (ch) { ch = false; for (const N of g.order) if (!nu.has(N) && (g.rules[N] || []).some(r => r.every(s => isNT(s) && nu.has(s)))) { nu.add(N); ch = true; } }
    return nu;
  }
  function removeUseless(g) {
    const h = clone(g), gen = generating(h);
    for (const N of h.order) h.rules[N] = (h.rules[N] || []).filter(r => r.every(s => !isNT(s) || gen.has(s)));
    h.order = h.order.filter(N => gen.has(N));
    const re = reachable(h); h.order = h.order.filter(N => re.has(N));
    for (const N of Object.keys(h.rules)) if (!h.order.includes(N)) delete h.rules[N];
    return h;
  }
  function simplify(g0) {
    const steps = []; let g = clone(g0);
    steps.push({ t: 'Gramática de partida', g: clone(g) });
    const gen = generating(g), re0 = null;
    let h = removeUseless(g);
    const removedN = g.order.filter(N => !h.order.includes(N));
    steps.push({ t: '1. Eliminar las reglas innecesarias', note: removedN.length ? 'Se eliminan los no terminales que no generan palabras o que no se alcanzan desde el axioma: ' + removedN.join(', ') + '.' : 'No hay reglas innecesarias.', g: clone(h) });
    g = h;
    const nu = nullable(g), lang_lambda = nu.has(g.axiom);
    const onRight = g.order.some(N => g.rules[N].some(r => r.includes(g.axiom)));
    if (lang_lambda && onRight) {
      const S1 = freshName(g, [g.axiom + '1', 'R', 'S0']);
      g.order.unshift(S1); g.rules[S1] = [[g.axiom], []]; g.axiom = S1;
      steps.push({ t: '2. Considerar la generación de la palabra vacía', note: 'λ pertenece al lenguaje y el axioma aparece a la derecha de una regla: se agrega el axioma nuevo ' + S1 + ' → S | λ.', g: clone(g) });
    } else steps.push({ t: '2. Considerar la generación de la palabra vacía', note: lang_lambda ? 'λ pertenece al lenguaje y el axioma no aparece a la derecha: se conserva S → λ.' : 'λ no pertenece al lenguaje: no hay nada que considerar.', g: clone(g) });
    // borrado
    const nu2 = nullable(g);
    const A = [...nu2].filter(N => N !== g.axiom || false);
    const keepAxLambda = lang_lambda;
    const ng = { axiom: g.axiom, order: g.order.slice(), rules: {} };
    for (const N of g.order) {
      ng.rules[N] = [];
      for (const r of g.rules[N]) {
        if (!r.length) continue;
        let outs = [[]];
        for (const s of r) { const next = []; for (const o of outs) { next.push(o.concat([s])); if (isNT(s) && nu2.has(s)) next.push(o.slice()); } outs = next; }
        for (const o of outs) if (o.length && !ng.rules[N].some(x => x.join(' ') === o.join(' '))) ng.rules[N].push(o);
      }
    }
    if (keepAxLambda) ng.rules[ng.axiom].push([]);
    steps.push({ t: '3. Eliminar las reglas de borrado', note: nu2.size ? 'No terminales anulables: ' + [...nu2].join(', ') + '. Cada regla se reemplaza por las que resultan de omitir los anulables.' : 'No hay reglas de borrado.', g: clone(ng) });
    g = ng;
    // redenominación
    const unit = {};
    for (const N of g.order) { const cl = new Set([N]); let ch = true; while (ch) { ch = false; for (const X of [...cl]) for (const r of g.rules[X] || []) if (r.length === 1 && isNT(r[0]) && !cl.has(r[0])) { cl.add(r[0]); ch = true; } } unit[N] = cl; }
    const ug = { axiom: g.axiom, order: g.order.slice(), rules: {} };
    for (const N of g.order) {
      ug.rules[N] = [];
      for (const X of unit[N]) for (const r of g.rules[X] || []) if (!(r.length === 1 && isNT(r[0]))) { if (!ug.rules[N].some(x => x.join(' ') === r.join(' '))) ug.rules[N].push(r.slice()); }
    }
    const notes = g.order.map(N => 'Unitario(' + N + ') = {' + [...unit[N]].filter(x => x !== N).join(', ') + '}').join(' · ');
    steps.push({ t: '4. Eliminar las reglas de redenominación', note: notes, g: clone(ug) });
    return { steps, g: ug };
  }

  // ---------- FNC ----------
  function fnc(gs) {
    const steps = []; const g = clone(gs);
    steps.push({ t: 'GIC simplificada', g: clone(g) });
    const tmap = {};
    const termNT = t => {
      if (tmap[t]) return tmap[t];
      const name = freshName(g, [t.toUpperCase(), t.toUpperCase() + '1']);
      tmap[t] = name; g.order.push(name); g.rules[name] = []; return name;
    };
    for (const N of g.order.slice()) {
      g.rules[N] = g.rules[N].map(r => r.length >= 2 ? r.map(s => (isNT(s) ? s : termNT(s))) : r);
    }
    Object.entries(tmap).forEach(([t, N]) => { g.rules[N] = [[t]]; });
    steps.push({ t: 'FNC tipo 0: terminales reemplazados por no terminales', note: Object.keys(tmap).length ? Object.entries(tmap).map(([t, N]) => N + ' → ' + t).join(', ') + '.' : 'No hacía falta.', g: clone(g) });
    const suff = {};
    const pref = ['V', 'W', 'U', 'T', 'Q', 'P', 'M', 'L', 'K'];
    const split = (r) => { // r: lista de >=3 no terminales -> [r0, V]
      const key = r.slice(1).join(' ');
      if (r.length === 2) return r;
      if (!suff[key]) { const v = freshName(g, pref); suff[key] = v; g.order.push(v); g.rules[v] = []; g.rules[v].push(split(r.slice(1))); }
      return [r[0], suff[key]];
    };
    for (const N of g.order.slice()) {
      const out = [];
      for (const r of g.rules[N]) { if (r.length > 2) out.push(split(r)); else out.push(r); }
      g.rules[N] = out;
    }
    steps.push({ t: 'Reducción de la longitud de las reglas', note: Object.keys(suff).length ? 'Se agregan no terminales auxiliares: ' + Object.values(suff).join(', ') + '.' : 'Todas las reglas ya tienen a lo sumo dos símbolos.', g: clone(g) });
    return { steps, g };
  }

  // ---------- FNG ----------
  function fng(gs) {
    const steps = []; let g = clone(gs);
    steps.push({ t: 'GIC simplificada', g: clone(g) });
    const axLambda = (g.rules[g.axiom] || []).some(r => !r.length);
    if (axLambda) g.rules[g.axiom] = g.rules[g.axiom].filter(r => r.length);
    const orig = g.order.slice();
    const primed = [];
    const rules = g.rules;
    const subst = (r, j) => rules[j].map(b => b.concat(r.slice(1)));
    for (let i = 0; i < orig.length; i++) {
      const Ai = orig[i];
      for (let j = 0; j < i; j++) {
        const Aj = orig[j]; const nr = [];
        for (const r of rules[Ai]) { if (r.length && r[0] === Aj) subst(r, Aj).forEach(x => nr.push(x)); else nr.push(r); }
        rules[Ai] = dedupe(nr);
      }
      const rec = rules[Ai].filter(r => r.length && r[0] === Ai), non = rules[Ai].filter(r => !(r.length && r[0] === Ai));
      if (rec.length) {
        const Np = Ai + "'";
        const nn = []; non.forEach(b => { nn.push(b.slice()); nn.push(b.concat([Np])); });
        rules[Ai] = dedupe(nn);
        const pp = []; rec.forEach(r => { const a = r.slice(1); pp.push(a.slice()); pp.push(a.concat([Np])); });
        rules[Np] = dedupe(pp); primed.push(Np); g.order.push(Np);
      }
    }
    steps.push({ t: 'Eliminar la recursividad por izquierda', note: primed.length ? 'Se introducen: ' + primed.join(', ') + '.' : 'No había recursividad por izquierda.', g: clone(g) });
    // sustitución hacia atrás
    const all = orig.concat(primed);
    for (let i = orig.length - 1; i >= 0; i--) {
      const Ai = orig[i]; const nr = [];
      for (const r of rules[Ai]) { if (r.length && isNT(r[0])) { const Aj = r[0]; if (Aj === Ai) { nr.push(r); } else subst(r, Aj).forEach(x => nr.push(x)); } else nr.push(r); }
      rules[Ai] = dedupe(nr);
    }
    for (const P of primed) {
      const nr = [];
      for (const r of rules[P]) { if (r.length && isNT(r[0])) subst(r, r[0]).forEach(x => nr.push(x)); else nr.push(r); }
      rules[P] = dedupe(nr);
    }
    // si quedaron comenzando con no terminal por orden, repetir hasta estabilizar
    for (let it = 0; it < 10; it++) {
      let ch = false;
      for (const N of all) { const nr = []; for (const r of rules[N]) { if (r.length && isNT(r[0]) && r[0] !== N) { subst(r, r[0]).forEach(x => nr.push(x)); ch = true; } else nr.push(r); } rules[N] = dedupe(nr); }
      if (!ch) break;
    }
    steps.push({ t: 'Sustituir para que todas las reglas empiecen con un terminal', g: clone(g) });
    const tmap = {};
    for (const N of g.order.slice()) {
      rules[N] = rules[N].map(r => r.map((s, k) => {
        if (k === 0 || isNT(s)) return s;
        if (!tmap[s]) { tmap[s] = freshName(g, [s.toUpperCase(), s.toUpperCase() + '1']); g.order.push(tmap[s]); rules[tmap[s]] = []; }
        return tmap[s];
      }));
    }
    Object.entries(tmap).forEach(([t, N]) => { rules[N] = [[t]]; });
    if (axLambda) { rules[g.axiom].push([]); }
    steps.push({ t: 'Reemplazar los terminales que no están al comienzo', note: Object.keys(tmap).length ? Object.entries(tmap).map(([t, N]) => N + ' → ' + t).join(', ') + '.' : 'No hacía falta.', g: clone(g) });
    return { steps, g };
    function dedupe(rs) { const seen = new Set(), out = []; rs.forEach(r => { const k = r.join(' '); if (!seen.has(k)) { seen.add(k); out.push(r); } }); return out; }
  }

  // ---------- Verificación: palabras de longitud <= k que genera cada gramática ----------
  function words(g, k) {
    const W = {}; g.order.forEach(N => { W[N] = new Set(); });
    let ch = true;
    while (ch) {
      ch = false;
      for (const N of g.order) for (const r of g.rules[N] || []) {
        let cur = new Set(['']);
        for (const s of r) {
          const nx = new Set();
          if (isNT(s)) { if (!W[s]) { cur = new Set(); break; } for (const a of cur) for (const b of W[s]) if (a.length + b.length <= k) nx.add(a + b); }
          else for (const a of cur) if (a.length + 1 <= k) nx.add(a + s);
          cur = nx; if (!cur.size) break;
        }
        for (const w of cur) if (!W[N].has(w)) { W[N].add(w); ch = true; }
      }
    }
    return W[g.axiom] || new Set();
  }
  const sameLang = (a, b, k) => { const x = words(a, k), y = words(b, k); return { same: x.size === y.size && [...x].every(w => y.has(w)), n: x.size }; };

  const PRESETS = {
    t23: ['Tema 2.3', 'S → Y | aT | bZ\nT → Xaa | Xbb | c\nU → aaX | ccT | λ\nX → cc | Tb\nY → aT | bbY | cS | λ\nZ → cZ | aW'],
    t41: ['Tema 4.1', 'S -> B | xDF | yE | λ\nA -> Fyy | z\nB -> yB | zA\nC -> xxF | yA\nE -> yEy | zE\nF -> xy | Az'],
    t45: ['Tema 4.5', 'S → xAD | D | λ\nA → Dzz | yS | xE\nB → zC | yA | xD\nC → xCx | zCz\nD → Azz | x | Ay'],
    t14: ['Tema 1.4', 'S → G | aD | ccG\nD → ba | aH | Fcb\nE → aEb | bEa\nF → Daa | cE | b\nG → aDb | λ\nJ → bF | caD'],
    t25: ['Tema 2.5', 'S → E | bFD | aJ | λ\nD → aDac | caD\nE → Fcc | b\nF → Eb | cS | a\nH → bEF | cJE\nJ → acJb | ca'],
    t44: ['Tema 4.4', 'S → A | zDF | yE | λ\nC → Fyy | x\nA → yA | xC\nB → zzF | yC\nE → yEy | xE\nF → zy | Cx'],
    y2020: ['2020 · Viernes', 'S → Y | bZX | λ\nW → aWb | bb\nX → aXac | caX\nY → Zcc | b\nZ → Yb | cS | a'],
    expr: ['Expresiones', 'E → E+T | T\nT → T*F | F\nF → (E) | a']
  };
  root.GRAM = { PRESETS, parse, format, simplify, fnc, fng, words, sameLang, isNT, clone };
})(typeof window !== 'undefined' ? window : globalThis);
