/* Motor de autómatas finitos del entorno de diseño: AFD, AFND y AF-λ.
   Un grafo es { states: [{ id, x, y, i, f }], edges: [{ id, from, to, label }] }; label es una lista de símbolos separados por coma
   (λ, ε o vacío es la transición lambda). Sin dependencias del navegador. */
(function (root) {
  'use strict';
  const LAMBDA = 'λ';
  const isLam = s => s === '' || s === 'λ' || s === 'ε' || s === 'Λ';
  const syms = label => String(label).split(',').map(s => s.trim()).map(s => (isLam(s) ? '' : s));

  // ---------- forma normalizada ----------
  function norm(g) {
    const ids = g.states.map(s => s.id), T = new Map(ids.map(i => [i, []]));
    g.edges.forEach(e => { if (!T.has(e.from) || !T.has(e.to)) return; syms(e.label).forEach(a => { if (!T.get(e.from).some(t => t.to === e.to && t.sym === a)) T.get(e.from).push({ to: e.to, sym: a }); }); });
    return { Q: ids, I: g.states.filter(s => s.i).map(s => s.id), F: new Set(g.states.filter(s => s.f).map(s => s.id)), T };
  }
  const alphabet = g => { const A = new Set(); norm(g).T.forEach(l => l.forEach(t => { if (t.sym !== '') A.add(t.sym); })); return [...A].sort(); };
  const closure = (N, S) => { const out = new Set(S), st = [...S]; while (st.length) { const q = st.pop(); (N.T.get(q) || []).forEach(t => { if (t.sym === '' && !out.has(t.to)) { out.add(t.to); st.push(t.to); } }); } return out; };
  const move = (N, S, a) => { const out = new Set(); S.forEach(q => (N.T.get(q) || []).forEach(t => { if (t.sym === a) out.add(t.to); })); return out; };
  const key = S => [...S].sort().join(',');

  // ---------- análisis ----------
  function analyze(g) {
    const N = norm(g), A = alphabet(g), hasLam = [...N.T.values()].some(l => l.some(t => t.sym === ''));
    let det = N.I.length <= 1, complete = true;
    N.Q.forEach(q => A.forEach(a => { const c = (N.T.get(q) || []).filter(t => t.sym === a).length; if (c > 1) det = false; if (c === 0) complete = false; }));
    const reach = new Set(N.I), st = [...N.I]; while (st.length) { const q = st.pop(); N.T.get(q).forEach(t => { if (!reach.has(t.to)) { reach.add(t.to); st.push(t.to); } }); }
    const kind = hasLam ? 'AF-λ' : det ? 'AFD' : 'AFND';
    return { kind, alphabet: A, complete: kind === 'AFD' ? complete : null, connected: reach.size === N.Q.length, unreachable: N.Q.filter(q => !reach.has(q)), initials: N.I.length, finals: [...N.F] };
  }

  // ---------- simulación ----------
  function trace(g, w) {
    const N = norm(g); let S = closure(N, new Set(N.I)); const tr = [{ set: [...S], read: '', rest: w }];
    [...w].forEach((c, k) => { S = closure(N, move(N, S, c)); tr.push({ set: [...S], read: c, rest: w.slice(k + 1) }); });
    return { trace: tr, accepted: [...S].some(q => N.F.has(q)) };
  }
  const accepts = (g, w) => trace(g, w).accepted;

  // ---------- disposición automática (capas de izquierda a derecha) ----------
  function layout(g, W, H) {
    W = W || 760; H = H || 400; const N = norm(g), layer = new Map(), q = [];
    (N.I.length ? N.I : N.Q.slice(0, 1)).forEach(i => { layer.set(i, 0); q.push(i); });
    while (q.length) { const s = q.shift(); N.T.get(s).forEach(t => { if (!layer.has(t.to)) { layer.set(t.to, layer.get(s) + 1); q.push(t.to); } }); }
    N.Q.forEach(i => { if (!layer.has(i)) layer.set(i, 0); });
    const cols = {}; N.Q.forEach(i => { (cols[layer.get(i)] = cols[layer.get(i)] || []).push(i); });
    const nc = Math.max(...Object.keys(cols).map(Number)) + 1, dx = Math.min(150, (W - 120) / Math.max(1, nc - 1));
    const maxc = Math.max(...Object.values(cols).map(c => c.length)), dy = Math.min(90, (H - 60) / Math.max(1, maxc - 1));
    g.states.forEach(s => { const c = cols[layer.get(s.id)], k = c.indexOf(s.id); s.x = 70 + layer.get(s.id) * dx; s.y = H / 2 + (k - (c.length - 1) / 2) * dy; });
    return g;
  }

  // ---------- AFND / AF-λ → AFD (construcción de subconjuntos) ----------
  function toDFA(g) {
    const N = norm(g), A = alphabet(g), start = closure(N, new Set(N.I)), names = new Map(), order = [], rows = [];
    const nameOf = S => { const k = key(S); if (!names.has(k)) { names.set(k, S.size ? 'S' + names.size : '∅'); order.push({ k, S }); } return names.get(k); };
    nameOf(start); const edges = [];
    for (let i = 0; i < order.length; i++) {
      const { S } = order[i], row = { name: names.get(order[i].k), set: [...S].sort(), moves: {} };
      A.forEach(a => { const D = closure(N, move(N, S, a)), to = nameOf(D); row.moves[a] = { set: [...D].sort(), name: to }; edges.push({ from: row.name, to, a }); });
      rows.push(row);
    }
    // renombrar con q0, q1… en orden de descubrimiento (∅ queda como sumidero Z)
    const ren = new Map(); let c = 0; order.forEach(o => { const n = names.get(o.k); ren.set(n, n === '∅' ? 'Z' : 'q' + c++); });
    const gg = { states: order.map(o => ({ id: ren.get(names.get(o.k)), x: 0, y: 0, i: names.get(o.k) === names.get(key(start)), f: [...o.S].some(q => N.F.has(q)) })), edges: [] };
    const grp = new Map(); edges.forEach(e => { const k2 = ren.get(e.from) + '>' + ren.get(e.to); if (!grp.has(k2)) grp.set(k2, { from: ren.get(e.from), to: ren.get(e.to), syms: [] }); grp.get(k2).syms.push(e.a); });
    let n = 0; grp.forEach(v => gg.edges.push({ id: 'e' + n++, from: v.from, to: v.to, label: v.syms.join(',') }));
    rows.forEach(r => { r.id = ren.get(r.name); Object.values(r.moves).forEach(m => { m.id = ren.get(m.name); }); });
    return { graph: layout(gg), rows, alphabet: A };
  }

  // ---------- completar, complementar ----------
  function complete(g, alpha) {
    const N = norm(g), A = alpha || alphabet(g), h = JSON.parse(JSON.stringify(g)); let sink = null, n = h.edges.length;
    N.Q.forEach(q => A.forEach(a => { if (!(N.T.get(q) || []).some(t => t.sym === a)) { if (!sink) { sink = 'Z'; while (N.Q.includes(sink)) sink += "'"; h.states.push({ id: sink, x: 0, y: 0, i: false, f: false }); } h.edges.push({ id: 'e' + n++, from: q, to: sink, label: a }); } }));
    if (sink) A.forEach(a => h.edges.push({ id: 'e' + n++, from: sink, to: sink, label: a }));
    return layout(mergeEdges(h));
  }
  function mergeEdges(g) {
    const grp = new Map(); g.edges.forEach(e => { const k = e.from + '>' + e.to; if (!grp.has(k)) grp.set(k, { from: e.from, to: e.to, s: [] }); syms(e.label).forEach(a => { if (!grp.get(k).s.includes(a)) grp.get(k).s.push(a); }); });
    let n = 0; g.edges = [...grp.values()].map(v => ({ id: 'e' + n++, from: v.from, to: v.to, label: v.s.map(x => x || LAMBDA).join(',') })); return g;
  }
  function complement(g, alpha) { const d = toDFA(g).graph, c = complete(d, alpha); c.states.forEach(s => { s.f = !s.f; }); return c; }

  // ---------- minimización de un AFD (partición por equivalencia) ----------
  function minimize(g) {
    const steps = []; let d = g; const a0 = analyze(g);
    if (a0.kind !== 'AFD') { d = toDFA(g).graph; steps.push({ t: 'Se convierte primero a AFD (construcción de subconjuntos).' }); }
    if (!analyze(d).complete) { d = complete(d); steps.push({ t: 'Se completa con un estado sumidero.' }); }
    const N = norm(d), A = alphabet(d), reach = new Set(N.I), st = [...N.I];
    while (st.length) { const q = st.pop(); N.T.get(q).forEach(t => { if (!reach.has(t.to)) { reach.add(t.to); st.push(t.to); } }); }
    const Q = N.Q.filter(q => reach.has(q)); if (Q.length < N.Q.length) steps.push({ t: 'Se eliminan los estados inaccesibles: ' + N.Q.filter(q => !reach.has(q)).join(', ') + '.' });
    const tgt = (q, a) => N.T.get(q).find(t => t.sym === a).to;
    let cls = new Map(Q.map(q => [q, N.F.has(q) ? 1 : 0])), n = 0;
    const show = () => { const m = new Map(); Q.forEach(q => { const c = cls.get(q); if (!m.has(c)) m.set(c, []); m.get(c).push(q); }); return [...m.values()].map(b => '{' + b.join(', ') + '}').join('  '); };
    steps.push({ t: 'Partición 0 (finales / no finales): ' + show() });
    for (;;) {
      const sig = new Map(), nc = new Map();
      Q.forEach(q => { const k = cls.get(q) + '|' + A.map(a => cls.get(tgt(q, a))).join(','); if (!sig.has(k)) sig.set(k, sig.size); nc.set(q, sig.get(k)); });
      const before = new Set(cls.values()).size, after = sig.size; cls = nc; n++;
      steps.push({ t: 'Partición ' + n + ': ' + show() }); if (after === before) break;
    }
    const blocks = new Map(); Q.forEach(q => { const c = cls.get(q); if (!blocks.has(c)) blocks.set(c, []); blocks.get(c).push(q); });
    const nameOf = c => 'm' + [...blocks.keys()].indexOf(c), h = { states: [], edges: [] };
    blocks.forEach((b, c) => h.states.push({ id: nameOf(c), x: 0, y: 0, i: b.some(q => N.I.includes(q)), f: b.some(q => N.F.has(q)) }));
    let k = 0; blocks.forEach((b, c) => A.forEach(a => h.edges.push({ id: 'e' + k++, from: nameOf(c), to: nameOf(cls.get(tgt(b[0], a))), label: a })));
    return { graph: layout(mergeEdges(h)), steps, blocks: [...blocks.values()] };
  }

  // ---------- equivalencia de dos autómatas ----------
  function equivalent(g1, g2) {
    const A = [...new Set(alphabet(g1).concat(alphabet(g2)))].sort();
    const prep = g => norm(complete(toDFA(g).graph, A));
    const a = prep(g1), b = prep(g2), tg = (N, q, s) => { const t = N.T.get(q).find(x => x.sym === s); return t ? t.to : null; };
    const seen = new Set(), q = [[a.I[0], b.I[0], '']];
    while (q.length) { const [x, y, w] = q.shift(), k = x + '|' + y; if (seen.has(k)) continue; seen.add(k); if (a.F.has(x) !== b.F.has(y)) return { eq: false, witness: w }; A.forEach(s => { const nx = tg(a, x, s), ny = tg(b, y, s); if (nx !== null && ny !== null) q.push([nx, ny, w + s]); }); }
    return { eq: true, witness: null };
  }

  // ---------- ER → AF-λ (Thompson), con la notación de la cátedra: + unión, . concatenación, * clausura ----------
  function fromRegex(src) {
    let pos = 0; const s = src.replace(/\s+/g, ''), st = [], ed = []; let n = 0; const fresh = () => 'q' + n++;
    const edge = (f, t, l) => ed.push({ id: 'e' + ed.length, from: f, to: t, label: l === '' ? LAMBDA : l });
    const peek = () => s[pos], eat = c => { if (s[pos] === c) { pos++; return true; } return false; };
    function atom() {
      if (eat('(')) { const f = alt(); if (!eat(')')) throw new Error('Falta cerrar un paréntesis.'); return f; }
      const c = s[pos]; if (c === undefined || '+.*)'.includes(c)) throw new Error('Se esperaba un símbolo o un paréntesis en la posición ' + (pos + 1) + '.');
      pos++; const a = fresh(), b = fresh(); st.push(a, b);
      if (c === 'Φ') return { a, b }; edge(a, b, c === 'λ' ? '' : c); return { a, b };
    }
    function star() { let f = atom(); while (peek() === '*') { pos++; const a = fresh(), b = fresh(); st.push(a, b); edge(a, f.a, ''); edge(f.b, b, ''); edge(a, b, ''); edge(f.b, f.a, ''); f = { a, b }; } return f; }
    function cat() { let f = star(); while (pos < s.length && peek() !== '+' && peek() !== ')') { eat('.'); const g2 = star(); edge(f.b, g2.a, ''); f = { a: f.a, b: g2.b }; } return f; }
    function alt() { let f = cat(); while (peek() === '+') { pos++; const g2 = cat(), a = fresh(), b = fresh(); st.push(a, b); edge(a, f.a, ''); edge(a, g2.a, ''); edge(f.b, b, ''); edge(g2.b, b, ''); f = { a, b }; } return f; }
    if (!s.length) throw new Error('Escribí una expresión regular.');
    const f = alt(); if (pos < s.length) throw new Error('Sobra «' + s.slice(pos) + '» en la posición ' + (pos + 1) + '.');
    const g = { states: st.map(id => ({ id, x: 0, y: 0, i: id === f.a, f: id === f.b })), edges: ed };
    return layout(mergeEdges(g));
  }
  const labelOf = e => e.label;

  root.AF = { LAMBDA, norm, alphabet, analyze, trace, accepts, closure, move, layout, toDFA, complete, complement, minimize, equivalent, fromRegex, mergeEdges, syms, labelOf };
})(typeof window !== 'undefined' ? window : globalThis);
