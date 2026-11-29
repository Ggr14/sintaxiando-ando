/* Puente entre el dibujo de una máquina de Turing y el motor de ejecución (mt-core3.js).
   Una transición se escribe «lee,escribe,mueve» (I, D o N); en varias cintas cada parte lleva un elemento por cinta separados por «|».
   Δ es el blanco; en «lee» * acepta cualquier símbolo y en «escribe» = deja la celda como está. Varias transiciones en una arista se separan con «;».
   Sin dependencias del navegador. */
(function (root) {
  'use strict';
  const BL = 'Δ';
  const sym = s => { s = s.trim(); return s === '∆' || s === 'λ' || s === '_' || s === '' ? BL : s; };
  const mv = m => ({ L: 'I', l: 'I', R: 'D', r: 'D', n: 'N', i: 'I', d: 'D' }[m.trim()] || m.trim());

  function parseLabel(label, k) {
    const rules = [], errors = [];
    String(label).split(';').map(x => x.trim()).filter(Boolean).forEach(item => {
      const p = item.split(',');
      if (p.length !== 3) { errors.push('«' + item + '» debe tener tres partes: lee,escribe,mueve.'); return; }
      const r = p[0].split('|').map(sym), w = p[1].split('|').map(sym), m = p[2].split('|').map(mv);
      if (r.length !== k || w.length !== k || m.length !== k) { errors.push('«' + item + '»: con ' + k + ' cinta' + (k > 1 ? 's' : '') + ' cada parte necesita ' + k + ' elemento' + (k > 1 ? 's separados por |' : '') + '.'); return; }
      if (m.some(x => !['I', 'D', 'N'].includes(x))) { errors.push('«' + item + '»: el movimiento debe ser I, D o N.'); return; }
      rules.push({ reads: r, writes: w.map((x, i) => (p[1].split('|')[i].trim() === '=' ? '=' : x)), moves: m });
    });
    return { rules, errors };
  }
  // la lectura '*' queda como comodín (sym la convertiría en blanco si fuera vacía, pero '*' no lo es)
  function fromGraph(g, k) {
    k = k || 1; const errors = [], rules = [], ids = g.states.map(s => s.id), seen = new Set(ids);
    g.edges.forEach(e => {
      if (!seen.has(e.from) || !seen.has(e.to)) return;
      const r = parseLabel(e.label, k); r.errors.forEach(x => errors.push(e.from + ' → ' + e.to + ': ' + x));
      r.rules.forEach(t => rules.push([e.from, t.reads, e.to, t.writes, t.moves]));
    });
    rules.sort((a, b) => a[1].filter(x => x === '*').length - b[1].filter(x => x === '*').length);   // los comodines se prueban al final
    const init = g.states.filter(s => s.i).map(s => s.id), fin = g.states.filter(s => s.f).map(s => s.id);
    return { tapes: k, start: init[0], final: fin, rules, errors, initials: init.length };
  }
  const toStr = (arr, i) => arr.map(x => x).join('|');
  function toGraph(m) {
    const k = m.tapes || 1, rules = m.rules.map(r => (m.tapes ? r : [r[0], [r[1]], r[2], [r[3]], [r[4]]])), states = [], edges = new Map();
    const add = id => { if (!states.includes(id)) states.push(id); };
    add(m.start); rules.forEach(r => { add(r[0]); add(r[2]); }); m.final.forEach(add);
    rules.forEach(r => { const key = r[0] + '>' + r[2]; if (!edges.has(key)) edges.set(key, { from: r[0], to: r[2], items: [] }); const it = r[1].join('|') + ',' + r[3].join('|') + ',' + r[4].join('|'); if (!edges.get(key).items.includes(it)) edges.get(key).items.push(it); });
    let n = 0;
    return { tapes: k, graph: { states: states.map(id => ({ id, x: 0, y: 0, i: id === m.start, f: m.final.includes(id) })), edges: [...edges.values()].map(v => ({ id: 'e' + n++, from: v.from, to: v.to, label: v.items.join('; ') })) } };
  }
  function determinism(m) {
    const by = new Map(), conflicts = [];
    m.rules.forEach(r => { if (!by.has(r[0])) by.set(r[0], []); by.get(r[0]).push(r); });
    by.forEach((l, q) => l.forEach((a, i) => l.slice(i + 1).forEach(b => {
      const sa = a[1].filter(x => x === '*').length, sb = b[1].filter(x => x === '*').length;   // con distinta cantidad de comodines manda la regla más específica
      if (sa === sb && a[1].every((x, j) => x === '*' || b[1][j] === '*' || x === b[1][j]) && (a[2] !== b[2] || a[3].join() !== b[3].join() || a[4].join() !== b[4].join())) conflicts.push(q + ': (' + a[1].join('|') + ') y (' + b[1].join('|') + ') pueden aplicarse a la vez.');
    })));
    return { det: conflicts.length === 0 && (m.initials || 1) <= 1, conflicts };
  }
  root.TMG = { parseLabel, fromGraph, toGraph, determinism, BL };
})(typeof window !== 'undefined' ? window : globalThis);
