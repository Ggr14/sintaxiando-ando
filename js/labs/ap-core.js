/* Autómatas de pila deterministas de los parciales prácticos (3.er parcial, 2020 y 2021) y su ejecución.
   Reglas: [estado, símbolo leído, tope, estado nuevo, cadena que se apila (tope primero; '' = desapilar)].
   La palabra se acepta si, al terminar de leer, accept(estado, pila) es verdadero. Sin dependencias del navegador. */
(function (root) {
  'use strict';
  const re3 = (w, f) => { const m = /^(.*)$/.exec(w); return m ? f(w) : false; };
  const cnt = (w, c) => (w.match(new RegExp(c, 'g')) || []).length;
  const split3 = (w, a, b, c) => { const m = new RegExp('^(' + a + '*)(' + b + '*)(' + c + '*)$').exec(w); return m ? [m[1].length, m[2].length, m[3].length] : null; };

  const P = [
    { id: 't23', name: 'Tema 2.3', lang: 'L = { aⁿbᵐcᵖ | n impar, m = p + 1 }', start: 'q0', alphabet: 'abc',
      rules: [['q0', 'a', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q0', 'Z'], ['q1', 'b', 'Z', 'q2', 'Z'], ['q2', 'b', 'Z', 'q2', 'BZ'], ['q2', 'b', 'B', 'q2', 'BB'], ['q2', 'c', 'B', 'q3', ''], ['q3', 'c', 'B', 'q3', '']],
      accept: (q, st) => (q === 'q2' || q === 'q3') && st === 'Z',
      ok: w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[0] % 2 === 1 && t[1] === t[2] + 1; },
      tests: ['ab', 'abbc', 'aaabbbcc', 'abc', 'aab', 'abbcc', 'abcb', 'b', 'abbbcc'],
      idea: 'Las a solo cuentan su paridad (q0, q1). La primera b es «gratis» porque m = p + 1; cada b siguiente apila una B y cada c desapila una.' },
    { id: 't14', name: 'Tema 1.4', lang: 'L = { xⁿyᵐzᵖ | n > 1, m par, p = n + 1 }', start: 'q0', alphabet: 'xyz',
      rules: [['q0', 'x', 'Z', 'q1', 'XZ'], ['q1', 'x', 'X', 'q2', 'XX'], ['q2', 'x', 'X', 'q2', 'XX'], ['q2', 'y', 'X', 'O', 'X'], ['O', 'y', 'X', 'E', 'X'], ['E', 'y', 'X', 'O', 'X'],
        ['q2', 'z', 'X', 'W', ''], ['E', 'z', 'X', 'W', ''], ['W', 'z', 'X', 'W', ''], ['W', 'z', 'Z', 'F', 'Z']],
      accept: (q, st) => q === 'F' && st === 'Z',
      ok: w => { const t = split3(w, 'x', 'y', 'z'); return !!t && t[0] > 1 && t[1] % 2 === 0 && t[2] === t[0] + 1; },
      tests: ['xxzzz', 'xxyyzzz', 'xxxzzzz', 'xxyzzz', 'xzz', 'xxzz', 'xxyyyyzzz', 'xxzzzz', 'xxxyyzzz'],
      idea: 'Se apila una X por cada x (n ≥ 2 con q0, q1, q2). Las y solo alternan paridad (O, E). Cada z desapila una X y la z de más se consume sobre Z: p = n + 1.' },
    { id: 't25', name: 'Tema 2.5', lang: 'L = { aⁿbᵐcᵖ | n impar, p ≥ 0, m = 2p }', start: 'q0', alphabet: 'abc',
      rules: [['q0', 'a', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q0', 'Z'], ['q1', 'b', 'Z', 'P1', 'BZ'], ['P1', 'b', 'B', 'P0', 'B'], ['P0', 'b', 'B', 'P1', 'BB'], ['P0', 'c', 'B', 'C', ''], ['C', 'c', 'B', 'C', '']],
      accept: (q, st) => (q === 'q1' || q === 'P0' || q === 'C') && st === 'Z',
      ok: w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[0] % 2 === 1 && t[1] === 2 * t[2]; },
      tests: ['a', 'abbc', 'aaabbbbcc', 'abc', 'aabbc', 'abb', 'abbcc', 'abbbc', 'cbba'],
      idea: 'Como m = 2p, solo se apila una B cada dos b (la primera apila, la segunda no) y cada c desapila una B. Se acepta con la pila en Z.' },
    { id: 't44', name: 'Tema 4.4', lang: 'L = { xⁿyᵐzᵖ | 0 < n < 3, m > 1, p = 2m }', start: 'q0', alphabet: 'xyz',
      rules: [['q0', 'x', 'Z', 'q1', 'Z'], ['q1', 'x', 'Z', 'q2', 'Z'], ['q1', 'y', 'Z', 'Y1', 'BBZ'], ['q2', 'y', 'Z', 'Y1', 'BBZ'], ['Y1', 'y', 'B', 'Y2', 'BBB'], ['Y2', 'y', 'B', 'Y2', 'BBB'], ['Y2', 'z', 'B', 'W', ''], ['W', 'z', 'B', 'W', '']],
      accept: (q, st) => q === 'W' && st === 'Z',
      ok: w => { const t = split3(w, 'x', 'y', 'z'); return !!t && t[0] > 0 && t[0] < 3 && t[1] > 1 && t[2] === 2 * t[1]; },
      tests: ['xyyzzzz', 'xxyyzzzz', 'xyzz', 'xxxyyzzzz', 'xyyzzz', 'yyzzzz', 'xyyyzzzzzz', 'xyyzzzzz', 'xxyyyzzzzzz'],
      idea: 'Cada y apila dos B (como p = 2m) y cada z desapila una. Los estados Y1 e Y2 garantizan m > 1 y q0, q1, q2 que n sea 1 o 2.' },
    { id: 't45', name: 'Tema 4.5', lang: 'L = { aⁿbᵐcᵖ | m ≥ 0, n = 2m, p impar }', start: 'q0', alphabet: 'abc',
      rules: [['q0', 'a', 'Z', 'A1', 'AZ'], ['A1', 'a', 'A', 'A0', 'A'], ['A0', 'a', 'A', 'A1', 'AA'], ['A0', 'b', 'A', 'B', ''], ['B', 'b', 'A', 'B', ''],
        ['q0', 'c', 'Z', 'C1', 'Z'], ['B', 'c', 'Z', 'C1', 'Z'], ['C1', 'c', 'Z', 'C0', 'Z'], ['C0', 'c', 'Z', 'C1', 'Z']],
      accept: (q, st) => q === 'C1' && st === 'Z',
      ok: w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[0] === 2 * t[1] && t[2] % 2 === 1; },
      tests: ['c', 'aabc', 'aaaabbc', 'aabccc', 'abc', 'aabcc', 'aaabbc', 'aabbc', 'ccc'],
      idea: 'Con n = 2m se apila una A cada dos a. Cada b desapila una A y solo después se cuentan las c por paridad (C1 es de aceptación con pila en Z).' },
    { id: 't41', name: 'Tema 4.1', lang: 'L = { aⁿbᵐcᵖ | m impar, p ≥ 0, n > p }', start: 'q0', alphabet: 'abc',
      rules: [['q0', 'a', 'Z', 'q1', 'AZ'], ['q1', 'a', 'A', 'q1', 'AA'], ['q1', 'b', 'A', 'B1', 'A'], ['B1', 'b', 'A', 'B0', 'A'], ['B0', 'b', 'A', 'B1', 'A'], ['B1', 'c', 'A', 'C', ''], ['C', 'c', 'A', 'C', '']],
      accept: (q, st) => (q === 'B1' || q === 'C') && st[0] === 'A',
      ok: w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[1] % 2 === 1 && t[0] > t[2]; },
      tests: ['ab', 'aabc', 'aaabbbcc', 'abc', 'aabbc', 'aabcc', 'abbb', 'bc', 'aabbbc'],
      idea: 'Se apila una A por cada a y cada c desapila una. Como n > p, al terminar tiene que quedar al menos una A en el tope (la pila no vuelve a Z).' },
    { id: 'p2020', name: '2020 · Viernes', lang: 'L = { aⁿbᵐcᵖ | p ≥ 0, n > p, m > 1 }', start: 'q0', alphabet: 'abc',
      rules: [['q0', 'a', 'Z', 'q1', 'AZ'], ['q1', 'a', 'A', 'q1', 'AA'], ['q1', 'b', 'A', 'B1', 'A'], ['B1', 'b', 'A', 'B2', 'A'], ['B2', 'b', 'A', 'B2', 'A'], ['B2', 'c', 'A', 'C', ''], ['C', 'c', 'A', 'C', '']],
      accept: (q, st) => (q === 'B2' || q === 'C') && st[0] === 'A',
      ok: w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[1] > 1 && t[0] > t[2]; },
      tests: ['abb', 'aabbc', 'aaabbcc', 'ab', 'aabcc', 'abbc', 'bbc', 'aabbcc', 'aabbb'],
      idea: 'Igual que el 4.1 pero B1 y B2 cuentan que haya al menos dos b. Se acepta en B2 o C con una A sobre Z.' }
  ];

  function run(p, w) {
    let q = p.start, st = ['Z'];
    const trace = [{ q, rest: w, st: st.join('') }];
    for (let i = 0; i < w.length; i++) {
      const r = p.rules.find(x => x[0] === q && x[1] === w[i] && x[2] === st[0]);
      if (!r) return { acc: false, trace, stuck: true };
      st = (r[4] + st.slice(1).join('')).split('').filter(Boolean); q = r[3];
      trace.push({ q, rest: w.slice(i + 1), st: st.join('') });
    }
    return { acc: !!p.accept(q, st.join('')), trace };
  }
  root.APC = { presets: P, run };
})(typeof window !== 'undefined' ? window : globalThis);
