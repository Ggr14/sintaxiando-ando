/* AP y MT deterministas de los segundos parciales de 2022 a 2024 (lenguajes aⁿbᵐcᵖ y xⁿyᵐzᵖ con relaciones entre exponentes).
   Cada lenguaje se registra con las letras que usa el examen; los autómatas se verifican con todas las palabras de hasta 9 símbolos. */
(function (root) {
  'use strict';
  const APC = root.APC, MTC = root.MTC;
  const split3 = (w, a, b, c) => { const m = new RegExp('^(' + a + '*)(' + b + '*)(' + c + '*)$').exec(w); return m ? [m[1].length, m[2].length, m[3].length] : null; };
  const sub = (s, L) => s.replace(/[abc]/g, ch => L['abc'.indexOf(ch)]);
  const mapTxt = (s, L) => s.replace(/‹([abc])›/g, (_, ch) => L['abc'.indexOf(ch)]);
  const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
  // Cada lenguaje: texto, predicado sobre (n, m, p), reglas del AP con letras a, b, c, aceptación, MT (spec) e idea
  const SPECS = {
    g1: { lang: 'L = { aⁿbᵐcᵖ | n > 1, p ≥ 1, m > p }', ok: (n, m, p) => n > 1 && p >= 1 && m > p,
      rules: [['q0', 'a', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q2', 'Z'], ['q2', 'a', 'Z', 'q2', 'Z'], ['q2', 'b', 'Z', 'B', 'BZ'], ['B', 'b', 'B', 'B', 'BB'], ['B', 'c', 'B', 'C', ''], ['C', 'c', 'B', 'C', '']],
      acc: (q, st) => q === 'C' && st[0] === 'B',
      idea: 'Las ‹a› solo cuentan hasta dos (q0, q1, q2). Cada ‹b› apila una B y cada ‹c› desapila una. Como m > p, al terminar tiene que quedar al menos una B en el tope, y p ≥ 1 se asegura porque se llega a C solo con una ‹c›.',
      mt: { blocks: ['gt1', 'any', 'ge1'], passes: [['c', 'b', { tail: 'atLeastOne' }]], idea: 'Se valida el formato y que haya al menos dos ‹a›. Se marca una ‹c› y una ‹b› por vez; al terminar las ‹c› debe quedar al menos una ‹b› sin marcar (m > p) y debe haber al menos una ‹c›.' } },
    g2: { lang: 'L = { aⁿbᵐcᵖ | n ≥ 0, m impar, p > 2n }', ok: (n, m, p) => m % 2 === 1 && p > 2 * n,
      rules: [['q0', 'a', 'Z', 'q0', 'AAZ'], ['q0', 'a', 'A', 'q0', 'AAA'], ['q0', 'b', 'A', 'O', 'A'], ['q0', 'b', 'Z', 'O', 'Z'], ['O', 'b', 'A', 'E', 'A'], ['O', 'b', 'Z', 'E', 'Z'], ['E', 'b', 'A', 'O', 'A'], ['E', 'b', 'Z', 'O', 'Z'],
        ['O', 'c', 'A', 'P', ''], ['P', 'c', 'A', 'P', ''], ['O', 'c', 'Z', 'F', 'Z'], ['P', 'c', 'Z', 'F', 'Z'], ['F', 'c', 'Z', 'F', 'Z']],
      acc: (q, st) => q === 'F' && st === 'Z',
      idea: 'Cada ‹a› apila dos A (p > 2n). Las ‹b› solo alternan la paridad (O es impar). Cada ‹c› desapila una A; cuando la pila llega a Z, cada ‹c› de más lleva al estado F, de aceptación con la pila en Z.',
      mt: { blocks: ['any', 'odd', 'any'], passes: [['a', 'c', { kf: 2, tail: 'atLeastOne' }]], idea: 'Se valida el formato y que m sea impar. Por cada ‹a› se marcan dos ‹c›; al terminar las ‹a› debe quedar al menos una ‹c› sin marcar (p > 2n).' } },
    g3: { lang: 'L = { aⁿbᵐcᵖ | n impar, m ≥ 0, p = 2m + 1 }', ok: (n, m, p) => n % 2 === 1 && p === 2 * m + 1,
      rules: [['q0', 'a', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q0', 'Z'], ['q1', 'b', 'Z', 'B', 'BBZ'], ['B', 'b', 'B', 'B', 'BBB'], ['q1', 'c', 'Z', 'F', 'Z'], ['B', 'c', 'B', 'P', ''], ['P', 'c', 'B', 'P', ''], ['P', 'c', 'Z', 'F', 'Z']],
      acc: (q, st) => q === 'F' && st === 'Z',
      idea: 'Las ‹a› solo cuentan su paridad (q1 es impar). Cada ‹b› apila dos B (p = 2m + 1) y cada ‹c› desapila una; cuando la pila llega a Z, una ‹c› más lleva al estado F, de aceptación con la pila en Z (ni más ni menos).',
      mt: { blocks: ['odd', 'any', 'any'], passes: [['b', 'c', { kf: 2, tail: 'one' }]], idea: 'Se valida el formato y que n sea impar. Por cada ‹b› se marcan dos ‹c›; al terminar las ‹b› debe quedar exactamente una ‹c› sin marcar (p = 2m + 1).' } },
    g4: { lang: 'L = { aⁿbᵐcᵖ | n par, m ≥ 0, p > 2m }', ok: (n, m, p) => n % 2 === 0 && p > 2 * m,
      rules: [['q0', 'a', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q0', 'Z'], ['q0', 'b', 'Z', 'B', 'BBZ'], ['B', 'b', 'B', 'B', 'BBB'], ['q0', 'c', 'Z', 'F', 'Z'], ['B', 'c', 'B', 'P', ''], ['P', 'c', 'B', 'P', ''], ['P', 'c', 'Z', 'F', 'Z'], ['F', 'c', 'Z', 'F', 'Z']],
      acc: (q, st) => (q === 'q0' && false) || (q === 'F' && st === 'Z'),
      idea: 'Las ‹a› solo cuentan su paridad (q0 es par). Cada ‹b› apila dos B (p > 2m) y cada ‹c› desapila una; cuando la pila llega a Z, cada ‹c› de más lleva al estado F, de aceptación con la pila en Z.',
      mt: { blocks: ['even', 'any', 'any'], passes: [['b', 'c', { kf: 2, tail: 'atLeastOne' }]], idea: 'Se valida el formato y que n sea par. Por cada ‹b› se marcan dos ‹c›; al terminar las ‹b› debe quedar al menos una ‹c› sin marcar (p > 2m).' } },
    g5: { lang: 'L = { aⁿbᵐcᵖ | n ≥ 2, m ≥ 0, p = m + 2 }', ok: (n, m, p) => n >= 2 && p === m + 2,
      rules: [['q0', 'a', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q2', 'Z'], ['q2', 'a', 'Z', 'q2', 'Z'], ['q2', 'b', 'Z', 'B', 'BZ'], ['B', 'b', 'B', 'B', 'BB'], ['q2', 'c', 'Z', 'X1', 'Z'], ['B', 'c', 'B', 'P', ''], ['P', 'c', 'B', 'P', ''], ['P', 'c', 'Z', 'X1', 'Z'], ['X1', 'c', 'Z', 'F', 'Z']],
      acc: (q, st) => q === 'F' && st === 'Z',
      idea: 'Las ‹a› cuentan hasta dos. Cada ‹b› apila una B y cada ‹c› desapila una; cuando la pila llega a Z hacen falta exactamente dos ‹c› más (X1 y F), de aceptación con la pila en Z.',
      mt: { blocks: ['gt1', 'any', 'any'], passes: [['b', 'c', { tail: 'two' }]], idea: 'Se valida el formato y que n ≥ 2. Se marca una ‹b› y una ‹c› por vez; al terminar las ‹b› deben quedar exactamente dos ‹c› sin marcar (p = m + 2).' } },
    g6: { lang: 'L = { aⁿbᵐcᵖ | n ≥ 2, p ≥ 0, m = p + 1 }', ok: (n, m, p) => n >= 2 && m === p + 1,
      rules: [['q0', 'a', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q2', 'Z'], ['q2', 'a', 'Z', 'q2', 'Z'], ['q2', 'b', 'Z', 'B', 'CZ'], ['B', 'b', 'C', 'B', 'BC'], ['B', 'b', 'B', 'B', 'BB'], ['B', 'c', 'B', 'P', ''], ['P', 'c', 'B', 'P', '']],
      acc: (q, st) => (q === 'B' || q === 'P') && st[0] === 'C',
      idea: 'Las ‹a› cuentan hasta dos. La primera ‹b› apila una C en el fondo y las demás apilan B; cada ‹c› desapila una B. Como m = p + 1, al terminar tiene que quedar exactamente la C en el tope (si falta o sobra una ‹c›, el tope no es C).',
      mt: { blocks: ['gt1', 'any', 'any'], passes: [['c', 'b', { tail: 'one' }]], idea: 'Se valida el formato y que n ≥ 2. Se marca una ‹c› y una ‹b› por vez; al terminar las ‹c› debe quedar exactamente una ‹b› sin marcar (m = p + 1).' } },
    g7: { lang: 'L = { aⁿbᵐcᵖ | p ≥ 1, n > p, m > 1 }', ok: (n, m, p) => p >= 1 && n > p && m > 1,
      rules: [['q0', 'a', 'Z', 'q1', 'AZ'], ['q1', 'a', 'A', 'q1', 'AA'], ['q1', 'b', 'A', 'B1', 'A'], ['B1', 'b', 'A', 'B2', 'A'], ['B2', 'b', 'A', 'B2', 'A'], ['B2', 'c', 'A', 'C', ''], ['C', 'c', 'A', 'C', '']],
      acc: (q, st) => q === 'C' && st[0] === 'A',
      idea: 'Se apila una A por cada ‹a› y cada ‹c› desapila una. B1 y B2 cuentan que haya al menos dos ‹b›. Como n > p y p ≥ 1, se acepta en C con una A sobre Z.',
      mt: { blocks: ['any', 'gt1', 'ge1'], passes: [['c', 'a', { tail: 'atLeastOne' }]], idea: 'Se valida el formato, que haya al menos dos ‹b› y al menos una ‹c›. Se marca una ‹c› y una ‹a› por vez; al terminar las ‹c› debe quedar al menos una ‹a› sin marcar (n > p).' } }
  };
  const created = new Set();
  // Crea (si no existe) el AP y la MT del lenguaje g con las letras indicadas. Devuelve el id.
  const make = (g, letters) => {
    const id = 'f_' + g + '_' + letters, S = SPECS[g];
    if (created.has(id)) return id; created.add(id);
    const L = [...letters], al = letters, map = s => sub(s, L);
    const lang = sub(S.lang, L), nm = id + '·' + lang;
    const okf = w => { const t = split3(w, L[0], L[1], L[2]); return !!t && S.ok(t[0], t[1], t[2]); };
    const rules = S.rules.map(r => [r[0], r[1] === 'Z' ? 'Z' : r[1], r[2], r[3], r[4]]).map(r => [r[0], map(r[1]), r[2], r[3], r[4]]);
    const cond = lang.replace(/^L = \{ [^|]*\| /, '').replace(/ \}$/, ''), nombre = 'Parcial · ' + letters + ' · ' + cond;
    const ap = { id, name: nombre, lang, start: 'q0', alphabet: al, rules, accept: S.acc, ok: okf, idea: mapTxt(S.idea, L) };
    const acc = [], rej = []; let level = [''];
    for (let l = 0; l <= 8; l++) { level.forEach(w => { if (ap.ok(w) && acc.length < 5 && !acc.some(x => x.length === l)) acc.push(w); }); level = l < 8 ? level.flatMap(w => [...al].map(c => w + c)) : []; }
    const seen = new Set(acc); acc.forEach(a => [a + al[0], a.slice(0, -1), a.slice(1), al[1] + a, a + al[1]].forEach(c => { if (c && !seen.has(c) && !ap.ok(c) && rej.length < 4) { rej.push(c); seen.add(c); } }));
    ap.tests = acc.concat(rej); APC.presets.push(ap);
    const spec = { alphabet: L, blocks: S.mt.blocks, passes: S.mt.passes.map(p => MTC.pass(L[ 'abc'.indexOf(p[0]) ], L[ 'abc'.indexOf(p[1]) ], p[2])) };
    const m = Object.assign({ id, name: nombre, lang, kind: 'accept', alphabet: al, ok: okf, idea: mapTxt(S.mt.idea, L) }, MTC.acceptor(spec));
    MTC.machines.push(m);
    const vAp = (() => { let bad = 0, n = 0; const all = MTC.allWords(al, 9); all.forEach(w => { n++; if (!!APC.run(ap, w).acc !== !!ap.ok(w)) bad++; }); return { n, bad }; })();
    const vMt = MTC.verify(m, 9);
    ap.verif = vAp; m.verif = vMt;
    return id;
  };
  root.P2GEN = { make, SPECS };
})(typeof window !== 'undefined' ? window : globalThis);
