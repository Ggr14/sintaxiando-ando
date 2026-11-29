/* Segundos parciales de los años 2022 a 2024 (y la recuperación), transcriptos de las fotos de la carpeta de la cátedra.
   Cada examen combina: lenguaje → gramática, BNF y diagrama de sintaxis; AP y MT deterministas; gramática → FNC y AP ascendente; gramática → FNG y AP descendente.
   Todo se calcula y se verifica con los motores (gramáticas, AP y MT) al cargar la página. */
(function () {
  'use strict';
  const { html, pasos, res } = NEW, U = NEW.util, G = window.GRAM, LL = window.LL, P2 = window.P2GEN;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pre = t => '<pre style="margin:6px 0 10px;padding:10px 14px;background:var(--code-bg);color:var(--code-ink);border-radius:8px;font:500 .92rem/1.55 var(--mono);overflow-x:auto">' + esc(t) + '</pre>';
  const sub = (s, L) => s.replace(/[abc]/g, ch => L['abc'.indexOf(ch)]);
  const split3 = (w, L) => { const m = new RegExp('^(' + L[0] + '*)(' + L[1] + '*)(' + L[2] + '*)$').exec(w); return m ? [m[1].length, m[2].length, m[3].length] : null; };
  let gcount = 0; const regG = (text, name) => { const id = 'fx' + (++gcount); G.PRESETS[id] = [name || 'Parcial', text]; return id; };
  const ver = (ok, msg) => U.ver(ok ? msg : 'No coincide: revisar.');

  // ------------------------------------------------------------ lenguaje → GIC, BNF y diagrama
  const LANGS = {
    la: { lang: 'L = { w = aⁿbᵐcᵖ | n = m + 2, m ≥ 0, p par }', pred: (n, m, p) => n === m + 2 && p % 2 === 0,
      gic: 'S → A B\nA → a A b | a a\nB → c c B | λ', bnf: '<S> ::= <A> { c c }\n<A> ::= a <A> b | a a',
      desc: 'Hay dos bloques: aⁿbᵐ con n = m + 2 (anidados, con dos a de más) y las c en cantidad par (de a pares).' },
    lb: { lang: 'L = { w = aⁿbᵐcᵖ | n ≥ 1, m ≥ 2, p > n }', pred: (n, m, p) => n >= 1 && m >= 2 && p > n,
      gic: 'S → a S c | a B c c C\nB → b B | b b\nC → c C | λ', bnf: '<S> ::= a <S> c | a <B> c c { c }\n<B> ::= b b { b }',
      desc: 'Las a y las c se anidan alrededor del bloque de b (al menos dos); en el centro se agregan dos c y una cola de c, así que siempre sobra al menos una c.' },
    lc: { lang: 'L = { w = aⁿbᵐcᵖ | n ≥ 0, m ≥ 2n, p > 1 }', pred: (n, m, p) => m >= 2 * n && p > 1,
      gic: 'S → T c c D\nT → a T b b | B\nB → b B | λ\nD → c D | λ', bnf: '<S> ::= <T> c c { c }\n<T> ::= a <T> b b | { b }',
      desc: 'Cada a lleva dos b (anidadas) y en el centro puede haber b de más; las c son un bloque independiente de al menos dos.' },
    ld: { lang: 'L = { w = aⁿbᵐcᵖ | n ≥ 1, m par, p > 2n }', pred: (n, m, p) => n >= 1 && m % 2 === 0 && p > 2 * n,
      gic: 'S → a S c c | a B c c c C\nB → b b B | λ\nC → c C | λ', bnf: '<S> ::= a <S> c c | a { b b } c c c { c }',
      desc: 'Cada a lleva dos c (anidadas); en el centro hay b de a pares y tres c más con una cola de c, así que siempre sobra al menos una c.' },
    le: { lang: 'L = { w = aⁿbᵐcᵖ | p ≥ 0, m impar, n > 2p }', pred: (n, m, p) => m % 2 === 1 && n > 2 * p,
      gic: 'S → a a S c | T\nT → a T | a B\nB → b | b b B', bnf: '<S> ::= a a <S> c | <T>\n<T> ::= a <T> | a b { b b }',
      desc: 'Cada c lleva dos a (anidadas); después hay al menos una a de más y un bloque de b de cantidad impar.' },
    lf: { lang: 'L = { w = aⁿbᵐcᵖ | n ≥ 1, m > n, p > 1 }', pred: (n, m, p) => n >= 1 && m > n && p > 1,
      gic: 'S → Q c c D\nQ → a Q b | a b b E\nE → b E | λ\nD → c D | λ', bnf: '<S> ::= <Q> c c { c }\n<Q> ::= a <Q> b | a b b { b }',
      desc: 'Las a y las b se anidan con al menos una b de más; las c son un bloque independiente de al menos dos.' },
    lg: { lang: 'L = { w = aⁿbᵐcᵖ | p ≥ 1, n > p, m > 1 }', pred: (n, m, p) => p >= 1 && n > p && m > 1,
      gic: 'S → a S c | a T c\nT → a T | a B\nB → b B | b b', bnf: '<S> ::= a <S> c | a <T> c\n<T> ::= a <T> | a b b { b }',
      desc: 'Las a y las c se anidan (al menos una c); sobra al menos una a, y las b son un bloque de al menos dos en el centro.' }
  };
  const diagram = text => {
    const rules = LL.parseRules(text), order = [], by = {};
    rules.forEach(([l, r]) => { if (!by[l]) { by[l] = []; order.push(l); } by[l].push(r); });
    const sym = c => (c >= 'A' && c <= 'Z') ? '[' + c + ']' : '(' + c + ')';
    return order.map(nt => {
      const alts = by[nt].map(r => r === '' ? '(λ)' : [...r].map(sym).join(' ─▶ ')), pad = ' '.repeat(nt.length);
      if (alts.length === 1) return nt + ' ─▶ ' + alts[0] + ' ─▶';
      return alts.map((a, i) => (i === 0 ? nt + ' ─┬─▶ ' : pad + (i === alts.length - 1 ? ' ─└─▶ ' : ' ─├─▶ ')) + a + (i === 0 ? ' ─┐' : i === alts.length - 1 ? ' ─┘' : ' ─┤')).join('\n') + '\n' + pad + '  ▶';
    }).join('\n\n');
  };
  const langProblem = (key, letters) => {
    const D = LANGS[key], L = [...letters], text = sub(D.gic, L), bnf = sub(D.bnf, L), lang = sub(D.lang, L);
    const ok = LL.sameLang(text, letters, w => { const t = split3(w, L); return !!t && D.pred(t[0], t[1], t[2]); }, 8, 3);
    return {
      pts: '', titulo: 'Gramática, BNF y diagrama de sintaxis', lab: 'gramatica', labArg: regG(text, 'Gramática del lenguaje'),
      enun: html`<p>Para el lenguaje ${lang}: 1) encontrar una gramática que lo genere; 2) expresarlo con BNF usando al menos alguno de los metacaracteres {}, [], (); 3) construir un diagrama de sintaxis.</p>`,
      resp: html`<p>GIC: ${text.replace(/\n/g, ' ; ')}</p>`,
      sol: pasos([
        ['Descomponer el lenguaje', html`<p>${sub(D.desc, L)}</p>`],
        ['1) Gramática independiente del contexto', html`${pre(text)}${ver(ok, 'Verificado con el simulador de gramáticas: se derivaron todas las palabras de hasta 8 símbolos y coinciden exactamente con el lenguaje.')}`],
        ['2) BNF con metacaracteres', html`<p>Se usa { } para «cero o más veces» y las alternativas con |:</p>${pre(bnf)}`],
        ['3) Diagrama de sintaxis', html`<p>Un diagrama por cada no terminal: los rectángulos [ ] son no terminales y los círculos ( ) terminales; las alternativas son caminos paralelos y la recursión es un camino que vuelve al mismo diagrama.</p>${pre(diagram(text))}${res`${text.replace(/\n/g, ' ; ')}`}`]
      ]), ok
    };
  };
  const regularProblem = () => {
    const rx = /^a(?:[ae]|[bc][ae])*[bc]?$/, pred = w => w[0] === 'a' && !/[bc][bc]/.test(w);
    const ok = LL.strings('aebc', 7).filter(w => w !== '').every(w => rx.test(w) === pred(w));
    return {
      pts: '', titulo: 'Diagrama de sintaxis de secuencias de letras',
      enun: html`<p>Realizar un diagrama de sintaxis para el lenguaje: secuencias de letras que comienzan con «a» y no tienen consonantes consecutivas.</p>`,
      resp: html`<p>&lt;S&gt; ::= a { &lt;V&gt; | &lt;C&gt; &lt;V&gt; } [ &lt;C&gt; ]</p>`,
      sol: pasos([
        ['Descomponer el lenguaje', html`<p>Después de la «a» inicial, cada consonante tiene que ir seguida de una vocal (o ser la última letra). O sea, se repiten bloques «vocal» o «consonante + vocal», y al final puede haber una consonante sola.</p>`],
        ['BNF', html`${pre('<S> ::= a { <V> | <C> <V> } [ <C> ]\n<V> ::= a | e | i | o | u\n<C> ::= b | c | d | f | … | z')}${ver(ok, 'Verificado con el simulador: se comprobó, para todas las palabras de hasta 7 letras sobre {a, e, b, c}, que la expresión coincide con la condición del enunciado.')}`],
        ['Diagrama de sintaxis', html`${pre('S ─▶ (a) ─┬────────────▶ [V] ──┬─▶\n           ├─▶ [C] ─▶ [V] ──┤\n           └──────────────────┘ (se repite)\n     al final: ─┬─▶ [C] ─┬─▶\n               └────────┘')}${res`a { V | C V } [ C ]`}`]
      ]), ok
    };
  };

  // ------------------------------------------------------------ AP y MT
  const apProblems = (g, letters) => {
    const id = P2.make(g, letters), ap = window.APC.presets.find(p => p.id === id), mt = window.MTC.machines.find(m => m.id === id), lang = ap.lang;
    return [
      { pts: '', titulo: 'AP determinista', lab: 'ap', labArg: id,
        enun: html`<p>Diseñar un autómata de pila determinista que acepte el lenguaje ${lang.replace(/^L = /, '')}. Utilizar JFLAP.</p>`,
        resp: html`<p>${ap.idea}</p>`,
        sol: pasos([
          ['Idea', html`<p>${ap.idea}</p>`],
          ['Tabla de transición', html`<table class="pt"><thead><tr><th>Estado</th><th>Lee</th><th>Tope</th><th>Pasa a</th><th>Apila</th></tr></thead><tbody>${ap.rules.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + (r[4] || 'λ') + '</td></tr>').join('')}</tbody></table><p>Se acepta si al terminar de leer la palabra el estado y la pila cumplen la condición de aceptación (estado de aceptación y la pila indicada).</p>`],
          ['Verificación', html`<p>Abrí «Probalo en el simulador» para ejecutarlo paso a paso.</p>${ver(ap.verif.bad === 0, 'Verificado con el simulador: se ejecutaron las ' + ap.verif.n.toLocaleString('es-AR') + ' palabras de hasta 9 símbolos sobre el alfabeto y el AP coincide con la definición del lenguaje en todas.')}${res`AP determinista verificado exhaustivamente`}`]
        ]) },
      { pts: '', titulo: 'Máquina de Turing', lab: 'mt', labArg: id,
        enun: html`<p>Diseñar una MT que acepte el lenguaje ${lang.replace(/^L = /, '')}. Utilizar JFLAP.</p>`,
        resp: html`<p>${mt.idea}</p>`,
        sol: pasos([
          ['Idea (marcar y comparar)', html`<p>${mt.idea}</p>`],
          ['Tabla de transición', html`<p>Estado inicial <code>${mt.start}</code>; estado final <code>qf</code>. Movimientos: I izquierda, N nulo, D derecha. Se bloquea (rechaza) si no hay regla.</p>${U.mtRules(mt)}`],
          ['Verificación', html`<p>No usa más cinta que la entrada, así que además es un autómata linealmente limitado.</p>${ver(mt.verif.bad === 0, 'Verificado con el simulador: acepta exactamente las palabras del lenguaje entre las ' + mt.verif.n.toLocaleString('es-AR') + ' palabras de hasta 9 símbolos.')}${res`MT determinista verificada exhaustivamente`}`]
        ]) }
    ];
  };

  // ------------------------------------------------------------ gramática → FNC y AP ascendente / FNG y AP descendente
  const K = 6;
  const apCaso1 = fng => { const rows = []; let axl = false; fng.order.forEach(N => (fng.rules[N] || []).forEach(r => { if (!r.length) { axl = true; return; } rows.push('(q, ' + r[0] + ', ' + N + ') → (q, ' + (r.slice(1).join('') || 'λ') + ')'); })); return { rows, axl }; };
  const stepsHtml = st => st.map(s => '<p><strong>' + esc(s.t) + '</strong>' + (s.note ? ' · <span class="muted">' + esc(s.note) + '</span>' : '') + '</p>' + pre(G.format(s.g))).join('');
  const nondet = fng => { const cnt = {}; fng.order.forEach(N => (fng.rules[N] || []).forEach(r => { if (r.length) { const k = N + ',' + r[0]; cnt[k] = (cnt[k] || 0) + 1; } })); return Object.entries(cnt).filter(([, n]) => n > 1).map(([k]) => k.split(',')); };
  const gramProblems = (text, mode, tag) => {
    const g = G.parse(text), S = G.simplify(g), out = [], t = tag ? ' (' + tag + ')' : '';
    if (mode !== 'desc') {
      const C = G.fnc(S.g), vc = G.sameLang(g, C.g, K);
      out.push({ pts: '', titulo: 'Gramática limpia, FNC y AP ascendente' + t, lab: 'gramatica', labArg: regG(text, 'GIC del examen' + t),
        enun: html`<p>A partir de la GIC, obtener la gramática limpia, pasar a FNC y construir un AP con criterio de aceptación por estado final y análisis ascendente.</p>${pre(text)}`,
        resp: html`<p>Gramática en FNC (ver el desarrollo).</p>${pre(G.format(C.g))}`,
        sol: pasos([
          ['Gramática limpia', html`${stepsHtml(S.steps)}`],
          ['Llevar a la FNC', html`${stepsHtml(C.steps.slice(1))}`],
          ['AP «Caso 2» desde la FNC', html`<p>Criterio de aceptación <strong>por estado final</strong>, análisis <strong>ascendente</strong> con derivación más a la derecha, símbolo inicial de la pila # sin cargar y lectura explícita del fin de cadena. Para cada regla A → t (con t terminal) se agrega un lazo que lee t y apila A; para cada regla A → BC se agrega un lazo que descarga C y B y apila A (reducción). Se acepta al reducir el axioma con la pila vacía.</p>`],
          ['Verificación', html`${ver(vc.same, 'Verificado con el simulador de gramáticas: la gramática original y la FNC generan las mismas ' + vc.n + ' palabras de longitud ' + K + ' o menos.')}${res`FNC verificada con el simulador`}`]
        ]) });
    }
    if (mode !== 'asc') {
      const N = G.fng(S.g), vn = G.sameLang(g, N.g, K), c1 = apCaso1(N.g), nd = nondet(N.g);
      out.push({ pts: '', titulo: 'FNG y AP descendente' + t + ' ¿determinista?', lab: 'gramatica', labArg: regG(text, 'GIC del examen' + t),
        enun: html`<p>Para la siguiente gramática, obtener la FNG y construir un AP con criterio de aceptación por pila vacía y análisis descendente. ¿Se puede obtener un AP determinista? Fundamentar la respuesta.</p>${pre(text)}`,
        resp: html`<p>${nd.length ? 'Con esta FNG el AP es no determinista.' : 'El AP resulta determinista.'}</p>${pre(G.format(N.g))}`,
        sol: pasos([
          ['Gramática limpia', html`${pre(G.format(S.g))}`],
          ['Pasos hacia la FNG', html`${stepsHtml(N.steps.slice(1))}`],
          ['AP «Caso 1» desde la FNG', html`<p>Un solo estado q, aceptación <strong>por pila vacía</strong>, análisis descendente con derivación más a la izquierda y el axioma cargado en la pila. Por cada regla A → tW se agrega el lazo (q, t, A) → (q, W):</p>${pre(c1.rows.slice(0, 40).join('\n') + (c1.rows.length > 40 ? '\n… (' + (c1.rows.length - 40) + ' más)' : '') + (c1.axl ? '\n(q, Δ, ' + N.g.axiom + ') → (q, λ)   [el axioma deriva a λ]' : ''))}`],
          ['¿Es determinista?', html`<p>${nd.length ? 'No. El AP del Caso 1 es determinista solo si para cada no terminal y cada terminal hay <strong>una única regla</strong> en la FNG. Acá se repiten: ' + nd.map(x => '(' + x[0] + ', ' + x[1] + ')').join(', ') + ', es decir que con el mismo símbolo leído y el mismo tope se puede elegir más de una transición: el AP es no determinista. Que este AP no lo sea no demuestra que ningún AP determinista reconozca el lenguaje, pero con esta gramática y el Caso 1 no se puede lograr.' : 'Sí. Para cada no terminal y cada terminal hay una única regla en la FNG, así que para cada (símbolo leído, tope) hay una sola transición posible: el AP del Caso 1 es determinista.'}</p>`],
          ['Verificación', html`${ver(vn.same, 'Verificado con el simulador de gramáticas: la gramática original y la FNG generan las mismas ' + vn.n + ' palabras de longitud ' + K + ' o menos.')}${res`FNG verificada con el simulador`}`]
        ]) });
    }
    return out;
  };

  // ------------------------------------------------------------ exámenes
  const exam = (id, orden, short, title, sub, items) => NEW.examen({ id, parc: 'p2', tipo: 'parcial', orden, fecha: '2022-12-01', short, title, sub, temas: ['Diagrama de sintaxis', 'AP determinista', 'MT', 'FNC', 'FNG'], problemas: items.flat() });
  const GA = {
    e1c: 'S → yD | Az | xE | λ\nA → xDx | Bx | y\nB → xB | yB | zzB\nC → xA | Dz | y\nD → xyz | A | y | λ',
    e1n: 'S → Xba | aXc | λ\nX → Yb | Ycc | ab\nY → Xcb | a',
    e2c: 'S → YZ | aY | bX\nW → aWX | bWZ\nX → bXa | aXb\nY → aZbb | b | λ\nZ → bS | Y | λ',
    e2n: 'S → Ayy | xA | λ\nA → Bxz | y\nB → Ax | Ay | xz',
    e3c: 'S → aXZ | WZ | aT | b\nW → aWb | λ\nX → aXa | bXb\nY → aWZ | bZa | bb\nZ → bZaa | λ',
    e3n: 'S → aXa | bYb | λ\nX → Yaa | ba\nY → Xb | aa',
    e5c: 'S → abS | cT | X | a\nT → aTa | bTb\nX → bZ | a | λ\nY → aaY | cZ | bX\nZ → cbX | aW | baa',
    e5n: 'S → Ax | zA | λ\nA → Bxz | yy\nB → Ax | Azz | y',
    e6c: 'S → BC | xB | yA\nA → yAx | xAy\nB → xCyy | y | λ\nC → yS | B | λ\nD → xDA | yDC',
    e6n: 'S → Ayx | xAz | λ\nA → By | Bzz | xy\nB → Azy | x',
    e7c: 'S → aYb | bX | Z | c\nX → cYc | bZb | aa\nY → aSc | aW | cc\nZ → bYZ | c | λ\nW → cW | Wa | bWb',
    e7n: 'S → Xa | cX | λ\nX → Yac | bb\nY → Xa | Xcc | b',
    e8: 'S → zyD | zE | xC\nA → Ay | xxz\nB → yz | zxB\nC → zCz | xCx\nD → Gx | B\nE → xEx | xyF\nF → zzC | λ\nG → zD | yyH',
    g1: 'S → acY | aX | bU\nT → ca | abT\nU → aUa | bUb\nV → Va | bba\nW → bc | aaR\nX → bXb | WZ\nY → aYb | T\nZ → aaU | λ',
    g2: 'S → Ayy | xAz | D\nA → Bxz | y\nB → Ax | Ay | xz\nC → xCx | yCz\nD → yC | xAz | λ'
  };
  exam('p2-2022-c', 8, '2022 · Evaluativo', 'Segundo parcial 2022 · Evaluativo de práctica', 'AP y MT de aⁿbᵐcᵖ, gramática → FNC y AP ascendente, gramática → FNG y AP descendente, y diagramas de sintaxis.', [
    apProblems('g3', 'abc'), gramProblems(GA.e3c, 'asc'), gramProblems(GA.e3n, 'desc'), [regularProblem(), langProblem('lf', 'abc')]
  ]);
  exam('p2-2024-t1', 9, '2024 · Tema 1', 'Segundo parcial 2024 · Tema 1', 'Gramática, BNF y diagrama; AP y MT. (Los puntos 3 y 4 del examen no se leen bien en la foto y no están cargados.)', [
    langProblem('la', 'abc'), apProblems('g2', 'abc')
  ]);
  exam('p2-2024-t2', 10, '2024 · Tema 2', 'Segundo parcial 2024 · Tema 2', 'Gramática, BNF y diagrama; AP y MT; gramática → FNC y AP ascendente; gramática → FNG y AP descendente.', [
    langProblem('lc', 'abc'), apProblems('g3', 'abc'), gramProblems(GA.e6c, 'asc'), gramProblems(GA.e6n, 'desc')
  ]);
  exam('p2-2024-t4', 11, '2024 · Tema 4', 'Segundo parcial 2024 · Tema 4', 'Gramática, BNF y diagrama; AP y MT; gramática → FNC y AP ascendente; gramática → FNG y AP descendente.', [
    langProblem('lb', 'abc'), apProblems('g1', 'abc'), gramProblems(GA.e7c, 'asc'), gramProblems(GA.e7n, 'desc')
  ]);
  exam('p2-v1', 12, 'Versión 1', 'Segundo parcial · Versión 1', 'Gramática, BNF y diagrama; AP y MT; gramática → FNC y AP ascendente; gramática → FNG y AP descendente.', [
    langProblem('la', 'xyz'), apProblems('g1', 'abc'), gramProblems(GA.e1c, 'asc'), gramProblems(GA.e1n, 'desc')
  ]);
  exam('p2-v2', 13, 'Versión 2', 'Segundo parcial · Versión 2', 'Gramática, BNF y diagrama; AP y MT; gramática → FNC y AP ascendente; gramática → FNG y AP descendente.', [
    langProblem('lb', 'abc'), apProblems('g2', 'xyz'), gramProblems(GA.e2c, 'asc'), gramProblems(GA.e2n, 'desc')
  ]);
  exam('p2-v3', 14, 'Versión 3', 'Segundo parcial · Versión 3', 'Gramática, BNF y diagrama; AP y MT; gramática → FNC y AP ascendente; gramática → FNG y AP descendente.', [
    langProblem('lc', 'abc'), apProblems('g4', 'xyz'), gramProblems(GA.e5c, 'asc'), gramProblems(GA.e5n, 'desc')
  ]);
  exam('p2-rec', 15, 'Recuperación', 'Recuperación del segundo parcial', 'Diagrama de sintaxis, AP determinista y MT de una sola cinta; gramática → FNC y AP ascendente, FNG y AP descendente determinista.', [
    langProblem('lg', 'xyz'), apProblems('g7', 'xyz'), gramProblems(GA.e8, 'both')
  ]);
  exam('p2-v4', 16, 'Versión 4', 'Segundo parcial · Versión 4', 'Gramática, BNF y diagrama; AP y MT; dos gramáticas → limpia, FNC, AP ascendente, FNG y determinismo.', [
    langProblem('ld', 'abc'), apProblems('g6', 'xyz'), gramProblems(GA.g1, 'both', 'G1'), gramProblems(GA.g2, 'both', 'G2')
  ]);
  exam('p2-v5', 17, 'Versión 5', 'Segundo parcial · Versión 5', 'Gramática, BNF y diagrama; AP y MT; dos gramáticas → limpia, FNC, AP ascendente, FNG y determinismo.', [
    langProblem('le', 'abc'), apProblems('g5', 'xyz'), gramProblems(GA.g1, 'both', 'G1'), gramProblems(GA.g2, 'both', 'G2')
  ]);
})();
