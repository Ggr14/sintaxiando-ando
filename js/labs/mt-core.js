/* Máquinas de Turing de los parciales y del TP 4: ejecución, generador de aceptores «marcar y comparar» y transformadores de cinta.
   Una máquina es { start, final: [estados], rules: [[estado, símbolo leído, estado nuevo, símbolo escrito, movimiento]] } con movimiento I, N o D.
   Δ es el blanco. Si no hay regla aplicable la máquina se bloquea y rechaza. Sin dependencias del navegador. */
(function (root) {
  'use strict';
  const BL = 'Δ';

  // ------------------------------------------------------------------ ejecución
  function index(m) { if (!m._map) { m._map = new Map(); m.rules.forEach(r => m._map.set(r[0] + '\u0001' + r[1], r)); } return m._map; }
  function start(m, w) { const cells = new Map(); (m.encode ? m.encode(w) : [...w]).forEach((c, i) => cells.set(i, c)); return { cells, head: 0, q: m.start, steps: 0 }; }
  function step(m, st) {
    if (m.final.includes(st.q)) return 'accept';
    const sym = st.cells.has(st.head) ? st.cells.get(st.head) : BL, r = index(m).get(st.q + '\u0001' + sym);
    if (!r) return 'reject';
    if (r[3] === BL) st.cells.delete(st.head); else st.cells.set(st.head, r[3]);
    st.q = r[2]; st.head += r[4] === 'D' ? 1 : r[4] === 'I' ? -1 : 0; st.steps++;
    return m.final.includes(st.q) ? 'accept' : 'run';
  }
  const tapeStr = st => { const ks = [...st.cells.keys()]; if (!ks.length) return ''; let s = ''; for (let i = Math.min(...ks); i <= Math.max(...ks); i++) s += st.cells.has(i) ? st.cells.get(i) : BL; return s; };
  function run(m, w, max) {
    max = max || 50000; const st = start(m, w); let s = 'run';
    while (s === 'run' && st.steps < max) s = step(m, st);
    return { status: s === 'run' ? 'timeout' : s, steps: st.steps, tape: tapeStr(st).replace(new RegExp(BL, 'g'), ''), st };
  }

  // ------------------------------------------------------------------ generador de aceptores
  const modeObj = m => ({
    any: { s: c => 0, ok: c => true }, odd: { s: c => 1 - c, ok: c => c === 1 }, even: { s: c => 1 - c, ok: c => c === 0 },
    ge1: { s: c => Math.min(c + 1, 1), ok: c => c >= 1 }, gt1: { s: c => Math.min(c + 1, 2), ok: c => c >= 2 }, r12: { s: c => Math.min(c + 1, 3), ok: c => c === 1 || c === 2 }
  }[m]);
  function acceptor(o) {
    const al = o.alphabet, rules = [], add = (q, r, q2, w, mv) => rules.push([q, r, q2, w, mv]);
    const marks = [...new Set(o.passes.flatMap(p => [p.dMark, p.fMark]))], all = al.concat(marks);
    const loop = (q, syms, mv) => syms.forEach(s => add(q, s, q, s, mv));
    const rl = (name, next) => { loop(name, all, 'I'); add(name, BL, next, BL, 'D'); };
    // Fase A: autómata finito que valida el formato a*b*c* y las cantidades simples (paridad, mínimos), solo moviéndose a la derecha
    const M = o.blocks.map(modeObj), names = new Map(), queue = [{ cur: 0, c: o.blocks.map(() => 0) }];
    const key = s => s.cur + ',' + s.c.join(','), nm = s => { const k = key(s); if (!names.has(k)) names.set(k, 'A' + names.size); return names.get(k); };
    nm(queue[0]); const seen = new Set([key(queue[0])]);
    while (queue.length) {
      const s = queue.shift(), q = nm(s);
      for (let i = s.cur; i < al.length; i++) {
        const c = s.c.slice(); c[i] = M[i].s(c[i]); const ns = { cur: i, c };
        if (!seen.has(key(ns))) { seen.add(key(ns)); queue.push(ns); }
        add(q, al[i], nm(ns), al[i], 'D');
      }
      if (s.c.every((v, i) => M[i].ok(v))) add(q, BL, 'R0', BL, 'I');
    }
    const startState = nm({ cur: 0, c: o.blocks.map(() => 0) });
    rl('R0', 'p0d1');
    // Fase B: pasadas de marcado
    o.passes.forEach((ps, p) => {
      const P = 'p' + p, nextStart = 'p' + (p + 1) + 'd1', last = p === o.passes.length - 1;
      for (let i = 1; i <= ps.kd; i++) {
        const st = P + 'd' + i;
        all.forEach(s => { if (ps.dFrom.includes(s)) add(st, s, P + 'rd' + i, ps.dMark, 'I'); else add(st, s, st, s, 'D'); });
        if (i === 1) add(st, BL, P + 'tr', BL, 'I');
        rl(P + 'rd' + i, i < ps.kd ? P + 'd' + (i + 1) : P + 'f1');
      }
      for (let j = 1; j <= ps.kf; j++) {
        const st = P + 'f' + j;
        all.forEach(s => { if (ps.fFrom.includes(s)) add(st, s, P + 'rf' + j, ps.fMark, 'I'); else add(st, s, st, s, 'D'); });
        if (ps.tail === 'neq') add(st, BL, 'qf', BL, 'N');
        rl(P + 'rf' + j, j < ps.kf ? P + 'f' + (j + 1) : P + 'd1');
      }
      rl(P + 'tr', P + 't0'); rl(P + 'rn', nextStart);
      const done = (st, s) => { if (last) add(st, s, 'qf', s, 'N'); else add(st, s, P + 'rn', s, 'I'); };
      const t0 = P + 't0', t1 = P + 't1', nonF = all.filter(s => !ps.fFrom.includes(s));
      if (ps.tail === 'zero') { loop(t0, nonF, 'D'); done(t0, BL); }
      else if (ps.tail === 'one') { loop(t0, nonF, 'D'); ps.fFrom.forEach(s => add(t0, s, t1, s, 'D')); loop(t1, nonF, 'D'); done(t1, BL); }
      else if (ps.tail === 'two') { const t2 = P + 't2'; loop(t0, nonF, 'D'); ps.fFrom.forEach(s => add(t0, s, t1, s, 'D')); loop(t1, nonF, 'D'); ps.fFrom.forEach(s => add(t1, s, t2, s, 'D')); loop(t2, nonF, 'D'); done(t2, BL); }
      else if (ps.tail === 'atLeastOne' || ps.tail === 'neq') { loop(t0, nonF, 'D'); ps.fFrom.forEach(s => done(t0, s)); }
      else { loop(t0, all, 'D'); done(t0, BL); }
    });
    return { start: startState, final: ['qf'], rules };
  }

  // ------------------------------------------------------------------ transformadores
  function duplicar() {
    const R = [], add = (q, r, q2, w, mv) => R.push([q, r, q2, w, mv]), all = ['a', 'b', 'P', 'Q', 'A', 'B'], loop = (q, mv, set) => (set || all).forEach(s => add(q, s, q, s, mv));
    loop('r0', 'D', ['a', 'b']); add('r0', BL, 'r1', BL, 'I'); add('r1', 'a', 'l0', 'P', 'I'); add('r1', 'b', 'l0', 'Q', 'I'); add('r1', BL, 'qf', BL, 'N');
    loop('l0', 'I'); add('l0', BL, 's0', BL, 'D');
    add('s0', 'A', 's0', 'A', 'D'); add('s0', 'B', 's0', 'B', 'D'); add('s0', 'a', 'ca', 'A', 'D'); add('s0', 'b', 'cb', 'B', 'D'); add('s0', 'P', 'fa', 'A', 'D'); add('s0', 'Q', 'fb', 'B', 'D');
    ['ca', 'cb'].forEach(q => { loop(q, 'D'); add(q, BL, 'l0', q === 'ca' ? 'a' : 'b', 'I'); });
    ['fa', 'fb'].forEach(q => { loop(q, 'D'); add(q, BL, 'u0', q === 'fa' ? 'a' : 'b', 'I'); });
    loop('u0', 'I'); add('u0', BL, 'u1', BL, 'D'); add('u1', 'A', 'u1', 'a', 'D'); add('u1', 'B', 'u1', 'b', 'D'); add('u1', 'a', 'u1', 'a', 'D'); add('u1', 'b', 'u1', 'b', 'D'); add('u1', BL, 'qf', BL, 'N');
    return { start: 'r0', final: ['qf'], rules: R };
  }
  function comparar() {
    const R = [], add = (q, r, q2, w, mv) => R.push([q, r, q2, w, mv]), S = ['y', 'Y', 'x', 'X'], loop = (q, mv, set) => (set || S).forEach(s => add(q, s, q, s, mv));
    add('c0', 'Y', 'c0', 'Y', 'D'); add('c0', 'y', 'g1', 'Y', 'D'); add('c0', 'x', 'w1', 'x', 'D'); add('c0', 'X', 'sx', 'X', 'D'); add('c0', BL, 'u0', '0', 'I');
    add('sx', 'X', 'sx', 'X', 'D'); add('sx', 'x', 'w1', 'x', 'D'); add('sx', BL, 'u0', '0', 'I');
    loop('g1', 'D', ['y', 'Y', 'X']); add('g1', 'x', 'rl', 'X', 'I'); add('g1', BL, 'u0', '2', 'I');
    loop('rl', 'I'); add('rl', BL, 'c0', BL, 'D');
    loop('w1', 'D'); add('w1', BL, 'u0', '1', 'I');
    loop('u0', 'I', S.concat(['0', '1', '2'])); add('u0', BL, 'u1', BL, 'D');
    add('u1', 'Y', 'u1', 'y', 'D'); add('u1', 'X', 'u1', 'x', 'D'); ['y', 'x', '0', '1', '2'].forEach(s => add('u1', s, 'u1', s, 'D')); add('u1', BL, 'qf', BL, 'N');
    return { start: 'c0', final: ['qf'], rules: R };
  }

  // ------------------------------------------------------------------ catálogo
  const cnt = (w, c) => (w.match(new RegExp(c, 'g')) || []).length;
  const split3 = (w, a, b, c) => { const m = new RegExp('^(' + a + '*)(' + b + '*)(' + c + '*)$').exec(w); return m ? [m[1].length, m[2].length, m[3].length] : null; };
  const acc = (id, name, lang, alphabet, ok, spec, idea, extra) => Object.assign({ id, name, lang, kind: 'accept', alphabet, ok, idea }, extra || {}, acceptor(spec));
  const pass = (d, f, o) => Object.assign({ dFrom: [d], dMark: d.toUpperCase(), fFrom: [f], fMark: f.toUpperCase(), kd: 1, kf: 1, tail: 'zero' }, o || {});
  const AP = (root.APC && root.APC.presets) || [];
  const apOk = id => (AP.find(p => p.id === id) || {}).ok;
  const M = [
    acc('t23', 'Tema 2.3', 'L = { aⁿbᵐcᵖ | n impar, m = p + 1 }', 'abc', apOk('t23'), { alphabet: ['a', 'b', 'c'], blocks: ['odd', 'any', 'any'], passes: [pass('c', 'b', { tail: 'one' })] },
      'Primero se valida el formato a*b*c* y que la cantidad de a sea impar (recorrido de izquierda a derecha). Después se marca una c y una b por vez; al terminar las c debe quedar exactamente una b sin marcar (m = p + 1).'),
    acc('t14', 'Tema 1.4', 'L = { xⁿyᵐzᵖ | n > 1, m par, p = n + 1 }', 'xyz', apOk('t14'), { alphabet: ['x', 'y', 'z'], blocks: ['gt1', 'even', 'any'], passes: [pass('x', 'z', { tail: 'one' })] },
      'Se valida el formato, que n ≥ 2 y que m sea par. Después se marca una x y una z por vez; al agotarse las x debe quedar exactamente una z (p = n + 1).'),
    acc('t25', 'Tema 2.5', 'L = { aⁿbᵐcᵖ | n impar, p ≥ 0, m = 2p }', 'abc', apOk('t25'), { alphabet: ['a', 'b', 'c'], blocks: ['odd', 'any', 'any'], passes: [pass('c', 'b', { kf: 2 })] },
      'Se valida el formato y que n sea impar. Por cada c se marcan dos b; al terminar las c no debe quedar ninguna b sin marcar (m = 2p).'),
    acc('t44', 'Tema 4.4', 'L = { xⁿyᵐzᵖ | 0 < n < 3, m > 1, p = 2m }', 'xyz', apOk('t44'), { alphabet: ['x', 'y', 'z'], blocks: ['r12', 'gt1', 'any'], passes: [pass('y', 'z', { kf: 2 })] },
      'Se valida el formato, que haya una o dos x y al menos dos y. Por cada y se marcan dos z; al terminar las y no debe quedar ninguna z (p = 2m).'),
    acc('t45', 'Tema 4.5', 'L = { aⁿbᵐcᵖ | m ≥ 0, n = 2m, p impar }', 'abc', apOk('t45'), { alphabet: ['a', 'b', 'c'], blocks: ['any', 'any', 'odd'], passes: [pass('b', 'a', { kf: 2 })] },
      'Se valida el formato y que p sea impar. Por cada b se marcan dos a; al terminar las b no debe quedar ninguna a (n = 2m).'),
    acc('t41', 'Tema 4.1', 'L = { aⁿbᵐcᵖ | m impar, p ≥ 0, n > p }', 'abc', apOk('t41'), { alphabet: ['a', 'b', 'c'], blocks: ['any', 'odd', 'any'], passes: [pass('c', 'a', { tail: 'atLeastOne' })] },
      'Se valida el formato y que m sea impar. Se marca una c y una a por vez; al terminar las c debe quedar al menos una a sin marcar (n > p).'),
    acc('p2020', '2020 · Viernes', 'L = { aⁿbᵐcᵖ | p ≥ 0, n > p, m > 1 }', 'abc', apOk('p2020'), { alphabet: ['a', 'b', 'c'], blocks: ['any', 'gt1', 'any'], passes: [pass('c', 'a', { tail: 'atLeastOne' })] },
      'Se valida el formato y que haya al menos dos b. Se marca una c y una a por vez; al terminar las c debe quedar al menos una a sin marcar (n > p).'),
    acc('tp4_11a', 'TP4 1.1 a)', 'L = { aⁿb²ⁿ | n ≥ 1 }', 'ab', w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[0] >= 1 && t[1] === 2 * t[0]; },
      { alphabet: ['a', 'b'], blocks: ['ge1', 'ge1'], passes: [pass('a', 'b', { kf: 2 })] }, 'Por cada a se marcan dos b. Acepta si se acaban las a y las b a la vez. No usa más cinta que la entrada: es un ALL.', { all: true }),
    acc('tp4_11b', 'TP4 1.1 b)', 'L = { aⁿbᵐcᵖ | n ≥ 0, m > n, p > m }', 'abc', w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[1] > t[0] && t[2] > t[1]; },
      { alphabet: ['a', 'b', 'c'], blocks: ['any', 'ge1', 'ge1'], passes: [pass('a', 'b', { tail: 'atLeastOne' }), pass('b', 'c', { dFrom: ['b', 'B'], dMark: 'E', fMark: 'C', tail: 'atLeastOne' })] },
      'Dos pasadas: primero se aparea cada a con una b y deben sobrar b; después se aparea cada b (marcada o no) con una c y deben sobrar c. Es un ALL.', { all: true }),
    acc('tp4_21a', 'TP4 2.1 a)', 'L = { aⁿbᵐ | n ≥ 1, m ≠ n }', 'ab', w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[0] >= 1 && t[1] !== t[0]; },
      { alphabet: ['a', 'b'], blocks: ['ge1', 'any'], passes: [pass('a', 'b', { tail: 'neq' })] }, 'Se aparean una a con una b por vez. Si faltan b mientras quedan a, o sobran b al agotarse las a, la palabra se acepta; si se acaban juntas, se rechaza. Es un ALL.', { all: true }),
    acc('tp4_21d', 'TP4 2.1 d)', 'L = { aⁿbᵐcᵖ | n, m, p > 0, n = m + p }', 'abc', w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[0] > 0 && t[1] > 0 && t[2] > 0 && t[0] === t[1] + t[2]; },
      { alphabet: ['a', 'b', 'c'], blocks: ['ge1', 'ge1', 'ge1'], passes: [pass('b', 'a', { tail: 'any' }), pass('c', 'a')] }, 'Dos pasadas sobre las a: primero se marca una a por cada b y después una a por cada c. No deben sobrar a. Es un ALL.', { all: true }),
    acc('tp4_21e', 'TP4 2.1 e)', 'L = { aⁿbᵐcᵖ | n > 1, p ≥ 0, m = 2p + 1 }', 'abc', w => { const t = split3(w, 'a', 'b', 'c'); return !!t && t[0] > 1 && t[1] === 2 * t[2] + 1; },
      { alphabet: ['a', 'b', 'c'], blocks: ['gt1', 'any', 'any'], passes: [pass('c', 'b', { kf: 2, tail: 'one' })] }, 'Se valida que n ≥ 2. Por cada c se marcan dos b y al terminar debe quedar exactamente una (m = 2p + 1). Es un ALL.', { all: true }),
    Object.assign({ id: 'dup', name: 'TP4 1.2 a)', lang: 'Duplicar la secuencia: w → ww, con Σ = {a, b}', kind: 'transform', alphabet: 'ab', f: w => w + w,
      idea: 'Se marca el último símbolo como límite. Cada símbolo original se marca, se lleva hasta el primer blanco a la derecha y se copia allí. Al llegar al límite se copia el último y se desmarca todo.' }, duplicar()),
    Object.assign({ id: 'cmp', name: 'TP4 1.2 b)', lang: 'yᵐxⁿ → yᵐxⁿ seguido de 0, 1 o 2 según n = m, n > m o m > n', kind: 'transform', alphabet: 'xy', domain: w => /^y*x*$/.test(w),
      f: w => { const m = cnt(w, 'y'), n = cnt(w, 'x'); return w + (n === m ? '0' : n > m ? '1' : '2'); },
      idea: 'Se tacha una y con una x por vez. Cuando se acaban las y: si no quedan x se escribe 0, si quedan se escribe 1. Si se acaban las x primero, se escribe 2. Después se desmarca.' }, comparar())
  ];

  function allWords(alpha, k) { const out = ['']; let cur = ['']; for (let l = 1; l <= k; l++) { const nx = []; cur.forEach(w => alpha.split('').forEach(c => nx.push(w + c))); nx.forEach(w => out.push(w)); cur = nx; } return out; }
  function verify(m, k) {
    let n = 0, bad = 0, first = null;
    (m.inputs || allWords(m.alphabet, k || 7)).forEach(w => {
      if (m.domain && !m.domain(w)) return; n++;
      const r = run(m, w);
      const okRun = m.kind === 'accept' ? (r.status === 'accept') === !!m.ok(w) : r.status === 'accept' && (m.check ? m.check(w, r.tape) : r.tape === m.f(w));
      if (!okRun) { bad++; if (!first) first = w; }
    });
    return { n, bad, first };
  }
  root.MTC = { BL, run, start, step, tapeStr, machines: M, verify, allWords, acceptor, pass, cnt, kFor: m => (m.inputs ? 0 : m.alphabet.length >= 4 ? 7 : m.alphabet.length === 3 ? 8 : m.kind === 'transform' ? 7 : 10) };
})(typeof window !== 'undefined' ? window : globalThis);
