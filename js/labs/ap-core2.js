/* Autómatas de pila deterministas del Trabajo Práctico 3 (aceptación por estado final con la pila en Z). Se suman a los de ap-core.js. */
(function (root) {
  'use strict';
  const cnt = (w, c) => (w.match(new RegExp(c, 'g')) || []).length;
  const split3 = (w, a, b, c) => { const m = new RegExp('^(' + a + '*)(' + b + '*)(' + c + '*)$').exec(w); return m ? [m[1].length, m[2].length, m[3].length] : null; };
  const tp = (id, name, lang, alphabet, rules, accept, ok, idea) => ({ id, name, lang, start: 'q0', alphabet, rules, accept, ok, idea });
  const z = qs => (q, st) => qs.includes(q) && st === 'Z';
  const P = [
    tp('tp16a', 'TP3 1.6 a)', 'L = { aⁿ⁺ᵐ bⁿ cᵐ | n, m ≥ 1 }', 'abc',
      [['q0', 'a', 'Z', 'q1', 'AZ'], ['q1', 'a', 'A', 'q1', 'AA'], ['q1', 'b', 'A', 'B', ''], ['B', 'b', 'A', 'B', ''], ['B', 'c', 'A', 'C', ''], ['C', 'c', 'A', 'C', '']], z(['C']),
      w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[1] >= 1 && t[2] >= 1 && t[0] === t[1] + t[2]; },
      'Se apila una A por cada a; cada b y cada c desapilan una. Si la pila vuelve a Z al terminar, hay tantas a como b más c. Los estados B y C aseguran n, m ≥ 1.'),
    tp('tp16b', 'TP3 1.6 b)', 'L = { aⁿ (b + c)ᵐ | n, m ≥ 0, |w|_b = |w|_a }', 'abc',
      [['q0', 'a', 'Z', 'q0', 'AZ'], ['q0', 'a', 'A', 'q0', 'AA'], ['q0', 'b', 'A', 'q1', ''], ['q0', 'c', 'Z', 'q1', 'Z'], ['q0', 'c', 'A', 'q1', 'A'], ['q1', 'b', 'A', 'q1', ''], ['q1', 'c', 'Z', 'q1', 'Z'], ['q1', 'c', 'A', 'q1', 'A']], z(['q0', 'q1']),
      w => { const m = /^(a*)([bc]*)$/.exec(w); return !!m && cnt(m[2], 'b') === m[1].length; },
      'Cada a apila una A y cada b desapila una; las c no cambian la pila. Se acepta con la pila en Z (tantas b como a).'),
    tp('tp27a', 'TP3 2.7 a)', 'L = { aⁿ bⁿ⁺ᵐ aᵐ | n, m ≥ 0 }', 'ab',
      [['q0', 'a', 'Z', 'q0', 'AZ'], ['q0', 'a', 'A', 'q0', 'AA'], ['q0', 'b', 'A', 'q1', ''], ['q0', 'b', 'Z', 'q2', 'BZ'], ['q1', 'b', 'A', 'q1', ''], ['q1', 'b', 'Z', 'q2', 'BZ'], ['q2', 'b', 'Z', 'q2', 'BZ'], ['q2', 'b', 'B', 'q2', 'BB'], ['q2', 'a', 'B', 'q3', ''], ['q3', 'a', 'B', 'q3', '']], z(['q0', 'q1', 'q2', 'q3']),
      w => { const m = /^(a*)(b*)(a*)$/.exec(w); return !!m && m[2].length === m[1].length + m[3].length; },
      'Las a apilan A; las b desapilan las A (n de ellas) y, cuando la pila llega a Z, cada b siguiente apila una B; las a finales desapilan las B. Se decide mirando el tope.'),
    tp('tp27b', 'TP3 2.7 b)', 'L = { (x + y)ⁿ zⁿ | n ≥ 0 }', 'xyz',
      [['q0', 'x', 'Z', 'q0', 'AZ'], ['q0', 'y', 'Z', 'q0', 'AZ'], ['q0', 'x', 'A', 'q0', 'AA'], ['q0', 'y', 'A', 'q0', 'AA'], ['q0', 'z', 'A', 'q1', ''], ['q1', 'z', 'A', 'q1', '']], z(['q0', 'q1']),
      w => { const m = /^([xy]*)(z*)$/.exec(w); return !!m && m[1].length === m[2].length; },
      'Cada x o y apila una A (no importa cuál) y cada z desapila una. Se acepta con la pila en Z.'),
    tp('tp27c', 'TP3 2.7 c)', 'L = { (a + b + c)ⁿ | n > 0, |w|_a = |w|_b }', 'abc',
      [['q0', 'a', 'Z', 'q1', 'AZ'], ['q0', 'b', 'Z', 'q1', 'BZ'], ['q0', 'c', 'Z', 'q1', 'Z'], ['q1', 'a', 'Z', 'q1', 'AZ'], ['q1', 'a', 'A', 'q1', 'AA'], ['q1', 'a', 'B', 'q1', ''], ['q1', 'b', 'Z', 'q1', 'BZ'], ['q1', 'b', 'B', 'q1', 'BB'], ['q1', 'b', 'A', 'q1', ''], ['q1', 'c', 'Z', 'q1', 'Z'], ['q1', 'c', 'A', 'q1', 'A'], ['q1', 'c', 'B', 'q1', 'B']], z(['q1']),
      w => w.length > 0 && cnt(w, 'a') === cnt(w, 'b'),
      'La pila lleva la diferencia entre a y b: A si sobran a, B si sobran b. Una a con B en el tope (o una b con A) la compensa. Las c no hacen nada. Se acepta con la pila en Z y al menos un símbolo leído.'),
    tp('tp27d', 'TP3 2.7 d)', 'L = { xⁿ yᵐ zᵖ | n ≥ 0, m par, p = 2n + 1 }', 'xyz',
      [['q0', 'x', 'Z', 'q0', 'XXZ'], ['q0', 'x', 'X', 'q0', 'XXX'], ['q0', 'y', 'X', 'O', 'X'], ['q0', 'y', 'Z', 'O', 'Z'], ['O', 'y', 'X', 'E', 'X'], ['O', 'y', 'Z', 'E', 'Z'], ['E', 'y', 'X', 'O', 'X'], ['E', 'y', 'Z', 'O', 'Z'],
        ['q0', 'z', 'X', 'P', ''], ['q0', 'z', 'Z', 'F', 'Z'], ['E', 'z', 'X', 'P', ''], ['E', 'z', 'Z', 'F', 'Z'], ['P', 'z', 'X', 'P', ''], ['P', 'z', 'Z', 'F', 'Z']], z(['F']),
      w => { const t = split3(w, 'x', 'y', 'z'); return !!t && t[1] % 2 === 0 && t[2] === 2 * t[0] + 1; },
      'Cada x apila dos X (p = 2n + 1). Las y solo alternan la paridad (O, E). Cada z desapila una X y la z de más se consume sobre Z.'),
    tp('tp27e', 'TP3 2.7 e)', 'L = { xⁿ yᵐ | n > 0, m > n }', 'xy',
      [['q0', 'x', 'Z', 'q1', 'XZ'], ['q1', 'x', 'X', 'q1', 'XX'], ['q1', 'y', 'X', 'q2', ''], ['q2', 'y', 'X', 'q2', ''], ['q2', 'y', 'Z', 'q3', 'Z'], ['q3', 'y', 'Z', 'q3', 'Z']], z(['q3']),
      w => { const t = split3(w, 'x', 'y', 'z'); return !!t && t[0] > 0 && t[1] > t[0]; },
      'Las x apilan X y las y las desapilan. Cuando se agotan, cada y de más pasa a q3 (de aceptación con la pila en Z): hay más y que x.'),
    tp('tp27f', 'TP3 2.7 f)', 'L = { xⁿ yᵐ | n < m }', 'xy',
      [['q0', 'x', 'Z', 'q1', 'XZ'], ['q0', 'y', 'Z', 'q3', 'Z'], ['q1', 'x', 'X', 'q1', 'XX'], ['q1', 'y', 'X', 'q2', ''], ['q2', 'y', 'X', 'q2', ''], ['q2', 'y', 'Z', 'q3', 'Z'], ['q3', 'y', 'Z', 'q3', 'Z']], z(['q3']),
      w => { const t = split3(w, 'x', 'y', 'z'); return !!t && t[0] < t[1]; },
      'Como el anterior, pero n puede ser 0: desde q0, una y con la pila en Z ya cuenta como una y de más.')
  ];
  // pruebas: las primeras aceptadas de distinta longitud y palabras casi válidas rechazadas
  P.forEach(p => {
    const acc = [], rej = []; let level = [''];
    for (let l = 0; l <= 8; l++) {
      level.forEach(w => { if (p.ok(w) && acc.length < 5 && !acc.some(x => x.length === l)) acc.push(w); });
      level = l < 8 ? level.flatMap(w => p.alphabet.split('').map(c => w + c)) : [];
    }
    const seen = new Set(acc);
    acc.forEach(a => [a + p.alphabet[0], a.slice(0, -1), a.slice(1), p.alphabet[1] + a, a + p.alphabet[1]].forEach(c => { if (c && !seen.has(c) && !p.ok(c) && rej.length < 4) { rej.push(c); seen.add(c); } }));
    p.tests = acc.concat(rej);
  });
  root.APC.presets.push(...P);
})(typeof window !== 'undefined' ? window : globalThis);
