/* Clasificador de gramáticas estructuradas por frases en la jerarquía de Chomsky, con justificación y palabras de ejemplo.
   Acepta reglas con varios símbolos a la izquierda. No terminales: mayúscula con dígitos o apóstrofes; todo lo demás es terminal; λ es la palabra vacía. */
(function (root) {
  'use strict';
  const isNT = s => /^[A-Z][0-9']*$/.test(s);
  const tok = str => {
    const out = []; let i = 0; str = str.replace(/\s+/g, '').replace(/lambda/gi, 'λ');
    while (i < str.length) {
      const c = str[i];
      if (/[A-Z]/.test(c)) { let j = i + 1; while (j < str.length && /[0-9'’]/.test(str[j])) j++; out.push(str.slice(i, j).replace('’', "'")); i = j; }
      else if (c === 'λ') i++;
      else { out.push(c); i++; }
    }
    return out;
  };
  function parse(text) {
    const rules = []; let axiom = null;
    text.split(/\n/).forEach(line => {
      line = line.trim(); if (!line) return;
      const m = line.split(/→|->|➔/); if (m.length < 2) return;
      const lhs = tok(m[0]); if (!lhs.length) return;
      if (!axiom) axiom = lhs[0];
      m.slice(1).join('→').split('|').forEach(alt => rules.push({ lhs, rhs: tok(alt) }));
    });
    return { axiom, rules };
  }
  const show = r => r.lhs.join('') + ' → ' + (r.rhs.join('') || 'λ');
  function classify(g) {
    const why = []; const S = g.axiom;
    const single = g.rules.every(r => r.lhs.length === 1 && isNT(r.lhs[0]));
    const notSingle = g.rules.filter(r => !(r.lhs.length === 1 && isNT(r.lhs[0])));
    const sOnRight = g.rules.some(r => r.rhs.includes(S));
    const right = r => r.rhs.every((s, i) => !isNT(s) || i === r.rhs.length - 1);
    const left = r => r.rhs.every((s, i) => !isNT(s) || i === 0);
    const compress = g.rules.filter(r => r.rhs.length < r.lhs.length && !(r.rhs.length === 0 && r.lhs.length === 1 && r.lhs[0] === S && !sOnRight));
    let type;
    if (single && g.rules.every(right) || single && g.rules.every(left)) {
      type = 3;
      const kind = g.rules.every(right) && g.rules.some(r => r.rhs.some(isNT)) ? 'por derecha' : g.rules.every(left) && g.rules.some(r => r.rhs.some(isNT)) ? 'por izquierda' : 'por derecha o por izquierda';
      why.push('Todas las reglas tienen un único no terminal a la izquierda y, a la derecha, terminales con a lo sumo un no terminal, siempre del mismo lado: es una gramática regular ' + kind + '.');
    } else if (single) {
      type = 2;
      const mixed = g.rules.find(r => r.rhs.filter(isNT).length > 1 || (r.rhs.some(isNT) && !right(r) && !left(r)));
      why.push('Todas las reglas tienen un único no terminal a la izquierda, pero ' + (mixed ? 'la regla ' + show(mixed) + ' tiene el no terminal en el medio o más de uno a la derecha, así que no es regular' : 'se mezclan reglas regulares por derecha y por izquierda') + ': es independiente del contexto (tipo 2).');
    } else if (!compress.length && !(g.rules.some(r => r.rhs.length === 0) && sOnRight && g.rules.some(r => r.rhs.length === 0 && r.lhs.join('') === S))) {
      type = 1;
      why.push('Hay reglas con más de un símbolo a la izquierda (' + notSingle.map(show).join(', ') + '), así que no es de tipo 2 ni 3, y ninguna regla acorta la cadena (el lado derecho nunca es más corto que el izquierdo): es dependiente del contexto (tipo 1).');
    } else {
      type = 0;
      why.push(compress.length ? 'La regla ' + show(compress[0]) + ' es compresora (el lado derecho es más corto que el izquierdo) y no es la excepción S → λ: es irrestricta (tipo 0).' : 'Hay una regla de borrado del axioma pero el axioma aparece a la derecha de alguna regla: es irrestricta (tipo 0).');
      if (notSingle.length) why.push('Además tiene reglas con más de un símbolo a la izquierda: ' + notSingle.map(show).join(', ') + '.');
    }
    return { type, why };
  }
  // palabras de ejemplo por búsqueda en anchura sobre formas sentenciales
  function sample(g, maxLen, cap) {
    maxLen = maxLen || 12; cap = cap || 40000;
    const seen = new Set([g.axiom]); let q = [[g.axiom]]; const words = new Set(); let n = 0;
    while (q.length && n < cap) {
      const next = [];
      for (const f of q) {
        n++;
        if (f.every(s => !isNT(s)) ) { words.add(f.join('')); }
        for (const r of g.rules) {
          for (let i = 0; i + r.lhs.length <= f.length; i++) {
            let ok = true; for (let j = 0; j < r.lhs.length; j++) if (f[i + j] !== r.lhs[j]) { ok = false; break; }
            if (!ok) continue;
            const nf = f.slice(0, i).concat(r.rhs, f.slice(i + r.lhs.length));
            if (nf.length > maxLen) continue;
            const k = nf.join(' ');
            if (!seen.has(k)) { seen.add(k); next.push(nf); }
          }
        }
      }
      q = next;
    }
    return [...words].sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  }
  root.CHOMSKY = { parse, classify, sample, show, isNT };
})(typeof window !== 'undefined' ? window : globalThis);
