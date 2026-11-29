/* Motor de autómatas de pila (no deterministas) del entorno de diseño.
   Una transición se escribe «lee,saca,pone»: lee un símbolo (λ = ninguno, Δ = fin de cadena), saca de la pila una cadena (tope primero, λ = nada)
   y pone una cadena (tope primero, λ = nada). Varias transiciones en una arista se separan con «;». Los símbolos de la pila son un carácter cada uno.
   Aceptación: por estado final (con toda la entrada leída) o por pila vacía. Sin dependencias del navegador. */
(function (root) {
  'use strict';
  const isLam = s => s === '' || s === 'λ' || s === 'ε';
  const part = s => (isLam(s.trim()) ? '' : s.trim());

  function parseLabel(label) {
    const out = [], errors = [];
    String(label).split(';').map(x => x.trim()).filter(x => x !== '').forEach(item => {
      const p = item.split(',');
      if (p.length !== 3) { errors.push('«' + item + '» debe tener tres partes: lee,saca,pone.'); return; }
      const read = part(p[0]);
      if (read.length > 1) { errors.push('«' + item + '»: se lee un solo símbolo (o λ, o Δ).'); return; }
      out.push({ read, pop: part(p[1]), push: part(p[2]) });
    });
    return { ts: out, errors };
  }
  function norm(g) {
    const ids = g.states.map(s => s.id), T = new Map(ids.map(i => [i, []])), errors = [];
    g.edges.forEach(e => { if (!T.has(e.from) || !T.has(e.to)) return; const r = parseLabel(e.label); r.errors.forEach(x => errors.push(e.from + ' → ' + e.to + ': ' + x)); r.ts.forEach(t => T.get(e.from).push(Object.assign({ to: e.to, edge: e.id }, t))); });
    return { Q: ids, I: g.states.filter(s => s.i).map(s => s.id), F: new Set(g.states.filter(s => s.f).map(s => s.id)), T, errors };
  }
  const stackSymbols = (g, stack0) => { const S = new Set([...(stack0 || '')]); norm(g).T.forEach(l => l.forEach(t => { [...t.pop].forEach(c => S.add(c)); [...t.push].forEach(c => S.add(c)); })); return [...S]; };

  function run(g, w, o) {
    o = o || {}; const stack0 = o.stack0 === undefined ? 'Z' : o.stack0, mode = o.mode || 'final', maxC = o.maxConfigs || 20000, maxS = o.maxStack || 40, N = norm(g);
    const seen = new Set(), cfg = [], q = [];
    const add = (c) => { const k = c.q + '|' + c.i + '|' + c.st; if (seen.has(k)) return; seen.add(k); c.id = cfg.length; cfg.push(c); q.push(c); };
    N.I.forEach(s => add({ q: s, i: 0, st: stack0, prev: -1, via: null }));
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (c.i === w.length && (mode === 'final' ? N.F.has(c.q) : c.st === '')) { const path = []; for (let x = c; x; x = x.prev >= 0 ? cfg[x.prev] : null) path.unshift(x); return { status: 'accepted', path, explored: cfg.length, w }; }
      if (cfg.length > maxC) return { status: 'limit', path: [], explored: cfg.length, w };
      (N.T.get(c.q) || []).forEach(t => {
        let di = 0;
        if (t.read === 'Δ') { if (c.i !== w.length) return; } else if (t.read !== '') { if (w[c.i] !== t.read) return; di = 1; }
        if (!c.st.startsWith(t.pop)) return;
        const st = t.push + c.st.slice(t.pop.length); if (st.length > maxS) return;
        // poda (solo para los AP generados desde gramáticas, donde cada símbolo de la pila deriva al menos un terminal)
        if (o.prune === 'td' && st.length > Math.max(w.length - (c.i + di), 1)) return;
        if (o.prune === 'bu' && st.length - 1 > c.i + di) return;
        add({ q: t.to, i: c.i + di, st, prev: c.id, via: t });
      });
    }
    return { status: 'rejected', path: [], explored: cfg.length, w };
  }
  const accepts = (g, w, o) => run(g, w, o).status === 'accepted';

  // ---------- determinismo ----------
  const prefixCompat = (a, b) => a.startsWith(b) || b.startsWith(a);
  function determinism(g) {
    const N = norm(g), conflicts = [];
    if (N.I.length > 1) conflicts.push('Hay más de un estado inicial.');
    N.T.forEach((l, q) => l.forEach((a, i) => l.slice(i + 1).forEach(b => {
      const readsClash = a.read === b.read || (a.read === '' && b.read !== '') || (b.read === '' && a.read !== '') ? !((a.read === 'Δ' && b.read !== '' && b.read !== 'Δ') || (b.read === 'Δ' && a.read !== '' && a.read !== 'Δ')) : false;
      if (readsClash && prefixCompat(a.pop, b.pop)) conflicts.push(q + ': (' + fmt(a) + ') y (' + fmt(b) + ') pueden aplicarse a la vez.');
    })));
    return { det: conflicts.length === 0, conflicts, errors: N.errors };
  }
  const fmt = t => (t.read || 'λ') + ',' + (t.pop || 'λ') + ',' + (t.push || 'λ');

  // ---------- criterios de aceptación ----------
  const clone = g => JSON.parse(JSON.stringify(g));
  const fresh = (g, p) => { const ids = new Set(g.states.map(s => s.id)); let n = p, k = 0; while (ids.has(n)) n = p + (++k); return n; };
  const mergeEdges = g => { const m = new Map(); g.edges.forEach(e => { const k = e.from + '>' + e.to; if (!m.has(k)) m.set(k, { from: e.from, to: e.to, items: [] }); parseLabel(e.label).ts.forEach(t => { const s = fmt(t); if (!m.get(k).items.includes(s)) m.get(k).items.push(s); }); }); let n = 0; g.edges = [...m.values()].map(v => ({ id: 'e' + n++, from: v.from, to: v.to, label: v.items.join('; ') })); return g; };
  const symbolFor = (g, base) => { const used = new Set(stackSymbols(g)); for (const c of base) if (!used.has(c)) return c; for (const c of 'ΩΣΨΦΞ$#@%&') if (!used.has(c)) return c; return '¤'; };

  // estado final → pila vacía: base nueva debajo de todo y, desde cada final, se vacía la pila
  function toEmptyStack(g, stack0) {
    const h = clone(g), N = norm(g), syms = stackSymbols(g, stack0), B = symbolFor(g, '$#@'), p0 = fresh(h, 'p'), d = fresh(h, 'd');
    h.states.forEach(s => { s.i = false; }); h.states.push({ id: p0, x: 0, y: 0, i: true, f: false }, { id: d, x: 0, y: 0, i: false, f: false });
    g.states.filter(s => s.i).forEach(s => h.edges.push({ id: 'n' + h.edges.length, from: p0, to: s.id, label: 'λ,' + B + ',' + stack0 + B }));
    h.states.filter(s => s.f && s.id !== d).forEach(s => h.edges.push({ id: 'n' + h.edges.length, from: s.id, to: d, label: 'λ,λ,λ' }));
    h.edges.push({ id: 'n' + h.edges.length, from: d, to: d, label: syms.concat([B]).map(c => 'λ,' + c + ',λ').join('; ') });
    h.states.forEach(s => { s.f = false; }); return { graph: mergeEdges(h), stack0: B, mode: 'vacia' };
  }
  // pila vacía → estado final: una base nueva debajo; cuando solo queda la base, se pasa a un estado final
  function toFinalState(g, stack0) {
    const h = clone(g), B = symbolFor(g, '$#@'), p0 = fresh(h, 'p'), pf = fresh(h, 'f');
    h.states.forEach(s => { s.i = false; s.f = false; }); h.states.push({ id: p0, x: 0, y: 0, i: true, f: false }, { id: pf, x: 0, y: 0, i: false, f: true });
    g.states.filter(s => s.i).forEach(s => h.edges.push({ id: 'n' + h.edges.length, from: p0, to: s.id, label: 'λ,' + B + ',' + stack0 + B }));
    g.states.forEach(s => h.edges.push({ id: 'n' + h.edges.length, from: s.id, to: pf, label: 'λ,' + B + ',λ' }));
    return { graph: mergeEdges(h), stack0: B, mode: 'final' };
  }

  // ---------- AP desde una gramática (Caso 1: FNG, descendente; Caso 2: FNC, ascendente) ----------
  function fromGrammar(text, caso) {
    const G = root.GRAM; if (!G) throw new Error('Falta el módulo de gramáticas.');
    const g0 = G.parse(text); if (!g0.axiom) throw new Error('Escribí al menos una regla.');
    const S = G.simplify(g0), N = caso === 1 ? G.fng(S.g) : G.fnc(S.g), gr = N.g;
    // nombres de un carácter para los no terminales
    const names = new Map(), used = new Set([...Object.values(gr.rules).flat(2)].filter(s => !G.isNT(s))), pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    gr.order.forEach(n => { if (n.length === 1 && !names.has(n)) names.set(n, n); });
    gr.order.forEach(n => { if (!names.has(n)) { const c = pool.find(x => !names.has(x) && ![...names.values()].includes(x) && !used.has(x)); names.set(n, c || '¤'); } });
    const nm = n => names.get(n), ax = nm(gr.axiom);
    const nullable = (gr.rules[gr.axiom] || []).some(r => !r.length);
    const gg = { states: [], edges: [] }, E = [];
    if (caso === 1) {
      gg.states.push({ id: 'q', x: 300, y: 200, i: true, f: false });
      gr.order.forEach(n => (gr.rules[n] || []).forEach(r => { if (!r.length) E.push('λ,' + nm(n) + ',λ'); else E.push(r[0] + ',' + nm(n) + ',' + (r.slice(1).map(nm).join('') || 'λ')); }));
      gg.edges.push({ id: 'e0', from: 'q', to: 'q', label: [...new Set(E)].join('; ') });
      return { graph: gg, stack0: ax, mode: 'vacia', prune: 'td', names, grammar: gr, steps: S.steps.concat(N.steps.slice(1)) };
    }
    gg.states.push({ id: 'q', x: 200, y: 200, i: true, f: false }, { id: 'f', x: 520, y: 200, i: false, f: true });
    gr.order.forEach(n => (gr.rules[n] || []).forEach(r => {
      if (r.length === 1) E.push(r[0] + ',λ,' + nm(n));
      else if (r.length === 2) E.push('λ,' + nm(r[1]) + nm(r[0]) + ',' + nm(n));
    }));
    gg.edges.push({ id: 'e0', from: 'q', to: 'q', label: [...new Set(E)].join('; ') });
    gg.edges.push({ id: 'e1', from: 'q', to: 'f', label: 'Δ,' + ax + '#,λ' + (nullable ? '; Δ,#,λ' : '') });
    return { graph: gg, stack0: '#', mode: 'final', prune: 'bu', names, grammar: gr, steps: S.steps.concat(N.steps.slice(1)) };
  }

  root.PDA = { parseLabel, norm, run, accepts, determinism, toEmptyStack, toFinalState, fromGrammar, stackSymbols, fmt, mergeEdges };
})(typeof window !== 'undefined' ? window : globalThis);
