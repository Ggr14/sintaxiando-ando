/* Más máquinas de Turing del TP 4: palíndromos, símbolo central, ww, aⁿbⁿcⁿdⁿ, igual cantidad de a y b, quitar las c, dos pistas y suma binaria.
   Se suman al catálogo de mt-core.js. */
(function (root) {
  'use strict';
  const T = root.MTC, BL = T.BL, M = T.machines, cnt = T.cnt;
  const mk = (R, start) => ({ start, final: ['qf'], rules: R });
  const A = () => { const R = []; return { R, add: (q, r, q2, w, mv) => R.push([q, r, q2, w, mv]) }; };

  function noPalindromo() {
    const { R, add } = A(), S = ['a', 'b', 'X'];
    add('p0', 'X', 'p0', 'X', 'D'); add('p0', 'a', 'ra', 'X', 'D'); add('p0', 'b', 'rb', 'X', 'D');
    ['a', 'b'].forEach(c => { const r = 'r' + c, l = 'l' + c, o = c === 'a' ? 'b' : 'a'; S.forEach(x => add(r, x, r, x, 'D')); add(r, BL, l, BL, 'I'); add(l, 'X', l, 'X', 'I'); add(l, c, 'ret', 'X', 'I'); add(l, o, 'qf', o, 'N'); });
    S.forEach(x => add('ret', x, 'ret', x, 'I')); add('ret', BL, 'p0', BL, 'D');
    return mk(R, 'p0');
  }
  function centralIgual() {
    const { R, add } = A(), S = ['a', 'b', 'X'];
    add('q0', 'a', 'fr_a', 'X', 'D'); add('q0', 'b', 'fr_b', 'X', 'D');
    ['a', 'b'].forEach(s => {
      S.forEach(x => add('fr_' + s, x, 'fr_' + s, x, 'D')); add('fr_' + s, BL, 'gr_' + s, BL, 'I');
      add('gr_' + s, 'X', 'gr_' + s, 'X', 'I'); add('gr_' + s, 'a', 'rt_' + s, 'X', 'I'); add('gr_' + s, 'b', 'rt_' + s, 'X', 'I'); add('gr_' + s, BL, 'qf', BL, 'N');
      S.forEach(x => add('rt_' + s, x, 'rt_' + s, x, 'I')); add('rt_' + s, BL, 'lm_' + s, BL, 'D');
      add('lm_' + s, 'X', 'lm_' + s, 'X', 'D');
      ['a', 'b'].forEach(t => {
        add('lm_' + s, t, 'fr2_' + s + t, 'X', 'D');
        S.forEach(x => add('fr2_' + s + t, x, 'fr2_' + s + t, x, 'D')); add('fr2_' + s + t, BL, 'gr2_' + s + t, BL, 'I');
        add('gr2_' + s + t, 'X', 'gr2_' + s + t, 'X', 'I'); add('gr2_' + s + t, 'a', 'rt_' + s, 'X', 'I'); add('gr2_' + s + t, 'b', 'rt_' + s, 'X', 'I');
        if (s === t) add('gr2_' + s + t, BL, 'qf', BL, 'N');
      });
    });
    return mk(R, 'q0');
  }
  function ww() {
    const { R, add } = A(), ALL = ['a', 'b', 'A', 'B', 'P', 'Q', 'X'], loop = (q, set, mv) => set.forEach(x => add(q, x, q, x, mv));
    loop('s0', ['A', 'B'], 'D'); add('s0', 'a', 'g1', 'A', 'D'); add('s0', 'b', 'g1', 'B', 'D'); add('s0', 'P', 'rl2', 'P', 'I'); add('s0', 'Q', 'rl2', 'Q', 'I'); add('s0', BL, 'rl2', BL, 'I');
    loop('g1', ALL, 'D'); add('g1', BL, 'g2', BL, 'I');
    loop('g2', ['A', 'B', 'P', 'Q'], 'I'); add('g2', 'a', 'ret1', 'P', 'I'); add('g2', 'b', 'ret1', 'Q', 'I');
    loop('ret1', ALL, 'I'); add('ret1', BL, 's0', BL, 'D');
    loop('rl2', ALL, 'I'); add('rl2', BL, 'c0', BL, 'D');
    add('c0', 'X', 'c0', 'X', 'D'); add('c0', 'A', 'fA', 'X', 'D'); add('c0', 'B', 'fB', 'X', 'D'); add('c0', BL, 'qf', BL, 'N');
    [['fA', 'P'], ['fB', 'Q']].forEach(([q, ok]) => { loop(q, ['A', 'B', 'X'], 'D'); add(q, ok, 'ret2', 'X', 'I'); });
    loop('ret2', ALL, 'I'); add('ret2', BL, 'c0', BL, 'D');
    return mk(R, 's0');
  }
  function igualAB() {
    const { R, add } = A(), S = ['a', 'b', 'c', 'X'];
    add('e0', 'X', 'e0', 'X', 'D'); add('e0', 'c', 'e0', 'c', 'D'); add('e0', 'a', 'sb', 'X', 'D'); add('e0', 'b', 'sa', 'X', 'D'); add('e0', BL, 'qf', BL, 'N');
    [['sb', 'b', ['a', 'c', 'X']], ['sa', 'a', ['b', 'c', 'X']]].forEach(([q, f, sk]) => { sk.forEach(x => add(q, x, q, x, 'D')); add(q, f, 'rt', 'X', 'I'); });
    S.forEach(x => add('rt', x, 'rt', x, 'I')); add('rt', BL, 'e0', BL, 'D');
    return mk(R, 'e0');
  }
  function compactar(S, borrar) {
    const { R, add } = A();
    S.forEach(x => add('f', x, borrar.includes(x) ? 'g' : 'f', borrar.includes(x) ? BL : x, 'D')); add('f', BL, 'qf', BL, 'N');
    S.forEach(x => { add('g', x, 'w' + x, BL, 'I'); S.concat([BL]).forEach(y => add('w' + x, y, 'g1', x, 'D')); });
    add('g', BL, 'bk1', BL, 'I'); add('g1', BL, 'g', BL, 'D');
    add('bk1', BL, 'bk', BL, 'I'); S.forEach(x => add('bk', x, 'bk', x, 'I')); add('bk', BL, 'f', BL, 'D');
    return mk(R, 'f');
  }
  function sumaBinaria() {
    const { R, add } = A(), S = ['00', '01', '10', '11'];
    S.forEach(x => add('r', x, 'r', x, 'D')); add('r', BL, 's0', BL, 'I');
    ['0', '1'].forEach(c => S.forEach(x => { const t = +x[0] + +x[1] + +c; add('s' + c, x, 's' + (t >> 1), (t % 2) + x[1], 'I'); }));
    add('s0', BL, 'qf', BL, 'N'); add('s1', BL, 'qf', '10', 'N');
    return mk(R, 'r');
  }

  const all = T.allWords;
  const pair = w => { const [u, v] = w.split(','); return [...u].map((c, i) => c + v[i]); };
  const mkPairs = (alpha, n) => { const out = []; all(alpha, n).forEach(u => { if (u.length) all(alpha, n).forEach(v => { if (v.length === u.length) out.push(u + ',' + v); }); }); return out; };
  const isPal = w => w === [...w].reverse().join('');
  const abc = (id, name, lang, alphabet, ok, mach, idea) => Object.assign({ id, name, lang, kind: 'accept', alphabet, ok, idea, all: true }, mach);
  const split = (w, n) => { const m = new RegExp('^' + 'abcd'.slice(0, n).split('').map(c => '(' + c + '+)').join('') + '$').exec(w); return m ? m.slice(1).map(x => x.length) : null; };

  [
    abc('tp4_21b', 'TP4 2.1 b)', 'Complemento del lenguaje palíndromo (Σ = {a, b})', 'ab', w => !isPal(w), noPalindromo(),
      'Se compara el primer símbolo sin tachar con el último: si son iguales se tachan los dos (X) y se repite; si son distintos, la palabra no es palíndromo y se acepta. Si se tacha todo sin diferencias, es palíndromo y se rechaza.'),
    abc('tp4_21c', 'TP4 2.1 c)', 'Longitud impar y símbolo central igual al primero', 'ab', w => w.length % 2 === 1 && w[(w.length - 1) / 2] === w[0], centralIgual(),
      'Se recuerda el primer símbolo en el estado y se tacha desde ambos extremos hacia el centro, de a pares. Si queda una sola celda sin tachar, se compara con el símbolo recordado; si se agotan de a pares, la longitud era par y se rechaza.'),
    abc('tp4_14', 'TP4 1.4', 'Patrón ww, con w ∈ {a, b}*', 'ab', w => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2), ww(),
      'Primero se marca la mitad izquierda (A, B) y la derecha (P, Q) tachando desde ambos extremos; si sobra un símbolo, la longitud es impar y se rechaza. Después se compara cada símbolo de la mitad izquierda con el de la misma posición de la mitad derecha.'),
    abc('tp4_26', 'TP4 2.6', 'Patrón aⁿbⁿcⁿdⁿ, n ≥ 1', 'abcd', w => { const t = split(w, 4); return !!t && t[0] === t[1] && t[1] === t[2] && t[2] === t[3]; },
      T.acceptor({ alphabet: ['a', 'b', 'c', 'd'], blocks: ['ge1', 'ge1', 'ge1', 'ge1'], passes: [T.pass('a', 'b'), T.pass('b', 'c', { dFrom: ['b', 'B'], dMark: 'E', fMark: 'C' }), T.pass('c', 'd', { dFrom: ['c', 'C'], dMark: 'F', fMark: 'D' })] }),
      'Se arma por bloques (pasadas): primero se aparea cada a con una b, después cada b con una c y por último cada c con una d. Las cuatro cantidades deben agotarse juntas.'),
    abc('tp4_25a', 'TP4 2.5 a)', 'Igual cantidad de «a» que de «b» (Σ = {a, b, c})', 'abc', w => cnt(w, 'a') === cnt(w, 'b'), igualAB(),
      'Se tacha la primera a o b que aparece y se busca, hacia la derecha, un símbolo del otro tipo para tacharlo. Si no se encuentra se rechaza; si se agotan juntos se acepta. Las c se ignoran.')
  ].forEach(m => M.push(m));

  { const m = M.find(x => x.id === 'tp4_26'), ex = []; for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) for (let c = 0; c <= 3; c++) for (let d = 0; d <= 3; d++) ex.push('a'.repeat(a) + 'b'.repeat(b) + 'c'.repeat(c) + 'd'.repeat(d)); m.inputs = all('abcd', 6).concat(ex); }
  M.push(Object.assign({ id: 'tp4_25b', name: 'TP4 2.5 b)', lang: 'Eliminar las «c» (Σ = {a, b, c})', kind: 'transform', alphabet: 'abc', f: w => w.replace(/c/g, ''),
    idea: 'Se busca la primera c, se la borra y se desplaza el resto de la cinta una celda hacia la izquierda; se vuelve al comienzo y se repite hasta que no queden c.' }, compactar(['a', 'b', 'c'], ['c'])));
  M.push(Object.assign({ id: 'tp4_23', name: 'TP4 2.3 (dos pistas)', lang: 'Dos pistas: se eliminan las posiciones donde ambos símbolos son iguales (entrada «pista1,pista2»)', kind: 'transform', alphabet: 'ab', multi: true,
    encode: pair, inputs: mkPairs('ab', 4), f: w => pair(w).filter(c => c[0] !== c[1]).join(''),
    idea: 'Cada celda guarda un par de símbolos (uno por pista). Se recorre la cinta; si el par tiene dos símbolos iguales se borra la celda y se desplaza el resto una celda a la izquierda. Ejemplo del enunciado: abbaab / bbaabb deja ab, ba, ab, es decir las pistas aba / bab.' }, compactar(['ab', 'ba', 'aa', 'bb'], ['aa', 'bb'])));
  M.push(Object.assign({ id: 'tp4_13', name: 'TP4 1.3 (suma binaria)', lang: 'Suma de dos números binarios de igual longitud con una MT de dos pistas (entrada «x,y»)', kind: 'transform', alphabet: '01', multi: true,
    encode: pair, inputs: mkPairs('01', 4), f: w => { const [x, y] = w.split(','); return (parseInt(x, 2) + parseInt(y, 2)).toString(2); },
    check: (w, tape) => { const top = (tape.match(/../g) || []).map(c => c[0]).join(''); const [x, y] = w.split(','); return parseInt(top || '0', 2) === parseInt(x, 2) + parseInt(y, 2); },
    idea: 'Se recorre de derecha a izquierda. En cada columna se suman los dos bits y el acarreo (que se guarda en el estado), se escribe el bit de la suma en la pista superior y el acarreo pasa a la columna siguiente. Al final, si queda acarreo, se escribe un 1 en una celda nueva a la izquierda.' }, sumaBinaria()));
})(typeof window !== 'undefined' ? window : globalThis);
