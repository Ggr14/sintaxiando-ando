/* Primeros parciales (2022, 2023 y 2024, varios temas) y la variante «Tema A» del 13/08/2026, transcriptos de las fotos de los exámenes de la carpeta de la cátedra.
   Todas las respuestas se calculan al cargar la página con los mismos motores del entorno de autómatas y se verifican por enumeración de palabras. */
(function () {
  'use strict';
  const { html, pasos, res } = NEW, U = NEW.util, AFx = window.AF, LL = window.LL;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pre = t => '<pre style="margin:6px 0 10px;padding:10px 14px;background:var(--code-bg);color:var(--code-ink);border-radius:8px;font:500 .92rem/1.55 var(--mono);overflow-x:auto">' + esc(t) + '</pre>';
  const sup = s => String(s).replace(/\^-1/g, '⁻¹').replace(/\^(\d+)/g, (_, n) => [...n].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''));
  const tabla = (head, rows, cls) => '<div class="tbl-wrap"><table class="pt ' + (cls || '') + '"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, i) => (i === 0 && cls === 'delta' ? '<th>' + c + '</th>' : '<td>' + c + '</td>')).join('') + '</tr>').join('') + '</tbody></table></div>';
  const tab3 = s => { const o = {}; s.trim().split('\n').forEach(l => { const p = l.trim().split(/\s+/); o[p[0]] = p.slice(1); }); return o; };
  const tablaAFD = (g, names) => { const N = AFx.norm(g), A = AFx.alphabet(g), nm = names || (x => x); return tabla([''].concat(A), g.states.map(s => [(s.i ? '→ ' : '') + (s.f ? '* ' : '') + nm(s.id)].concat(A.map(a => nm(N.T.get(s.id).find(t => t.sym === a).to)))), 'delta'); };
  const tablaOrig = (alpha, start, finals, rows) => pre(['     ' + alpha.join('  ')].concat(Object.keys(rows).map(q => (q === start ? '→' : ' ') + (finals.includes(q) ? '*' : ' ') + ' ' + q + '   ' + rows[q].join('  '))).join('\n'));
  const enumW = (al, k) => LL.strings(al, k);
  const ver = (ok, msg) => U.ver(ok ? msg : 'No coincide: revisar.');

  // ------------------------------------------------------------ 1) operaciones con lenguajes
  const evalExpr = (src, A, at) => {
    const s = src.replace(/\s+/g, ''); let i = 0;
    const num = () => { let n = ''; while (/[0-9]/.test(s[i] || '')) n += s[i++]; return +n; };
    const base = () => { if (s[i] === '(') { i++; const v = expr(); i++; return v; } if (s[i] === 'L') { const k = s.slice(i, i + 2); i += 2; return at[k]; } throw new Error('expr ' + src + ' en ' + i); };
    const factor = () => { let neg = false; while (s[i] === '~') { neg = !neg; i++; } let v = base(); for (;;) { if (s[i] === '*') { i++; v = A.star(v); } else if (s[i] === '⁺') { i++; v = A.plus(v); } else if (s[i] === '^') { i++; if (s[i] === '-') { i += 2; v = A.rev(v); } else v = A.pow(v, num()); } else break; } return neg ? A.comp(v) : v; };
    const term = () => { let v = factor(); while (s[i] === '·') { i++; v = A.cat(v, factor()); } return v; };
    const expr = () => { let v = term(); while ('∪∩−'.includes(s[i] || '~')) { const o = s[i++], r = term(); v = o === '∪' ? A.un(v, r) : o === '∩' ? A.inter(v, r) : A.diff(v, r); } return v; };
    return expr();
  };
  const dg = c => '01'.includes(c), lt = c => 'abxy'.includes(c), onlyDig = w => [...w].every(dg);
  const opsProblem = o => {
    const A = window.LL.algebra(o.cap || 6, o.sigma), at = {}; Object.entries(o.L).forEach(([k, v]) => at[k] = A.L(v));
    const rows = o.rows.map(r => {
      const set = evalExpr(r.op, A, at), ok = r.pred ? A.eq(set, r.pred) : true, lang = r.lang || (set.size <= 24 ? A.fmt(set) : '');
      return Object.assign({}, r, { ok, lang, set });
    });
    const Ldef = '<p>' + Object.entries(o.L).map(([k, v]) => k + ' = {' + v.join(', ') + '}').join(' · ') + ' · Σ = {' + [...o.sigma].join(', ') + '}</p>';
    const head = rows.map(r => '<tr><th>' + String.fromCharCode(97 + rows.indexOf(r)) + ')</th><td>' + (r.given === 'op' ? sup(r.op) : '<span class="muted">completar</span>') + '</td><td>' + (r.given === 'op' ? '<span class="muted">completar</span>' : esc(r.lang)) + '</td></tr>').join('');
    return {
      pts: '', titulo: 'Operaciones con lenguajes',
      enun: html`<p>Completar el cuadro indicando, según corresponda, el resultado de las operaciones o las operaciones para obtener el lenguaje expresado.</p>${Ldef}<div class="tbl-wrap"><table class="pt"><thead><tr><th></th><th>Operaciones</th><th>Lenguajes</th></tr></thead><tbody>${head}</tbody></table></div>`,
      resp: html`<p>${rows.map((r, i) => String.fromCharCode(97 + i) + ') ' + sup(r.op)).join(' · ')}</p>`,
      sol: pasos(rows.map((r, i) => [String.fromCharCode(97 + i) + ') ' + (r.given === 'op' ? sup(r.op) : esc(r.lang)), html`<p>${r.given === 'op' ? 'Se evalúa la operación: ' : 'Una operación que da el lenguaje: '}<strong>${sup(r.op)}</strong> ⇒ ${r.given === 'op' ? '<strong>' + esc(r.lang) + '</strong>' : esc(r.lang)}.</p>${r.why ? '<p>' + r.why + '</p>' : ''}${ver(r.ok, 'Verificado con el simulador de lenguajes: se evaluó la operación sobre todas las palabras de hasta ' + A.CAP + ' símbolos y coincide con el lenguaje pedido.')}`]).concat([['Resultado', html`${res`${rows.map((r, i) => String.fromCharCode(97 + i) + ') ' + sup(r.op)).join(' · ')}`}`]])),
      okAll: rows.every(r => r.ok)
    };
  };

  // ------------------------------------------------------------ 2) tipo de gramática y lenguaje generado
  const gramProblem = gs => ({
    pts: '', titulo: 'Tipo en la jerarquía de Chomsky y lenguaje generado',
    enun: html`<p>Para cada conjunto de producciones, indicar el mayor tipo en la jerarquía de Chomsky, fundamentar la respuesta y encontrar el lenguaje generado.</p>${gs.map((g, i) => '<p><strong>' + (gs.length > 1 ? String.fromCharCode(97 + i) + ')' : '') + '</strong></p>' + pre(g.text)).join('')}`,
    resp: html`<p>${gs.map((g, i) => (gs.length > 1 ? String.fromCharCode(97 + i) + ') ' : '') + 'Tipo ' + g.tipo + ' · ' + g.lang).join(' · ')}</p>`,
    sol: pasos(gs.map((g, i) => {
      const ok = LL.sameLang(g.text, g.alpha, g.pred, g.K || 7, g.slack);
      return [(gs.length > 1 ? String.fromCharCode(97 + i) + ') ' : '') + 'Tipo ' + g.tipo, html`<p><strong>Tipo.</strong> ${g.why}</p><p><strong>Lenguaje generado.</strong> ${g.lang}</p>${ver(ok, 'Verificado con el simulador de gramáticas: se derivaron por fuerza bruta todas las palabras de hasta ' + (g.K || 7) + ' símbolos y coinciden exactamente con el lenguaje indicado.')}${res`Tipo ${g.tipo}: ${g.lang}`}`];
    }))
  });

  // ------------------------------------------------------------ 3) minimizar un AFD
  const minProblem = o => {
    const g = LL.dfa(o.alpha, o.start, o.finals, o.rows), m = AFx.minimize(g), cls = m.blocks.map(b => '{' + b.join(', ') + '}');
    const ok = enumW(o.alpha.join(''), 8).every(w => AFx.accepts(g, w) === AFx.accepts(m.graph, w)) && AFx.equivalent(g, m.graph).eq;
    return {
      pts: '', titulo: 'Minimizar el AFD',
      enun: html`<p>Minimizar el siguiente AFD (Σ = {${o.alpha.join(', ')}}, inicial ${o.start}, finales ${o.finals.join(', ')}):</p>${tablaOrig(o.alpha, o.start, o.finals, o.rows)}`,
      resp: html`<p>AFD mínimo de ${m.graph.states.length} estados: ${cls.join(' ')}.</p>`,
      sol: pasos([
        ['Hacerlo conexo', html`<p>${m.steps[0].t.startsWith('Se eliminan') ? m.steps[0].t.replace('Se eliminan los estados inaccesibles', 'Se eliminan los estados inaccesibles desde ' + o.start) : 'Todos los estados son accesibles.'}</p>`],
        ['Particiones sucesivas', html`<ol>${m.steps.slice(m.steps[0].t.startsWith('Se eliminan') ? 1 : 0).map(x => '<li>' + esc(x.t) + '</li>').join('')}</ol><p>Se repite hasta que la partición no cambia.</p>`],
        ['AFD mínimo', html`<p>Estados: ${cls.join(', ')}.</p>${tablaAFD(m.graph, id => cls[+id.slice(1)])}${ver(ok, 'Verificado con el simulador: el AFD mínimo acepta exactamente las mismas palabras que el original y no se puede reducir más.')}${res`AFD mínimo de ${m.graph.states.length} estados`}`]
      ]), ok
    };
  };

  // ------------------------------------------------------------ 4) MEF que detecta subcadenas (Moore)
  const mefProblem = o => {
    const M = LL.moore(o.alpha, o.pats, o.def || '–'), ok = M.ok(9), al = [...o.alpha];
    const listaPat = o.pats.map(([p, s]) => '«' + p + '» → ' + s).join(' y ');
    return {
      pts: '', titulo: 'MEF que detecta subcadenas',
      enun: html`<p>Diseñar una MEF sobre el alfabeto Σ = {${al.join(', ')}} que detecte la ocurrencia de las subcadenas: ${o.pats.map(([p, s]) => '«' + p + '» indicando como salida ' + s).join(' y ')}${o.def && o.def !== '–' ? '; en cualquier otro caso, emitir una salida ' + o.def : ''}.</p>`,
      resp: html`<p>MEF de Moore de ${M.rows.length} estados. ${listaPat}.</p>`,
      sol: pasos([
        ['Estados', html`<p>Cada estado recuerda el tramo más largo leído que es prefijo de alguna de las subcadenas: ${M.rows.map(r => r.q === '' ? 'nada útil' : r.q).join(', ')}. La salida depende solo del estado (Moore): vale ${listaPat} cuando el tramo termina en la subcadena.</p>`],
        ['Transiciones', html`<p>Desde cada tramo se agrega el símbolo leído y se conserva el sufijo más largo que sigue siendo prefijo de alguna subcadena.</p>${tabla(['Estado', 'Tramo'].concat(al).concat(['Salida']), M.rows.map(r => [(r.q === '' ? '→ ' : '') + r.id, r.q === '' ? 'nada útil' : r.q].concat(r.to).concat([r.out])), 'delta')}`],
        ['Comprobar', html`<p>Una MEF de Mealy daría lo mismo poniendo cada salida en la transición que entra al estado correspondiente.</p>${ver(ok, 'Verificado con el simulador: se recorrieron todas las palabras de hasta 9 símbolos y la salida en cada posición coincide con las subcadenas que terminan ahí.')}${res`MEF de Moore de ${M.rows.length} estados`}`]
      ]), ok
    };
  };

  // ------------------------------------------------------------ 5) ER de un AFD
  const erProblem = o => {
    const g = LL.dfa(o.alpha, o.start, o.finals, o.rows), er = LL.erOfDFA(g), eq = AFx.equivalent(g, AFx.fromRegex(er)).eq, js = LL.rxToJS(er), ok2 = enumW(o.alpha.join(''), 8).every(w => AFx.accepts(g, w) === js.test(w));
    return {
      pts: '', titulo: 'Obtener una ER para el AFD',
      enun: html`<p>Obtener una expresión regular para el AFD dado (Σ = {${o.alpha.join(', ')}}, inicial ${o.start}, final ${o.finals.join(', ')}):</p>${tablaOrig(o.alpha, o.start, o.finals, o.rows)}`,
      resp: html`<p>ER: ${esc(er)}</p>`,
      sol: pasos([
        ['Estados inútiles', html`<p>Se descartan los estados que no llevan a ningún final (sumideros) y los inaccesibles: no aportan palabras.</p>`],
        ['Sistema de ecuaciones y lema de Arden', html`<p>Se plantea una ecuación por estado (q = Σ t.p + λ si es final) y se despeja con el lema de Arden (X = a.X + b ⇒ X = a*.b), eliminando los estados de a uno hasta dejar el inicial. Equivale a la eliminación de estados sobre el grafo.</p>`],
        ['Expresión regular', html`${pre('ER: ' + er)}${ver(eq && ok2, 'Verificado con el simulador: la ER (pasada a AF-λ por Thompson) es equivalente al AFD dado y acepta las mismas palabras hasta longitud 8.')}${res`${er}`}`]
      ]), ok: eq && ok2
    };
  };

  // ------------------------------------------------------------ 6) operaciones entre autómatas: (AF1)^-1 . (~AF2) y (~AF1) . (AF2)^-1
  const afOpsProblem = o => {
    const A1 = LL.dfa(o.alpha, o.s1, o.f1, o.r1), A2 = LL.dfa(o.alpha, o.s2, o.f2, o.r2), al = o.alpha.join('');
    const inv1 = o.kind === 'rev-comp';
    const first = inv1 ? LL.reverse(A1) : AFx.complement(A1, o.alpha), second = inv1 ? AFx.complement(A2, o.alpha) : LL.reverse(A2);
    const cc = LL.concat(first, second), d = AFx.toDFA(cc), m = AFx.minimize(d.graph);
    const ok = enumW(al, 8).every(w => AFx.accepts(d.graph, w) === LL.hasSplit(w, u => inv1 ? AFx.accepts(A1, LL.revStr(u)) : !AFx.accepts(A1, u), v => inv1 ? !AFx.accepts(A2, v) : AFx.accepts(A2, LL.revStr(v))));
    const fin = new Set(d.graph.states.filter(s => s.f).map(s => s.id)), set = a => '{' + a.join(', ') + '}';
    const completa = (g, names) => tablaAFD(g, names);
    const tabD = tabla(['AFD', 'Conjunto de estados'].concat(o.alpha), d.rows.map(r => [(r.id === 'q0' ? '→ ' : '') + (fin.has(r.id) ? '* ' : '') + r.id, set(r.set)].concat(o.alpha.map(a => r.moves[a].id))), 'delta');
    const nomInv = inv1 ? '(AF1)⁻¹ . (~AF2)' : '(~AF1) . (AF2)⁻¹';
    const edgesTxt = g => g.edges.map(e => e.from + ' –' + e.label + '→ ' + e.to).join(' · ');
    return {
      pts: '', titulo: 'Operaciones con autómatas',
      enun: html`<p>Resolver la operación indicada, con Σ = {${o.alpha.join(', ')}}: <strong>${nomInv}</strong>.</p><p>AF1:</p>${tablaOrig(o.alpha, o.s1, o.f1, o.r1)}<p>AF2:</p>${tablaOrig(o.alpha, o.s2, o.f2, o.r2)}`,
      resp: html`<p>${nomInv}: AFD de ${d.graph.states.length} estados (mínimo de ${m.graph.states.length}).</p>`,
      sol: pasos([
        [inv1 ? 'Inverso de AF1' : 'Complemento de AF1', html`${inv1 ? '<p>El inverso reconoce las palabras al revés: se invierten todas las transiciones y se intercambian estado inicial y finales. El resultado puede tener varios iniciales (es un AFND).</p><p>' + esc(edgesTxt(first)) + '</p>' : '<p>Se completa AF1 con un sumidero (para que sea determinista y completo) y los finales pasan a ser los no finales.</p>' + completa(first)}`],
        [inv1 ? 'Complemento de AF2' : 'Inverso de AF2', html`${inv1 ? '<p>Se completa AF2 con un sumidero y los finales pasan a ser los no finales.</p>' + completa(second) : '<p>Se invierten todas las transiciones y se intercambian inicial y finales.</p><p>' + esc(edgesTxt(second)) + '</p>'}`],
        ['Concatenación', html`<p>Se unen los dos autómatas con transiciones λ desde cada final del primero hacia cada inicial del segundo. El resultado es un AF-λ de ${cc.states.length} estados.</p>`],
        ['Pasar a AFD', html`<p>Con clausura-λ y destino se obtiene el AFD:</p>${tabD}<p>Minimizado queda de ${m.graph.states.length} estados.</p>${ver(ok, 'Verificado con el simulador: el AFD acepta exactamente las palabras w = u.v con u del primer lenguaje y v del segundo (todas hasta longitud 8).')}${res`${nomInv}: AFD de ${d.graph.states.length} estados`}`]
      ]), ok
    };
  };

  // ------------------------------------------------------------ 7) Thompson
  const thompsonProblem = (er, alpha) => {
    const l = AFx.fromRegex(er), js = LL.rxToJS(er), ok = enumW(alpha, 8).every(w => AFx.accepts(l, w) === js.test(w));
    return {
      pts: '', titulo: 'Método de Thompson',
      enun: html`<p>Usando el método de Thompson, obtener un AF que acepte el lenguaje representado por la siguiente ER: <strong>${esc(er)}</strong></p>`,
      resp: html`<p>AF-λ de ${l.states.length} estados y ${l.edges.length} transiciones.</p>`,
      sol: pasos([
        ['Descomponer la ER', html`<p>Se separa en subexpresiones según la precedencia: estrella, concatenación y unión. Los elementos básicos son los símbolos y λ.</p>`],
        ['Construir de adentro hacia afuera', html`<ol><li>AF-λ de cada símbolo: dos estados unidos por el símbolo.</li><li>Estrella: estado inicial y final nuevos, con λ hacia el autómata, λ de vuelta al inicio del mismo y λ para saltearlo.</li><li>Concatenación: λ desde el final del primero al inicio del segundo.</li><li>Unión: estado inicial nuevo con λ hacia ambos autómatas y estado final nuevo al que llegan con λ.</li></ol><p>Resultado: ${l.states.length} estados y ${l.edges.length} transiciones (con λ).</p>${ver(ok, 'Verificado con el simulador: el AF-λ acepta exactamente el lenguaje de la ER (todas las palabras hasta longitud 8).')}${res`AF-λ de Thompson: ${l.states.length} estados`}`]
      ]), ok
    };
  };

  // ------------------------------------------------------------ 8) AF-λ → ER y AFD
  const aflProblem = o => {
    const g = { states: [...Array(o.n).keys()].map(i => ({ id: 'q' + i, x: 0, y: 0, i: i === 0, f: i === o.fin })), edges: o.edges.map(([a, b, l], k) => ({ id: 'e' + k, from: 'q' + a, to: 'q' + b, label: l })) };
    const d = AFx.toDFA(g), m = AFx.minimize(d.graph), js = LL.rxToJS(o.er), ok = enumW(o.alpha, 9).every(w => AFx.accepts(g, w) === js.test(w) && AFx.accepts(d.graph, w) === js.test(w));
    const fin = new Set(d.graph.states.filter(s => s.f).map(s => s.id)), set = a => '{' + a.join(', ') + '}';
    const tabD = tabla(['AFD', 'Conjunto de estados del AF-λ'].concat([...o.alpha]), d.rows.map(r => [(r.id === 'q0' ? '→ ' : '') + (fin.has(r.id) ? '* ' : '') + r.id, set(r.set)].concat([...o.alpha].map(a => r.moves[a].id))), 'delta');
    return {
      pts: '', titulo: 'AF-λ: ER de origen y AFD equivalente',
      enun: html`<p>Dado el AF-λ de la figura del examen, indicar la ER a partir de la cual se construyó y obtener un AF determinista equivalente. Transiciones (inicial q0, final q${o.fin}): ${esc(o.edges.map(([a, b, l]) => 'q' + a + ' –' + l + '→ q' + b).join(', '))}.</p>`,
      resp: html`<p>ER: ${esc(o.er)}. AFD de ${d.graph.states.length} estados (mínimo de ${m.graph.states.length}).</p>`,
      sol: pasos([
        ['Reconocer la construcción de Thompson', html`<p>${o.leer}</p>${pre('ER: ' + o.er)}`],
        ['Clausura-λ y destino', html`<p>Se parte de la clausura-λ del estado inicial y, para cada símbolo, se calcula el destino y su clausura-λ hasta que no aparecen conjuntos nuevos. El conjunto vacío es el sumidero Z.</p>${tabD}`],
        ['Comprobar', html`<p>El AFD mínimo tiene ${m.graph.states.length} estados.</p>${ver(ok, 'Verificado con el simulador: el AF-λ, el AFD y la ER aceptan exactamente las mismas palabras (todas hasta longitud 9).')}${res`${o.er} · AFD de ${d.graph.states.length} estados`}`]
      ]), ok
    };
  };

  // =========================================================================================== datos
  const MIN = {
    x22: ['A', 'ACFHK', 'A I M\nB C G\nC L G\nD H M\nE L A\nF K A\nG D E\nH B I\nI M E\nJ H D\nK C F\nL H I\nM C J'],
    y22: ['A', 'ABEHL', 'A M I\nB A L\nC A K\nD M H\nE G K\nF G E\nG C D\nH I F\nI C M\nJ D H\nK I H\nL B E\nM J E'],
    z22: ['A', 'AGIM', 'A F E\nB H A\nC G A\nD I E\nE M J\nF E B\nG M C\nH I F\nI K F\nJ I D\nK M L\nL D B\nM H L'],
    a23: ['A', 'ACEJL', 'A G I\nB M K\nC I G\nD F E\nE I H\nF D A\nG L E\nH A C\nI C B\nJ A E\nK B K\nL H I\nM K M'],
    t1: ['A', 'AGHIK', 'A J G\nB E I\nC L D\nD G E\nE L J\nF B D\nG L A\nH D K\nI B A\nJ K C\nK L H\nL E H'],
    t2: ['A', 'AEFIJ', 'A H E\nB E C\nC G H\nD K B\nE G A\nF B J\nG C F\nH J L\nI K A\nJ G F\nK C I\nL G B'],
    t3: ['A', 'ACDEG', 'A F C\nB M K\nC H A\nD K G\nE M A\nF G J\nG H D\nH L D\nJ H K\nK C L\nL H F\nM L E'],
    t4: ['A', 'ABEFL', 'A D L\nB M F\nC J B\nD F H\nE G A\nF C B\nG J E\nH C M\nJ C D\nK G M\nL C A\nM D L'],
    a26: ['A', 'GJLM', 'A H L\nB L J\nC E L\nD K L\nE D A\nF M H\nG F C\nH G F\nI A M\nJ B G\nK C A\nL D K\nM H D']
  };
  const minOf = k => minProblem({ alpha: ['x', 'y'], start: MIN[k][0], finals: [...MIN[k][1]], rows: tab3(MIN[k][2]) });
  const G1 = { text: 'S → AxS | Ax | x\nxA → Ax\nAx → xA\nA → y', tipo: 1, alpha: 'xy', K: 8,
    why: 'Las reglas xA → Ax y Ax → xA tienen más de un símbolo a la izquierda, así que no es tipo 2 ni 3, y todas cumplen |α| ≤ |β| (ninguna acorta la forma sentencial): tipo 1.',
    lang: 'palabras sobre {x, y} con al menos una x donde la cantidad de y es igual a la de x o una menos (S → (Ax)ⁿ·(Ax | x) y las reglas de permutación dejan x e y en cualquier orden).',
    pred: w => { const x = [...w].filter(c => c === 'x').length, y = w.length - x; return x >= 1 && (y === x || y === x - 1); } };
  const G2 = { text: 'S → xA\nA → xS | yB\nB → Cz | z\nC → yB', tipo: 2, alpha: 'xyz', K: 9,
    why: 'Hay reglas con el no terminal a la derecha (S → xA, A → xS) y otras con el no terminal a la izquierda (B → Cz): mezcla de formas, no es gramática regular. Todas tienen un solo no terminal a la izquierda: tipo 2 (GIC).',
    lang: 'L = { x²ⁿ⁺¹ · yᵐ · zᵐ | n ≥ 0, m ≥ 1 }.',
    pred: w => /^(xx)*x(y+)(z+)$/.test(w) && (() => { const m = /^(?:xx)*x(y+)(z+)$/.exec(w); return m && m[1].length === m[2].length; })() };
  const GXA = { text: 'S → aXS | aX | a\naX → Xa\nXa → aX\nX → b', tipo: 1, alpha: 'ab', K: 8,
    why: 'aX → Xa y Xa → aX tienen dos símbolos a la izquierda (no es tipo 2) y ninguna regla acorta: tipo 1.',
    lang: 'palabras sobre {a, b} con al menos una a donde la cantidad de b es igual a la de a o una menos.',
    pred: w => { const a = [...w].filter(c => c === 'a').length, b = w.length - a; return a >= 1 && (b === a || b === a - 1); } };
  const GXB = { text: 'S → aS | aX\nX → aY\nY → bZ\nZ → Yc | c', tipo: 2, alpha: 'abc', K: 9,
    why: 'S → aS y X → aY son lineales por derecha, pero Z → Yc es lineal por izquierda: mezcla de formas, no es regular. Un solo no terminal a la izquierda en todas: tipo 2.',
    lang: 'L = { aⁿ · bᵐ · cᵐ | n ≥ 2, m ≥ 1 }.',
    pred: w => { const m = /^(a+)(b+)(c+)$/.exec(w); return !!m && m[1].length >= 2 && m[2].length === m[3].length; } };
  const GYA = { text: 'S → ASy | Ay\nAA → A\nAy → yA\nA → x', tipo: 0, alpha: 'xy', K: 7, slack: 4,
    why: 'AA → A achica la forma sentencial (|α| > |β|): la gramática no es de tipo 1, es tipo 0.',
    lang: 'palabras sobre {x, y} con al menos una x donde la cantidad de y es mayor o igual que la de x (las A se mueven hacia la derecha sobre las y y se fusionan).',
    pred: w => { const x = [...w].filter(c => c === 'x').length, y = w.length - x; return x >= 1 && y >= x; } };
  const GYB = { text: 'S → Sz | Azzz\nA → Ayy | B\nB → Cx | Cxx\nC → Cu | λ', tipo: 3, alpha: 'uxyz', K: 8, slack: 2,
    why: 'Todas las reglas son de la forma A → Bt o A → t con el no terminal siempre a la izquierda (S → Sz, A → Ayy, B → Cx, C → Cu) y C → λ: gramática regular por izquierda, tipo 3.',
    lang: 'L = { uᵏ · xⁱ · y²ᵐ · zᵖ | k, m ≥ 0, i ∈ {1, 2}, p ≥ 3 }.',
    pred: w => /^u*x{1,2}(yy)*z{3,}$/.test(w) };
  const G23A = { text: 'S → SAAx | AAx\nxA → Ax\nAx → xA\nA → z', tipo: 1, alpha: 'xz', K: 9,
    why: 'xA → Ax y Ax → xA tienen dos símbolos a la izquierda y ninguna regla acorta: tipo 1.',
    lang: 'palabras sobre {x, z} con al menos una x donde la cantidad de z es el doble que la de x.',
    pred: w => { const x = [...w].filter(c => c === 'x').length, z = w.length - x; return x >= 1 && z === 2 * x; } };
  const G23B = { text: 'S → aX | bZ\nX → Yc\nY → Sc\nZ → bZ | b', tipo: 2, alpha: 'abc', K: 10,
    why: 'S → aX con X → Yc e Y → Sc genera la recursión central S → a S cc (no es regular). Un solo no terminal a la izquierda: tipo 2.',
    lang: 'L = { aⁿ · bᵐ · c²ⁿ | n ≥ 0, m ≥ 2 }.',
    pred: w => { const m = /^(a*)(b+)(c*)$/.exec(w); return !!m && m[2].length >= 2 && m[3].length === 2 * m[1].length; } };
  const GT3A = { text: 'S → xX\nX → xS | yY\nY → Zz | z\nZ → yY', tipo: 2, alpha: 'xyz', K: 9,
    why: 'Mezcla reglas lineales por derecha (S → xX, X → xS) con otras lineales por izquierda (Y → Zz): no es regular. Todas con un solo no terminal a la izquierda: tipo 2.',
    lang: 'L = { x²ⁿ⁺¹ · yᵐ · zᵐ | n ≥ 0, m ≥ 1 }.', pred: G2.pred };
  const GT3B = { text: 'S → ZxS | Zx | x\nxZ → Zx\nZx → xZ\nZ → y', tipo: 1, alpha: 'xy', K: 8,
    why: 'xZ → Zx y Zx → xZ tienen dos símbolos a la izquierda (no es tipo 2) y ninguna regla acorta: tipo 1.',
    lang: 'palabras sobre {x, y} con al menos una x donde la cantidad de y es igual a la de x o una menos.', pred: G1.pred };
  const GT4A = { text: 'S → XXSb | X\nXb → bX\nX → a', tipo: 1, alpha: 'ab', K: 9,
    why: 'Xb → bX tiene dos símbolos a la izquierda (no es tipo 2) y ninguna regla acorta: tipo 1.',
    lang: 'palabras sobre {a, b} donde la cantidad de a es el doble de la de b más uno (|w|ₐ = 2·|w|_b + 1).',
    pred: w => { const a = [...w].filter(c => c === 'a').length, b = w.length - a; return a === 2 * b + 1; } };
  const GT4B = { text: 'S → Xa\nX → Xaa | Ybb\nY → Z | Yb\nZ → Zc | λ', tipo: 3, alpha: 'abc', K: 9, slack: 2,
    why: 'Todas las reglas tienen el no terminal a la izquierda del terminal (S → Xa, X → Xaa, Y → Yb, Z → Zc) o son λ o unitarias: regular por izquierda, tipo 3.',
    lang: 'L = { cⁱ · bʲ · a²ᵏ⁺¹ | i ≥ 0, j ≥ 2, k ≥ 0 }.',
    pred: w => /^c*b{2,}(aa)*a$/.test(w) };
  const GA26A = { text: 'S → aSX | aa\naX → Xa\nX → b', tipo: 1, alpha: 'ab', K: 9,
    why: 'aX → Xa tiene dos símbolos a la izquierda (no es tipo 2) y ninguna regla acorta: tipo 1.',
    lang: 'palabras sobre {a, b} donde la cantidad de a es la de b más dos (|w|ₐ = |w|_b + 2); las b se desplazan hacia la izquierda sobre las a.',
    pred: w => { const a = [...w].filter(c => c === 'a').length, b = w.length - a; return a === b + 2; } };
  const GA26B = { text: 'S → aX | aY\nX → aS\nY → Zc | b\nZ → bY', tipo: 2, alpha: 'abc', K: 10,
    why: 'Mezcla de formas (S → aX es lineal por derecha, Y → Zc por izquierda): no es regular. Un solo no terminal a la izquierda: tipo 2.',
    lang: 'L = { a²ᵏ⁺¹ · bᵐ⁺¹ · cᵐ | k, m ≥ 0 }.',
    pred: w => { const m = /^(a+)(b+)(c*)$/.exec(w); return !!m && m[1].length % 2 === 1 && m[2].length === m[3].length + 1; } };

  const AFS = {
    // (AF1)⁻¹ · (~AF2)
    t1: { alpha: ['a', 'b'], s1: 'H', f1: ['I', 'J'], r1: tab3('H I J\nI J H\nJ H I'), s2: 'A', f2: ['A', 'B'], r2: tab3('A B C\nB A -\nC C A'), kind: 'rev-comp' },
    // (~AF1) · (AF2)⁻¹
    t4: { alpha: ['x', 'y'], s1: 'A', f1: ['B', 'C'], r1: tab3('A B C\nB A -\nC B A'), s2: 'D', f2: ['D', 'F'], r2: tab3('D F E\nE F -\nF E D'), kind: 'comp-rev' }
  };
  const mef = (alpha, pats, def) => mefProblem({ alpha, pats, def });
  const exam = (id, orden, fecha, short, title, sub, temas, problemas) => NEW.examen({ id, parc: 'p1', tipo: 'parcial', orden, fecha, short, title, sub, temas, problemas });
  const ops = (sigma, L, rows, cap) => opsProblem({ sigma, L, rows, cap });
  const OP = (op, pred, lang, why) => ({ given: 'lang', op, pred, lang, why });
  const OPC = (op, lang, pred) => ({ given: 'op', op, lang, pred });
  const dig = onlyDig, fmt = null;
  const parcialesDe = 'Primer parcial';
  const temasStd = ['Operaciones con lenguajes', 'Jerarquía de Chomsky', 'Minimización de AFD', 'MEF', 'Operaciones con AF'];

  // ---------------------------------------------------------- 2024
  const L24 = { L1: ['x', 'y', 'λ'], L2: ['0', '1'], L3: ['10', '11'], L4: ['1', 'λ'] };
  exam('p1-2024-t1', 3, '2024-10-01', '2024 · Tema 1', 'Primer parcial 2024 · Tema 1', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, MEF con salidas y operaciones entre autómatas.', temasStd, [
    ops('01xy', L24, [OPC('L1^20', 'todas las secuencias de x e y de longitud 0 a 20 (incluida λ)', w => /^[xy]*$/.test(w)), OP('L2·(L2−L4)·(L1−L4)', w => ['00x', '00y', '10x', '10y'].includes(w)), OP('(L1−L4)^6', w => /^[xy]{6}$/.test(w), 'todas las secuencias de letras de longitud 6'), OPC('L4∩L3*', '{λ}', w => w === ''), OP('(L2∩L4)·L2*·(L2−L4)', w => /^1[01]*0$/.test(w), 'todas las secuencias que comienzan con 1 y terminan con 0')], 6),
    gramProblem([G1, G2]), minOf('t1'), mef('01', [['1001', 'X'], ['111', 'Y']]), afOpsProblem(AFS.t1)
  ]);
  const L24b = { L1: ['a', 'b'], L2: ['0', '1'], L3: ['00', '01'], L4: ['a', 'λ'] };
  exam('p1-2024-t2', 4, '2024-10-01', '2024 · Tema 2', 'Primer parcial 2024 · Tema 2', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, MEF con salidas y ER de un AFD.', ['Operaciones con lenguajes', 'Jerarquía de Chomsky', 'Minimización de AFD', 'MEF', 'GR y ER'], [
    ops('ab01', L24b, [OPC('L2^2·L4', null), OP('(L1∩L4)·(L2^2−L3^-1)', w => ['a01', 'a11'].includes(w)), OP('(L2^2)*', w => onlyDig(w) && w.length % 2 === 0, 'todas las secuencias de dígitos de longitud par'), OPC('(L2·L1)*', 'alternan dígito y letra empezando por dígito: λ, 0a, 1b, 0a1b, …', w => /^([01][ab])*$/.test(w)), OP('((L1−L4)∪L2)*', w => !/a/.test(w), 'todas las secuencias que no contengan a')], 6),
    gramProblem([G23B, G23A]), minOf('t2'),
    mef('xy', [['xxx', 'X'], ['yyxyy', 'Y']]), erProblem({ alpha: ['a', 'b'], start: 'T', finals: ['X'], rows: tab3('T X Y\nU T U\nV V X\nX X V\nY U Z\nZ Z Z') })
  ]);
  const L24c = { L1: ['0', '1'], L2: ['x', 'y', 'λ'], L3: ['10', '11'] };
  exam('p1-2024-t3', 5, '2024-10-01', '2024 · Tema 3', 'Primer parcial 2024 · Tema 3', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, MEF con salidas y método de Thompson.', ['Operaciones con lenguajes', 'Jerarquía de Chomsky', 'Minimización de AFD', 'MEF', 'Thompson'], [
    ops('01xy', L24c, [OP('(L2−(L1*−L1⁺))^6', w => /^[xy]{6}$/.test(w), 'todas las secuencias de letras de longitud 6', 'L1* − L1⁺ = {λ}, así que L2 − {λ} = {x, y}; elevado a 6 da todas las secuencias de letras de longitud 6.'), OP('L1^2−L3^-1', w => ['00', '10'].includes(w)), OP('L1^7·L1*', w => onlyDig(w) && w.length > 6, 'todas las secuencias de dígitos de longitud mayor a 6'), OP('(L2·L1)⁺', w => w.length > 0 && /[01]$/.test(w) && !/[xy][xy]/.test(w), 'todas las secuencias que terminan en dígito y no tienen letras consecutivas'), OP('(L1^2)*', w => onlyDig(w) && w.length % 2 === 0, 'todas las secuencias de dígitos de longitud par')], 7),
    gramProblem([GT3A, GT3B]), minOf('t3'), mef('12', [['1221', 'A'], ['222', 'B']]), thompsonProblem('a.b*.b+b.(a.b+b)*+λ', 'ab')
  ]);
  const L24d = { L1: ['a', 'b', 'λ'], L2: ['0', '1'], L3: ['00', '01'], L4: ['aa', 'ba'] };
  exam('p1-2024-t4', 6, '2024-10-01', '2024 · Tema 4', 'Primer parcial 2024 · Tema 4', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, MEF con salidas y operaciones entre autómatas.', temasStd, [
    ops('01ab', L24d, [OPC('L1*−L1^15', 'todas las secuencias de a y b de longitud 16 o más', w => false), OP('L2^2−(L3^-1−L3)', w => ['00', '01', '11'].includes(w)), OP('L2^8·L2*', w => false, 'todas las secuencias de dígitos de longitud 8 o más'), OPC('~(L1*)', 'todas las secuencias que contienen al menos un dígito', w => /[01]/.test(w)), OP('((L2∪(L1∩L2*))·(L1−(L1∩L2*)))⁺', w => w.length > 0 && /[ab]$/.test(w) && !/[01][01]/.test(w), 'todas las secuencias que terminan en letras y no tienen dígitos consecutivos', 'L1∩L2* = {λ}: cada bloque es un dígito opcional seguido de una letra.')], 6),
    gramProblem([GT4A, GT4B]), minOf('t4'), mef('wz', [['zwwz', 'Z'], ['www', 'W']]), afOpsProblem(AFS.t4)
  ]);

  // ---------------------------------------------------------- 2023
  const L23 = { L1: ['a', 'b'], L2: ['0', '1', 'λ'], L3: ['00', '01'], L4: ['a', 'λ'] };
  exam('p1-2023', 7, '2023-10-01', '2023', 'Primer parcial 2023', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, ER de un AFD y MEF con salidas.', ['Operaciones con lenguajes', 'Jerarquía de Chomsky', 'Minimización de AFD', 'GR y ER', 'MEF'], [
    ops('ab01', L23, [OPC('L2^2·L4', null), OP('(L1−L4)·((L2−L4)^2−L3^-1)', w => ['b01', 'b11'].includes(w)), OP('((L2−L4)^2)*', w => onlyDig(w) && w.length % 2 === 0, 'todas las secuencias de dígitos de longitud par'), OPC('(L2·L1)⁺', 'terminan en letra, tienen al menos una letra y no tienen dígitos consecutivos', w => w.length > 0 && /[ab]$/.test(w) && !/[01][01]/.test(w)), OP('L1*−(L1∪L4)^10', w => false, 'todas las secuencias de letras de longitud mayor que 10'), OP('(L2−L4)*·L1·(L2−L4)*', w => [...w].filter(c => 'ab'.includes(c)).length === 1, 'todas las secuencias que contienen una sola letra')], 6),
    gramProblem([G23A, G23B]), minOf('a23'), erProblem({ alpha: ['a', 'b'], start: 'T', finals: ['X'], rows: tab3('T X Y\nU T U\nV V X\nX X V\nY U Z\nZ Z Z') }),
    mef('ab', [['abba', '1'], ['bbb', '2']], '0')
  ]);

  // ---------------------------------------------------------- 2022 (tres versiones)
  const L22x = { L1: ['a', 'b', 'λ'], L2: ['0', '1'], L3: ['10', '11'], L4: ['1', 'λ'] };
  exam('p1-2022-a', 8, '2022-10-01', '2022 · Versión 1', 'Primer parcial 2022 · Versión 1', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, MEF que detecta «aabb» y AF-λ a ER y AFD.', ['Operaciones con lenguajes', 'Jerarquía de Chomsky', 'Minimización de AFD', 'MEF', 'AF-λ'], [
    ops('ab01', L22x, [OPC('L3*∩L4⁺', 'λ, 11, 1111, …: las secuencias formadas solo por unos en cantidad par', w => /^(11)*$/.test(w)), OP('L2·(L2−L4)·(L1−L4)', w => ['00a', '00b', '10a', '10b'].includes(w)), OP('L2·(L2^2)*', w => onlyDig(w) && w.length % 2 === 1, 'todas las secuencias de dígitos de longitud impar'), OPC('L1^10', 'todas las secuencias de a y b de longitud 0 a 10 (incluida λ)', w => /^[ab]*$/.test(w)), OP('(L2∩L4)·L2*·(L2−L4)', w => /^1[01]*0$/.test(w), 'todas las secuencias que comienzan con 1 y terminan con 0')], 6),
    gramProblem([G1, G2]), minOf('x22'), mef('ab', [['aabb', '1']], '0'),
    aflProblem({ n: 18, fin: 17, alpha: '12', er: 'λ+(1.2+2.1)*.2*', edges: [[0, 17, 'λ'], [0, 1, 'λ'], [1, 2, 'λ'], [2, 9, 'λ'], [2, 11, 'λ'], [9, 3, 'λ'], [9, 5, 'λ'], [3, 4, '1'], [4, 7, '2'], [7, 10, 'λ'], [5, 6, '2'], [6, 8, '1'], [8, 10, 'λ'], [10, 9, 'λ'], [10, 11, 'λ'], [11, 13, 'λ'], [13, 14, 'λ'], [14, 15, '2'], [15, 14, 'λ'], [15, 16, 'λ'], [13, 16, 'λ'], [16, 17, 'λ']],
      leer: 'q0 → q17 con λ permite la palabra vacía: el nivel superior es λ + (…). Entre q2 y q11 hay una estrella de una unión: la rama q3–q4–q7 lee «12» y la rama q5–q6–q8 lee «21», o sea (1.2+2.1)*. Entre q13 y q16 hay una estrella de un símbolo: «2» (la etiqueta del lazo q14–q15 se lee como 2), o sea 2*. Se encadenan: (1.2+2.1)*.2*. La etiqueta del lazo es la única que se interpreta de la figura.' })
  ]);
  const L22y = { L1: ['a', 'b', 'λ'], L2: ['0', '1'], L3: ['01', '11'], L4: ['a', 'λ'] };
  exam('p1-2022-b', 9, '2022-10-01', '2022 · Versión 2', 'Primer parcial 2022 · Versión 2', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, MEF que detecta «xyyx» y AF-λ a ER y AFD.', ['Operaciones con lenguajes', 'Jerarquía de Chomsky', 'Minimización de AFD', 'MEF', 'AF-λ'], [
    ops('ab01', L22y, [OPC('L1^2·L4', null), OP('(L4−L2*)·(L2^2−L3)^-1', w => ['a00', 'a01'].includes(w)), OP('L2^11·L2*', w => onlyDig(w) && w.length > 10, 'todas las secuencias de dígitos de longitud mayor que 10'), OPC('~(L1⁺)', 'todas las secuencias que contienen al menos un dígito', w => /[01]/.test(w)), OP('(((L1∪L2)−(L2*−L2⁺))^2)*', w => w.length % 2 === 0, 'todas las secuencias de longitud par')], 6),
    gramProblem([GYA, GYB]), minOf('y22'), mef('xy', [['xyyx', '1']], '0'),
    aflProblem({ n: 16, fin: 15, alpha: 'ac', er: '(c.a+a)*.c*.a', edges: [[0, 1, 'λ'], [0, 8, 'λ'], [1, 2, 'λ'], [1, 5, 'λ'], [2, 3, 'c'], [3, 4, 'a'], [4, 7, 'λ'], [5, 6, 'a'], [6, 7, 'λ'], [7, 1, 'λ'], [7, 8, 'λ'], [8, 9, 'λ'], [9, 10, 'λ'], [9, 12, 'λ'], [10, 11, 'c'], [11, 10, 'λ'], [11, 12, 'λ'], [12, 13, 'λ'], [13, 14, 'a'], [14, 15, 'λ']],
      leer: 'La parte q1…q7 es una estrella de una unión: la rama q2–q3–q4 lee «ca» y la rama q5–q6 lee «a», o sea (c.a+a)*. Entre q9 y q12 hay una estrella de un símbolo (c*) y al final se lee una «a». Se encadenan: (c.a+a)*.c*.a.' })
  ]);
  const L22z = { L1: ['a', 'b'], L2: ['0', '1', 'λ'], L3: ['ab', 'bb'], L4: ['a', 'λ'] };
  exam('p1-2022-c', 10, '2022-10-01', '2022 · Versión 3', 'Primer parcial 2022 · Versión 3', 'Operaciones con lenguajes, tipo de gramática, minimizar un AFD, ER de un AFD y operaciones entre autómatas.', ['Operaciones con lenguajes', 'Jerarquía de Chomsky', 'Minimización de AFD', 'GR y ER', 'Operaciones con AF'], [
    ops('ab01', L22z, [OPC('L2^2·L4', null), OP('(L2−L4)^2·((L1−L4)∪(L2∩L4))', w => ['00', '01', '10', '11', '00b', '01b', '10b', '11b'].includes(w)), OP('(L2−L4)^11·(L2−L4)*', w => onlyDig(w) && w.length > 10, 'todas las secuencias de dígitos de longitud mayor que 10'), OPC('~(L2*)', 'todas las secuencias que contienen al menos una letra', w => /[ab]/.test(w)), OP('(L1∪L2)*·(L1∩L4)^2·(L1∪L2)*', w => /aa/.test(w), 'todas las secuencias que contienen dos «a» consecutivas')], 6),
    gramProblem([GXA, GXB]), minOf('z22'),
    erProblem({ alpha: ['x', 'y'], start: 'A', finals: ['C'], rows: tab3('A D E\nB B A\nC F C\nD C B\nE E A\nF F F') }), afOpsProblem(AFS.t4)
  ]);

  // ---------------------------------------------------------- 1.er parcial 2026 · Tema A (variante del Tema C del 13/08/2026)
  exam('p1-2026-a', 2, '2026-08-13', '13/08/2026 · Tema A', 'Primer parcial · 13/08/2026 · Tema A', 'Variante del Tema C: mismos ejercicios 1 a 9; cambian el cuadro de operaciones, las gramáticas, el AFD a minimizar y el AFD del que se pide la ER.', ['Jerarquía de Chomsky', 'Minimización de AFD', 'GR y ER'], [
    gramProblem([GA26A, GA26B]), minOf('a26'),
    erProblem({ alpha: ['0', '1', '2'], start: 'Q', finals: ['Q', 'Y'], rows: tab3('Q Y Z R\nR R R R\nW Q R W\nX X Z R\nY Q Y W\nZ R R X') })
  ]);
})();
