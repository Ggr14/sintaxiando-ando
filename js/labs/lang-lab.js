/* Herramientas para resolver y verificar los ejercicios típicos de los parciales de la cátedra:
   - álgebra de lenguajes finitos (truncados a una longitud) para las tablas de operaciones con lenguajes,
   - derivaciones por fuerza bruta para gramáticas de cualquier tipo,
   - MEF de Moore con salidas para varias subcadenas,
   - expresión regular de un AFD por eliminación de estados,
   - inverso, concatenación y complemento de autómatas. */
(function (root) {
  'use strict';
  const AF = root.AF;
  const LAMBDA = 'λ';

  // ------------------------------------------------------------ álgebra de lenguajes
  const algebra = (CAP, SIGMA) => {
    const all = [''];
    let cur = [''];
    for (let l = 1; l <= CAP; l++) { const nx = []; cur.forEach(w => [...SIGMA].forEach(a => nx.push(w + a))); nx.forEach(w => all.push(w)); cur = nx; }
    const cat = (A, B) => { const o = new Set(); A.forEach(a => B.forEach(b => { if (a.length + b.length <= CAP) o.add(a + b); })); return o; };
    const un = (A, B) => new Set([...A, ...B]), inter = (A, B) => new Set([...A].filter(w => B.has(w))), diff = (A, B) => new Set([...A].filter(w => !B.has(w)));
    const pow = (A, n) => { let r = new Set(['']); for (let i = 0; i < n; i++) r = cat(r, A); return r; };
    const star = A => { let r = new Set(['']), prev = 0; while (r.size !== prev) { prev = r.size; r = un(r, cat(r, A)); } return r; };
    return {
      CAP, SIGMA, all, cat, un, inter, diff, pow, star, plus: A => cat(A, star(A)), comp: A => new Set(all.filter(w => !A.has(w))), rev: A => new Set([...A].map(w => [...w].reverse().join(''))),
      L: arr => new Set(arr.map(x => x === LAMBDA ? '' : x)), eq: (A, pred) => all.every(w => A.has(w) === !!pred(w)),
      fmt: A => '{' + [...A].sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).map(w => w === '' ? LAMBDA : w).join(', ') + '}'
    };
  };

  // ------------------------------------------------------------ derivaciones de gramáticas (cualquier tipo)
  // rules: [[izq, der], ...] con símbolos de un carácter; los no terminales son mayúsculas; la longitud de las formas se acota con maxLen
  const derive = (rules, start, maxTerm, slack) => {
    const maxLen = maxTerm + (slack === undefined ? 4 : slack), seen = new Set([start]), st = [start], out = new Set();
    while (st.length) {
      const f = st.pop();
      if (!/[A-Z]/.test(f)) { if (f.length <= maxTerm) out.add(f); continue; }
      for (const [l, r] of rules) { let i = f.indexOf(l); while (i >= 0) { const n = f.slice(0, i) + r + f.slice(i + l.length); if (n.length <= maxLen && !seen.has(n)) { seen.add(n); st.push(n); } i = f.indexOf(l, i + 1); } }
    }
    return out;
  };
  const parseRules = text => { const R = []; text.split('\n').forEach(line => { const m = line.split('→'); if (m.length < 2) return; const l = m[0].replace(/\s/g, ''); m[1].split('|').forEach(r => { r = r.replace(/\s/g, ''); R.push([l, r === LAMBDA ? '' : r]); }); }); return R; };
  const strings = (alpha, k) => { const out = ['']; let cur = ['']; for (let l = 1; l <= k; l++) { const nx = []; cur.forEach(w => [...alpha].forEach(a => nx.push(w + a))); nx.forEach(w => out.push(w)); cur = nx; } return out; };
  const sameLang = (text, alpha, pred, K, slack) => { const W = derive(parseRules(text), 'S', K, slack); return strings(alpha, K).every(w => W.has(w) === !!pred(w)); };

  // ------------------------------------------------------------ constructores de autómatas
  const dfa = (alpha, start, finals, rows) => {
    const ids = Object.keys(rows), g = { states: ids.map(id => ({ id, x: 0, y: 0, i: id === start, f: finals.includes(id) })), edges: [] };
    ids.forEach(id => alpha.forEach((a, k) => { if (rows[id][k] !== '-' && rows[id][k] !== undefined) g.edges.push({ id: 'e' + g.edges.length, from: id, to: rows[id][k], label: a }); }));
    return AF.mergeEdges(g);
  };
  const reverse = g => ({ states: g.states.map(s => ({ id: s.id, x: s.x, y: s.y, i: !!s.f, f: !!s.i })), edges: g.edges.map((e, k) => ({ id: 'r' + k, from: e.to, to: e.from, label: e.label })) });
  const concat = (g1, g2) => {
    const p = 'p', q = 'q', st = [], ed = [];
    g1.states.forEach(s => st.push({ id: p + s.id, x: 0, y: 0, i: !!s.i, f: false })); g2.states.forEach(s => st.push({ id: q + s.id, x: 0, y: 0, i: false, f: !!s.f }));
    g1.edges.forEach(e => ed.push({ id: 'e' + ed.length, from: p + e.from, to: p + e.to, label: e.label })); g2.edges.forEach(e => ed.push({ id: 'e' + ed.length, from: q + e.from, to: q + e.to, label: e.label }));
    g1.states.filter(s => s.f).forEach(f => g2.states.filter(s => s.i).forEach(i => ed.push({ id: 'e' + ed.length, from: p + f.id, to: q + i.id, label: LAMBDA })));
    return { states: st, edges: ed };
  };
  const words = (g, alpha, k) => strings(alpha, k).filter(w => AF.accepts(g, w));
  const revStr = w => [...w].reverse().join('');
  const hasSplit = (w, A, B) => { for (let i = 0; i <= w.length; i++) if (A(w.slice(0, i)) && B(w.slice(i))) return true; return false; };

  // ------------------------------------------------------------ MEF de Moore para detectar subcadenas
  const moore = (alpha, pats, def) => {
    const prefs = new Set(['']); pats.forEach(([p]) => { for (let i = 1; i <= p.length; i++) prefs.add(p.slice(0, i)); });
    const list = [...prefs].sort((a, b) => a.length - b.length || (a < b ? -1 : 1)), name = q => 'q' + list.indexOf(q);
    const next = (q, c) => { const w = q + c; for (let i = 0; i <= w.length; i++) if (prefs.has(w.slice(i))) return w.slice(i); return ''; };
    const out = q => { const o = pats.filter(([p]) => q.endsWith(p)).map(([, s]) => s); return o.length ? o.join(' y ') : def; };
    const rows = list.map(q => ({ q, id: name(q), mean: q, to: [...alpha].map(c => name(next(q, c))), out: out(q) }));
    const run = w => { let q = '', o = []; for (const c of w) { q = next(q, c); o.push(out(q)); } return o; };
    const ok = K => strings(alpha, K).every(w => { const o = run(w); return o.every((x, i) => { const s = w.slice(0, i + 1), m = pats.filter(([p]) => s.endsWith(p)).map(([, t]) => t); return x === (m.length ? m.join(' y ') : def); }); });
    return { rows, ok, run, alpha: [...alpha] };
  };

  // ------------------------------------------------------------ ER de un AFD por eliminación de estados
  const topPlus = r => { let d = 0; for (const c of r) { if (c === '(') d++; else if (c === ')') d--; else if (c === '+' && d === 0) return true; } return false; };
  const atomic = r => r.length === 1 || (r[0] === '(' && (() => { let d = 0; for (let i = 0; i < r.length; i++) { if (r[i] === '(') d++; else if (r[i] === ')') { d--; if (d === 0 && i < r.length - 1) return false; } } return true; })());
  const rcat = (a, b) => { if (a === null || b === null) return null; if (a === LAMBDA) return b; if (b === LAMBDA) return a; const f = x => topPlus(x) ? '(' + x + ')' : x; return f(a) + '.' + f(b); };
  const run_ = (a, b) => { if (a === null) return b; if (b === null) return a; if (a === b) return a; return a + '+' + b; };
  const rstar = r => { if (r === null || r === LAMBDA) return LAMBDA; if (r.endsWith('*') && atomic(r.slice(0, -1))) return r; return (atomic(r) ? r : '(' + r + ')') + '*'; };
  const erOfDFA = g => {
    const N = AF.norm(g), I = N.I[0], reach = new Set([I]), st = [I];
    while (st.length) { const q = st.pop(); N.T.get(q).forEach(t => { if (!reach.has(t.to)) { reach.add(t.to); st.push(t.to); } }); }
    const co = new Set(N.F); let ch = true; while (ch) { ch = false; N.Q.forEach(q => { if (!co.has(q) && N.T.get(q).some(t => co.has(t.to))) { co.add(q); ch = true; } }); }
    const Q = N.Q.filter(q => reach.has(q) && co.has(q)), R = new Map(), key = (a, b) => a + '\u0001' + b, get = (a, b) => R.has(key(a, b)) ? R.get(key(a, b)) : null;
    const S0 = '§i', F0 = '§f'; R.set(key(S0, I), LAMBDA); N.F.forEach(f => { if (Q.includes(f)) R.set(key(f, F0), LAMBDA); });
    Q.forEach(q => N.T.get(q).forEach(t => { if (Q.includes(t.to)) R.set(key(q, t.to), run_(get(q, t.to), t.sym)); }));
    let order = Q.slice();
    while (order.length) {
      const deg = q => Q.length ? [S0, ...order, F0].filter(a => a !== q && (get(a, q) !== null || get(q, a) !== null)).length : 0;
      order.sort((a, b) => deg(a) - deg(b)); const q = order.shift(), loop = rstar(get(q, q)), rest = [S0, ...order, F0];
      rest.forEach(i => { if (i === F0) return; const iq = get(i, q); if (iq === null) return; rest.forEach(j => { if (j === S0) return; const qj = get(q, j); if (qj === null) return; R.set(key(i, j), run_(get(i, j), rcat(rcat(iq, loop), qj))); }); });
    }
    const r = get(S0, F0); return r === null ? '∅' : r;
  };
  const rxToJS = er => new RegExp('^(?:' + er.replace(/\./g, '').replace(/\+/g, '|').replace(/λ/g, '(?:)') + ')$');

  root.LL = { algebra, derive, parseRules, strings, sameLang, dfa, reverse, concat, words, revStr, hasSplit, moore, erOfDFA, rxToJS, LAMBDA };
})(typeof window !== 'undefined' ? window : globalThis);
