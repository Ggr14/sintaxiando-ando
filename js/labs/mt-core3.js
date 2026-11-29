/* Máquinas de Turing multicinta. Una regla es [estado, [lee…], estado nuevo, [escribe…], [mueve…]], con un elemento por cinta.
   En «lee», '*' acepta cualquier símbolo; en «escribe», '=' deja la celda como está. Se prueban las reglas de cada estado en orden.
   Δ es el blanco. Si ninguna regla se aplica, la máquina se bloquea y rechaza. Sin dependencias del navegador. */
(function (root) {
  'use strict';
  const T = root.MTC, BL = T.BL;
  const byState = m => { if (!m._by) { m._by = new Map(); m.rules.forEach(r => { if (!m._by.has(r[0])) m._by.set(r[0], []); m._by.get(r[0]).push(r); }); } return m._by; };
  function startM(m, w) {
    const ini = m.init ? m.init(w) : Array.from({ length: m.tapes }, (_, i) => (i === 0 ? w : ''));
    return { tapes: ini.map((s, i) => { const c = new Map(); (i === 0 && m.encode ? m.encode(w) : [...s]).forEach((x, k) => c.set(k, x)); return c; }), heads: ini.map(() => 0), q: m.start, steps: 0, multi: true };
  }
  const read = (st, i) => (st.tapes[i].has(st.heads[i]) ? st.tapes[i].get(st.heads[i]) : BL);
  function stepM(m, st) {
    if (m.final.includes(st.q)) return 'accept';
    const rd = st.heads.map((_, i) => read(st, i)), rules = byState(m).get(st.q) || [];
    const r = rules.find(x => x[1].every((s, i) => s === '*' || s === rd[i]));
    if (!r) return 'reject';
    r[3].forEach((w, i) => { if (w === '=') return; if (w === BL) st.tapes[i].delete(st.heads[i]); else st.tapes[i].set(st.heads[i], w); });
    r[4].forEach((mv, i) => { st.heads[i] += mv === 'D' ? 1 : mv === 'I' ? -1 : 0; });
    st.q = r[2]; st.steps++;
    return m.final.includes(st.q) ? 'accept' : 'run';
  }
  const tapeStrs = st => st.tapes.map(c => { const ks = [...c.keys()]; if (!ks.length) return ''; let s = ''; for (let i = Math.min(...ks); i <= Math.max(...ks); i++) s += c.has(i) ? c.get(i) : BL; return s.replace(new RegExp(BL, 'g'), ''); });
  function runM(m, w, max) {
    max = max || 50000; const st = startM(m, w); let s = 'run';
    while (s === 'run' && st.steps < max) s = stepM(m, st);
    return { status: s === 'run' ? 'timeout' : s, steps: st.steps, tapes: tapeStrs(st), tape: tapeStrs(st).join(' | '), st };
  }
  function verifyM(m) {
    let n = 0, bad = 0, first = null;
    m.inputs.forEach(w => { n++; const r = runM(m, w); if (!(r.status === 'accept' && m.check(w, r.tapes))) { bad++; if (!first) first = w; } });
    return { n, bad, first };
  }
  // envoltorios: las funciones del módulo base atienden también a las máquinas multicinta
  const o = { start: T.start, step: T.step, run: T.run, verify: T.verify };
  T.start = (m, w) => (m.tapes ? startM(m, w) : o.start(m, w));
  T.step = (m, st) => (m.tapes ? stepM(m, st) : o.step(m, st));
  T.run = (m, w, max) => (m.tapes ? runM(m, w, max) : o.run(m, w, max));
  T.verify = (m, k) => (m.tapes ? verifyM(m) : o.verify(m, k));
  T.tapeStrs = tapeStrs;

  // ------------------------------------------------------------------ máquinas
  const R = () => { const rules = []; return { rules, add: (q, rd, q2, wr, mv) => rules.push([q, rd, q2, wr, mv]) }; };
  const all = T.allWords;
  const mk = (rules, start) => ({ start, final: ['qf'], rules });

  // 1.3 · suma binaria con tres cintas: x, y y el resultado
  function suma() {
    const { rules, add } = R(), B = ['0', '1'];
    add('r', [BL, BL, '*'], 'c0', ['=', '=', '='], ['I', 'I', 'N']);
    add('r', [BL, '*', '*'], 'r1', ['=', '=', '='], ['I', 'D', 'N']);
    add('r', ['*', BL, '*'], 'r2', ['=', '=', '='], ['D', 'I', 'N']);
    add('r', ['*', '*', '*'], 'r', ['=', '=', '='], ['D', 'D', 'N']);
    add('r1', ['*', BL, '*'], 'c0', ['=', '=', '='], ['N', 'I', 'N']); add('r1', ['*', '*', '*'], 'r1', ['=', '=', '='], ['N', 'D', 'N']);
    add('r2', [BL, '*', '*'], 'c0', ['=', '=', '='], ['I', 'N', 'N']); add('r2', ['*', '*', '*'], 'r2', ['=', '=', '='], ['D', 'N', 'N']);
    ['0', '1'].forEach(c => {
      add('c' + c, [BL, BL, '*'], 'qf', ['=', '=', c === '1' ? '1' : '='], ['N', 'N', 'N']);
      B.concat([BL]).forEach(a => B.concat([BL]).forEach(b => {
        if (a === BL && b === BL) return;
        const s = (a === BL ? 0 : +a) + (b === BL ? 0 : +b) + +c;
        add('c' + c, [a, b, '*'], 'c' + (s >> 1), ['=', '=', String(s % 2)], ['I', 'I', 'I']);
      }));
    });
    return mk(rules, 'r');
  }
  // 2.4 a) · el mayor de dos binarios de igual longitud: la tercera cinta recibe >, < o =
  function mayor() {
    const { rules, add } = R();
    add('g', [BL, BL, '*'], 'qf', ['=', '=', '≡'], ['N', 'N', 'N']);
    add('g', ['1', '0', '*'], 'qf', ['=', '=', '>'], ['N', 'N', 'N']); add('g', ['0', '1', '*'], 'qf', ['=', '=', '<'], ['N', 'N', 'N']);
    add('g', ['*', '*', '*'], 'g', ['=', '=', '='], ['D', 'D', 'N']);
    return mk(rules, 'g');
  }
  // 2.4 b) · símbolos más repetidos de una secuencia sobre {a, b, c}: cuatro cintas (entrada y un contador por símbolo)
  const subsets = ['abc', 'ab', 'ac', 'bc', 'a', 'b', 'c'];
  const outFor = (S, m) => (m === 0 ? 'V' : m === 1 ? 'N' : S === 'abc' ? 'T' : S);
  function repetidos() {
    const { rules, add } = R();
    ['a', 'b', 'c'].forEach((c, i) => { const wr = ['=', '=', '=', '=']; wr[i + 1] = '1'; const mv = ['D', 'N', 'N', 'N']; mv[i + 1] = 'D'; add('cp', [c, '*', '*', '*'], 'cp', wr, mv); });
    add('cp', [BL, '*', '*', '*'], 'k:abc:0', ['=', '=', '=', '='], ['N', 'I', 'I', 'I']);
    subsets.forEach(S => [0, 1, 2].forEach(m => {
      const st = 'k:' + S + ':' + m;
      [['1', BL]].length; for (let x = 0; x < 8; x++) {
        const cells = [x & 4 ? '1' : BL, x & 2 ? '1' : BL, x & 1 ? '1' : BL];
        const alive = ['a', 'b', 'c'].filter((c, i) => S.includes(c) && cells[i] === '1').join('');
        if (!alive) { const out = outFor(S, m); add(st, ['*', cells[0], cells[1], cells[2]], 'o:' + out + ':0', ['=', '=', '=', '='], ['N', 'N', 'N', 'N']); }
        else add(st, ['*', cells[0], cells[1], cells[2]], 'k:' + alive + ':' + Math.min(m + 1, 2), ['=', '=', '=', '='], ['N', 'I', 'I', 'I']);
      }
    }));
    ['V', 'N', 'T'].concat(subsets.filter(s => s.length < 3)).forEach(out => [...out].forEach((ch, i) => add('o:' + out + ':' + i, ['*', '*', '*', '*'], i === out.length - 1 ? 'qf' : 'o:' + out + ':' + (i + 1), [ch, '=', '=', '='], ['D', 'N', 'N', 'N'])));
    return mk(rules, 'cp');
  }
  const expRep = w => { const c = ['a', 'b', 'c'].map(x => (w.match(new RegExp(x, 'g')) || []).length), mx = Math.max(...c); if (mx === 0) return 'V'; if (mx === 1) return 'N'; const S = ['a', 'b', 'c'].filter((x, i) => c[i] === mx).join(''); return S === 'abc' ? 'T' : S; };
  // 2.2 b) · producto en unario: tres cintas (m, n y m·n)
  function producto() {
    const { rules, add } = R();
    add('q0', [BL, '*', '*'], 'qf', ['=', '=', '='], ['N', 'N', 'N']); add('q0', ['1', '*', '*'], 'cp', ['=', '=', '='], ['N', 'N', 'N']);
    add('cp', ['*', '1', '*'], 'cp', ['=', '=', '1'], ['N', 'D', 'D']); add('cp', ['*', BL, '*'], 'rw', ['=', '=', '='], ['N', 'I', 'N']);
    add('rw', ['*', '1', '*'], 'rw', ['=', '=', '='], ['N', 'I', 'N']); add('rw', ['*', BL, '*'], 'nx', ['=', '=', '='], ['N', 'D', 'N']);
    add('nx', ['*', '*', '*'], 'q0', ['=', '=', '='], ['D', 'N', 'N']);
    return mk(rules, 'q0');
  }
  // 2.2 e) · inversa de una palabra sobre {a, b}: la segunda cinta recibe la inversa
  function inversa() {
    const { rules, add } = R();
    ['a', 'b'].forEach(c => { add('rd', [c, '*'], 'rd', ['=', '='], ['D', 'N']); add('wr', [c, '*'], 'wr', ['=', c], ['I', 'D']); });
    add('rd', [BL, '*'], 'wr', ['=', '='], ['I', 'N']); add('wr', [BL, '*'], 'qf', ['=', '='], ['N', 'N']);
    return mk(rules, 'rd');
  }

  const pairs = (alpha, n) => { const out = []; all(alpha, n).forEach(u => { if (u.length) all(alpha, n).forEach(v => { if (v.length === u.length) out.push(u + ',' + v); }); }); return out; };
  const bin2 = (alpha, n) => { const out = []; all(alpha, n).forEach(u => { if (u.length) all(alpha, n).forEach(v => { if (v.length) out.push(u + ',' + v); }); }); return out; };
  const M = T.machines;
  M.push(Object.assign({ id: 'tp4_13m', name: 'TP4 1.3 (3 cintas)', lang: 'Suma de dos números binarios con MT de 3 cintas: x en la cinta 1, y en la 2 y el resultado en la 3 (entrada «x,y»; pueden tener distinta longitud)', kind: 'transform', alphabet: '01', tapes: 3,
    labels: ['Cinta 1 (x)', 'Cinta 2 (y)', 'Cinta 3 (resultado)'], init: w => { const [x, y] = w.split(','); return [x, y, '']; }, inputs: bin2('01', 4),
    check: (w, t) => { const [x, y] = w.split(','); return parseInt(t[2] || '0', 2) === parseInt(x, 2) + parseInt(y, 2); }, show: (w, t) => t[2] || '0',
    idea: 'Cada cabezal empieza en el extremo derecho de su número (cintas 1 y 2) y todos se mueven hacia la izquierda a la vez: en cada paso se suman los dos bits y el acarreo (que va en el estado), el bit de la suma se escribe en la cinta 3 y, al agotarse los dos números, si queda acarreo se escribe un 1 más. Lee cada bit una sola vez: es una pasada.' }, suma()));
  M.push(Object.assign({ id: 'tp4_24a', name: 'TP4 2.4 a)', lang: 'El mayor de dos números binarios de igual longitud: la cinta 3 recibe > (x mayor), < (y mayor) o ≡ (iguales)', kind: 'transform', alphabet: '01', tapes: 3,
    labels: ['Cinta 1 (x)', 'Cinta 2 (y)', 'Cinta 3 (resultado)'], init: w => { const [x, y] = w.split(','); return [x, y, '']; }, inputs: pairs('01', 4),
    check: (w, t) => { const [x, y] = w.split(','); const a = parseInt(x, 2), b = parseInt(y, 2); return t[2] === (a > b ? '>' : a < b ? '<' : '≡'); }, show: (w, t) => t[2],
    idea: 'Suposición: los dos números tienen la misma cantidad de bits (el más corto se completa con ceros a la izquierda). Los cabezales avanzan juntos desde el bit más significativo; en la primera posición donde difieren se decide: 1 contra 0 es «>», 0 contra 1 es «<». Si se agotan sin diferencias son iguales (≡).' }, mayor()));
  M.push(Object.assign({ id: 'tp4_24b', name: 'TP4 2.4 b)', lang: 'Símbolos que más se repiten en una secuencia sobre {a, b, c} (4 cintas). Salida: V vacía, N sin repeticiones, T los tres igual, o el/los símbolos más repetidos', kind: 'transform', alphabet: 'abc', tapes: 4,
    labels: ['Cinta 1 (entrada y resultado)', 'Cinta 2 (cuenta de a)', 'Cinta 3 (cuenta de b)', 'Cinta 4 (cuenta de c)'], init: w => [w, '', '', ''], inputs: all('abc', 7),
    check: (w, t) => t[0] === w + expRep(w), show: (w, t) => t[0].slice(w.length) || '—',
    idea: 'Una pasada por la entrada cuenta en unario: cada a suma una marca en la cinta 2, cada b en la 3 y cada c en la 4. Después los tres cabezales retroceden juntos: en cada paso se queda con los contadores que todavía tienen marcas. El último conjunto no vacío son los más repetidos; si hubo un solo paso no hay repeticiones, y si sobrevivieron los tres, empatan. El resultado se escribe al final de la cinta 1.' }, repetidos()));
  M.push(Object.assign({ id: 'tp4_22b', name: 'TP4 2.2 b)', lang: 'Producto de dos números en unario: 1ᵐ en la cinta 1, 1ⁿ en la 2 y 1ᵐ⁺ⁿ… = 1ᵐˣⁿ en la 3 (entrada «1ᵐ,1ⁿ»)', kind: 'transform', alphabet: '1', tapes: 3,
    labels: ['Cinta 1 (m)', 'Cinta 2 (n)', 'Cinta 3 (m · n)'], init: w => { const [x, y] = w.split(','); return [x, y, '']; }, inputs: bin2('1', 4).concat(['1,', ',1', ',']).filter((w, i, a) => a.indexOf(w) === i),
    check: (w, t) => { const [x, y] = w.split(','); return t[2].length === x.length * y.length; }, show: (w, t) => t[2].length + ' unos',
    idea: 'Por cada 1 de la cinta 1 se copian los n unos de la cinta 2 a la cinta 3 (que va acumulando) y se rebobina la cinta 2. Al terminar la cinta 1, la cinta 3 tiene m · n unos.' }, producto()));
  M.push(Object.assign({ id: 'tp4_22e', name: 'TP4 2.2 e)', lang: 'Inversa de una palabra sobre {a, b}: la cinta 2 recibe la palabra al revés', kind: 'transform', alphabet: 'ab', tapes: 2,
    labels: ['Cinta 1 (entrada)', 'Cinta 2 (inversa)'], init: w => [w, ''], inputs: all('ab', 8),
    check: (w, t) => t[1] === [...w].reverse().join(''), show: (w, t) => t[1] || 'λ',
    idea: 'El cabezal de la cinta 1 recorre la entrada hasta el final y después retrocede; por cada símbolo que lee escribe una copia en la cinta 2, que avanza hacia la derecha. La cinta 2 queda con la palabra invertida.' }, inversa()));
})(typeof window !== 'undefined' ? window : globalThis);
