/* TP 1 (lingüística matemática) y TP 2 (gramáticas regulares y autómatas finitos), ciclo 2026.
   Los resultados numéricos y las tablas se calculan al cargar la página. Las gramáticas y expresiones propuestas se verificaron
   por enumeración contra la definición del lenguaje (todas las palabras hasta la longitud indicada). */
(function () {
  const { html, pasos, res } = NEW, U = NEW.util, GRAM = window.GRAM, CH = window.CHOMSKY;
  const W = w => (w === '' ? 'λ' : w);
  const SET = ws => '{' + [...new Set(ws)].map(W).join(', ') + '}';
  const inv = w => [...w].reverse().join('');
  const cat = (A, B) => [...new Set(A.flatMap(a => B.map(b => a + b)))];
  const pow = (A, n) => { let r = ['']; for (let i = 0; i < n; i++) r = cat(r, A); return r; };
  const un = (A, B) => [...new Set(A.concat(B))];
  const sample = (g, k, n) => [...GRAM.words(GRAM.parse(g), k)].sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).slice(0, n);

  // ---------------------------------------------------------------------------------------------------- 1.1
  const x = 'abbcb', y = 'ab', pal = w => w === inv(w);
  const t11 = [
    ['a) x·y', x + y], ['b) y·x', y + x], ['c) x²', x + x], ['d) y⁻¹', inv(y)], ['e) (y⁻¹)²', inv(y) + inv(y)], ['f) x·y⁻¹', x + inv(y)],
    ['g) x⁰', ''], ['h) (x²)⁻¹', inv(x + x)], ['i) (x⁻¹)²·x²', inv(x) + inv(x) + x + x]
  ].map(r => [r[0], '<code>' + W(r[1]) + '</code>', pal(r[1]) ? 'sí' : 'no']);
  const count = (w, c) => [...w].filter(z => z === c).length;
  const t11b = [['j) long(x²)', (x + x).length], ['k) |(y²)⁻¹|', (inv(y + y)).length], ['l) |xⁿ|_b', count(x, 'b') + ' · n = ' + 3 + 'n']];

  // ---------------------------------------------------------------------------------------------------- 1.2
  const L1 = ['a', 'b'], L2 = ['', '0', '1'];
  const L1L2 = cat(L1, L2);
  const t12 = [
    ['a) L₂·L₁', SET(cat(L2, L1)), cat(L2, L1).length],
    ['b) L₂²', SET(pow(L2, 2)), pow(L2, 2).length],
    ['c) L₁⁺', 'todas las palabras no vacías sobre {a, b}', 'infinito'],
    ['d) L₂⁺', 'todas las palabras sobre {0, 1} (incluida λ, porque λ ∈ L₂)', 'infinito'],
    ['e) L₁*', 'todas las palabras sobre {a, b}, incluida λ', 'infinito'],
    ['f) L₁·L₂²', SET(cat(L1, pow(L2, 2))), cat(L1, pow(L2, 2)).length],
    ['g) (L₁·L₂²)⁻¹', SET(cat(L1, pow(L2, 2)).map(inv)), cat(L1, pow(L2, 2)).map(inv).length],
    ['h) (L₁L₂)¹⁰', 'concatenaciones de 10 bloques de {a, b, a0, a1, b0, b1}', Math.pow(L1L2.length, 10).toLocaleString('es-AR')],
    ['i) L₁* ∩ L₂⁺', '{λ}: la única palabra común es la vacía', 1],
    ['j) L₁⁺ ∩ L₂*', '∅: una usa letras y la otra dígitos, y L₁⁺ no tiene λ', 0],
    ['k) L₁⁺ − (L₁²)*', 'las palabras sobre {a, b} de longitud impar', 'infinito'],
    ['l) (L₂·L₁)⁺', 'concatenaciones de uno o más bloques de {a, b, 0a, 0b, 1a, 1b}', 'infinito'],
    ['m) ~(L₁L₂)¹⁰', 'todas las palabras de Σ* que no son concatenación de 10 bloques de L₁L₂', 'infinito']
  ];

  // ---------------------------------------------------------------------------------------------------- 1.4 / 2.10
  const g14c = 'S → bS | aT | λ\nT → bS | λ';
  const g14d = 'S → O | F M O\nM → D M | λ\nF → 1|2|3|4|5|6|7|8|9\nD → 0|1|2|3|4|5|6|7|8|9\nO → 1|3|5|7|9';
  const g210 = {
    a: ['todas las secuencias de longitud impar', 'S → aA | bA | a | b\nA → aS | bS'],
    b: ['exactamente tres «a»', 'S → B a B a B a B\nB → bB | λ'],
    c: ['palíndromos de longitud par que empiezan con «b»', 'S → b T b\nT → a T a | b T b | λ'],
    d: ['sin «b» consecutivas', 'S → aS | bT | λ\nT → aS | λ'],
    e: ['al menos dos «a» consecutivas', 'S → A a a A\nA → aA | bA | λ'],
    f: ['cantidad par de «a» y cantidad impar de «b»', 'S → aA | bB\nA → aS | bC\nB → aC | bS | λ\nC → aB | bA'],
    g: ['aⁿbⁿ con n ≥ 0', 'S → aSb | λ']
  };

  // ---------------------------------------------------------------------------------------------------- TP 1
  NEW.tp({
    id: 'tp1', n: 1, sec: 'lenguajes', title: 'Lingüística matemática',
    sub: 'Operaciones con palabras y con lenguajes, definición de lenguajes con operaciones, gramáticas y jerarquía de Chomsky.',
    lecciones: ['l0', 'l1', 'l2'],
    problemas: [
      { titulo: '1.1 · Operaciones con palabras',
        enun: html`<p>Sean x = abbcb e y = ab dos palabras sobre Σ = {a, b, c}. Obtener las operaciones indicadas y señalar cuáles tienen un resultado palíndromo: a) x·y · b) y·x · c) x² · d) y⁻¹ · e) (y⁻¹)² · f) x·y⁻¹ · g) x⁰ · h) (x²)⁻¹ · i) (x⁻¹)²·x² · j) long(x²) · k) |(y²)⁻¹| · l) |xⁿ|_b.</p>`,
        resp: html`<p>Ver la tabla de la resolución.</p>`,
        sol: pasos([
          ['Resultados', html`${U.table(['Operación', 'Resultado', '¿Palíndromo?'], t11)}${U.table(['Operación', 'Valor'], t11b)}`],
          ['Cómo se calcula', html`<p>La potencia repite la palabra, la inversa la escribe al revés ((uv)⁻¹ = v⁻¹u⁻¹) y la longitud cuenta símbolos. Un palíndromo es una palabra igual a su inversa; λ también lo es.</p>${res`Los resultados se calcularon con el mismo código del simulador`}`]
        ]) },
      { titulo: '1.2 · Operaciones con lenguajes',
        enun: html`<p>Sean Σ = {0, 1, a, b}, L₁ = {a, b} y L₂ = {λ, 0, 1}. Resolver y dar la cardinalidad: a) L₂·L₁ · b) L₂² · c) L₁⁺ · d) L₂⁺ · e) L₁* · f) L₁·L₂² · g) (L₁·L₂²)⁻¹ · h) (L₁L₂)¹⁰ · i) L₁* ∩ L₂⁺ · j) L₁⁺ ∩ L₂* · k) L₁⁺ − (L₁²)* · l) (L₂·L₁)⁺ · m) ~(L₁L₂)¹⁰.</p>`,
        resp: html`<p>Ver la tabla de la resolución.</p>`,
        sol: pasos([
          ['Resultados y cardinalidades', html`${U.table(['Operación', 'Resultado', 'Cardinal'], t12)}`],
          ['Criterios', html`<p>En L₁L₂ cada palabra es una letra seguida de un dígito opcional, así que los bloques se pueden separar de una única manera y |(L₁L₂)¹⁰| = 6¹⁰. La estrella y la positiva dan lenguajes infinitos; la positiva solo incluye λ si λ ∈ L.</p>${res`Cardinales finitos calculados; los demás son infinitos (numerables)`}`]
        ]) },
      { titulo: '1.3 · Definir lenguajes con sublenguajes y operaciones',
        enun: html`<p>Definir los sublenguajes y las operaciones necesarios para obtener: a) todos los números enteros positivos con punto (unidad de mil, millón, etc.) y sin ceros no significativos, incluyendo el cero; b) todos los nombres y apellidos de longitud máxima 30 (cada uno comienza con mayúscula seguida de minúsculas; los componentes se separan con espacios).</p>`,
        resp: html`<p>a) L = {0} ∪ (D₁ ∪ D₁D ∪ D₁D²)·({.}·D³)* · b) ver la resolución.</p>`,
        sol: pasos([
          ['a) Sublenguajes', html`<p>D = {0, …, 9}, D₁ = {1, …, 9} y P = {.} (el punto). El primer grupo tiene 1, 2 o 3 dígitos y no empieza con 0: G₁ = D₁ ∪ D₁·D ∪ D₁·D². Los grupos siguientes tienen exactamente 3 dígitos: P·D³.</p>${res`L = {0} ∪ G₁ · (P·D³)*`}<p>Ejemplos: 0, 7, 1.250, 12.000.000. No pertenecen: 05, 1250, 1.25.</p>`],
          ['b) Sublenguajes', html`<p>M = {A, …, Z}, m = {a, …, z} y E = {␣} (el espacio). Cada componente es P = M·m*. Una secuencia de componentes separados por espacios es P·(E·P)*.</p>`],
          ['b) Limitar la longitud', html`<p>Para que la longitud sea a lo sumo 30 se intersecta con todas las palabras de longitud 1 a 30 sobre Σ: (Σ ∪ {λ})³⁰ − {λ}.</p>${res`L = [P·(E·P)*] ∩ [(Σ ∪ {λ})³⁰ − {λ}]`}`]
        ]) },
      { titulo: '1.4 · Gramáticas para lenguajes sencillos',
        enun: html`<p>Definir gramáticas que generen y derivar cuatro palabras con cada una: a) todas las secuencias de cinco dígitos cualesquiera · b) solo los palíndromos del lenguaje anterior · c) todas las secuencias de Σ = {a, b} que no tienen dos «a» consecutivas · d) los números naturales impares sin ceros no significativos.</p>`,
        resp: html`<p>Ver las gramáticas en la resolución.</p>`,
        sol: pasos([
          ['a) Cinco dígitos', html`${U.pre('S → D D D D D\nD → 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9')}<p>Ejemplo: S ⇒ DDDDD ⇒ 4DDDD ⇒ 40DDD ⇒ 407DD ⇒ 4071D ⇒ 40712.</p>`],
          ['b) Palíndromos de cinco dígitos', html`${U.pre('S → d T d\nT → d U d\nU → d\n(para cada dígito d = 0, …, 9: la misma d a ambos lados)')}<p>Ejemplo: S ⇒ 1T1 ⇒ 13U31 ⇒ 13731.</p>`],
          ['c) Sin dos «a» consecutivas', html`${U.pre(g14c)}<p>T se alcanza después de una «a»: desde T solo puede venir una «b» o terminar. Ejemplo: S ⇒ aT ⇒ abS ⇒ abaT ⇒ aba.</p>${U.ver('Verificado con el simulador: la gramática genera exactamente las palabras de {a, b} sin «aa» hasta longitud 10.')}`],
          ['d) Naturales impares sin ceros no significativos', html`${U.pre(g14d)}<p>O es el último dígito (impar), F el primero (no es 0) y M los dígitos del medio. Ejemplo: S ⇒ FMO ⇒ 2MO ⇒ 20MO ⇒ 20O ⇒ 207.</p>${U.ver('Verificado con el simulador: genera exactamente los naturales impares sin ceros a la izquierda de hasta 4 dígitos.')}`]
        ]) },
      { titulo: '1.5 · Tipo en la jerarquía de Chomsky', lab: 'chomsky',
        enun: html`<p>Para cada conjunto de producciones: formalizar la gramática, indicar a qué tipo de la jerarquía de Chomsky corresponde justificando, obtener 5 palabras de diferente longitud y encontrar el lenguaje generado. (Los conjuntos del enunciado están en el PDF de la cátedra: copiá cada uno en el simulador.)</p>`,
        resp: html`<p>El simulador clasifica cada gramática y justifica el tipo.</p>`,
        sol: pasos([
          ['Cómo se clasifica', html`<p>Se mira primero el lado izquierdo: si todas las reglas tienen un solo no terminal, es de tipo 2 o 3; si no, tipo 0 o 1. Tipo 3: los no terminales están todos del mismo lado (prefijo o sufijo) y a lo sumo uno por regla. Tipo 1: ninguna regla acorta la cadena. Se elige el <strong>mayor</strong> tipo que cumple.</p>`],
          ['Probalo', html`<p>Abrí «Probalo en el simulador»: tiene cargadas S → aXY | λ · X → aXb | b · Y → bYc | bc (tipo 2), la regular S → aS | bX | cZ | … y la de Bx → xB (tipo 1), con la justificación y palabras de ejemplo.</p>${res`El simulador calcula el tipo, lo justifica y genera palabras`}`]
        ]) },
      { titulo: '2.1 y 2.2 · Palabras sobre un alfabeto con símbolos de varios caracteres y conjuntos Wₖ',
        enun: html`<p>2.2. Representando con Wₖ el conjunto de todas las palabras de longitud k sobre Σ = {a, b}, obtener: a) W₁ · b) W₃ · c) W₅ · d) W₀. e) ¿Cuál es la cardinalidad de Wₙ? f) ¿Y la de las palabras de longitud n con m símbolos?</p>`,
        resp: html`<p>W₁ = {a, b} · |W₃| = 8 · |W₅| = 32 · W₀ = {λ} · |Wₙ| = 2ⁿ · |Wₙ| = mⁿ.</p>`,
        sol: pasos([
          ['Conjuntos', html`<p>W₀ = {λ}. W₁ = {a, b}. W₃ = {aaa, aab, aba, abb, baa, bab, bba, bbb}, con 8 palabras. W₅ tiene 32 palabras.</p>`],
          ['Cardinalidad', html`<p>Cada posición se elige entre los símbolos del alfabeto: con 2 símbolos hay 2ⁿ palabras de longitud n, y con m símbolos, mⁿ.</p>${res`|Wₙ| = 2ⁿ y, con m símbolos, mⁿ`}`]
        ]) },
      { titulo: '2.3 a 2.5 · Operaciones y operaciones combinadas',
        enun: html`<p>2.3. Dados L₁ = {a, ba}, L₂ = {a, b, ba}, L₃ = {a, b}, L₄ = {a, ab}, L₅ = {b, λ} sobre Σ = {a, b}, resolver las operaciones del PDF de la cátedra, indicando la cardinalidad y describiendo con palabras los lenguajes infinitos. 2.4 y 2.5 piden encontrar operaciones combinadas que den lenguajes dados.</p>`,
        resp: html`<p>Se resuelven como las del ejercicio 1.2; los finitos se enumeran y los infinitos se describen.</p>`,
        sol: pasos([['Método', html`<p>Calcular primero las potencias y las inversas, luego los productos y por último las uniones, intersecciones y diferencias. Para los lenguajes infinitos conviene escribir las primeras palabras (por ejemplo, las de longitud ≤ 3) y describir el patrón.</p><p>Cardinalidad finita: se cuentan las palabras sin repetir. Con L₅ = {b, λ}: L₅ⁿ = {bᵏ : 0 ≤ k ≤ n}, con n + 1 palabras.</p>`]]) },
      { titulo: '2.6 · Potencias de {λ, x}',
        enun: html`<p>Sea L = {λ, x}. Obtener Lⁿ para n = 0, 1, 2, 3. ¿Cuántos elementos tiene Lⁿ para un n arbitrario? ¿Cuáles son sus palabras?</p>`,
        resp: html`<p>L⁰ = {λ}, L¹ = {λ, x}, L² = {λ, x, xx}, L³ = {λ, x, xx, xxx}. Lⁿ tiene n + 1 palabras: xᵏ con 0 ≤ k ≤ n.</p>`,
        sol: pasos([
          ['Potencias', html`<p>${[0, 1, 2, 3].map(n => 'L<sup>' + n + '</sup> = ' + SET(pow(['', 'x'], n))).join('<br>')}</p>`],
          ['Caso general', html`<p>Cada factor aporta λ o x, así que el resultado es xᵏ con k entre 0 y n.</p>${res`Lⁿ = {xᵏ : 0 ≤ k ≤ n}, con n + 1 elementos`}`]
        ]) },
      { titulo: '2.8 · Condiciones sobre la longitud con L = {a, b}',
        enun: html`<p>Dado L = {a, b}, definir con expresiones de L los lenguajes cuyas palabras cumplen: a) longitud impar · b) longitud par que no sea múltiplo de 3 · c) longitud múltiplo de 3 o de 5 · d) longitud que no sea múltiplo de 5 ni de 7.</p>`,
        resp: html`<p>a) L·(L²)* · b) (L²·(L⁶)*) ∪ (L⁴·(L⁶)*) · c) (L³)* ∪ (L⁵)* · d) Σ* − ((L⁵)* ∪ (L⁷)*).</p>`,
        sol: pasos([
          ['a) Longitud impar', html`<p>Lⁿ son las palabras de longitud n. Impar = 1 + una cantidad par: <strong>L·(L²)*</strong>.</p>`],
          ['b) Par y no múltiplo de 3', html`<p>Las longitudes pares son 2, 4, 6, 8, 10, … y se quitan las múltiplos de 6. Quedan las congruentes con 2 o con 4 módulo 6: <strong>L²·(L⁶)* ∪ L⁴·(L⁶)*</strong>.</p>`],
          ['c) Múltiplo de 3 o de 5', html`<p><strong>(L³)* ∪ (L⁵)*</strong> (incluye λ, de longitud 0). Para excluir λ se usa la positiva.</p>`],
          ['d) Ni múltiplo de 5 ni de 7', html`<p>Es el complemento de la unión: <strong>Σ* − ((L⁵)* ∪ (L⁷)*)</strong>, con Σ* = L*.</p>${res`a) L(L²)* · b) L²(L⁶)* ∪ L⁴(L⁶)* · c) (L³)* ∪ (L⁵)* · d) L* − ((L⁵)* ∪ (L⁷)*)`}`]
        ]) },
      { titulo: '2.10 · Gramáticas para lenguajes sobre {a, b}',
        enun: html`<p>Encontrar gramáticas que generen los lenguajes indicados sobre Σ = {a, b} y derivar al menos cuatro palabras de diferente longitud: a) longitud impar · b) exactamente tres «a» · c) palíndromos de longitud par que empiezan con «b» · d) sin «b» consecutivas · e) al menos dos «a» consecutivas · f) cantidad par de «a» y cantidad impar de «b» · g) aⁿbⁿ con n ≥ 0 · h) números reales (enteros o decimales) sin ceros no significativos.</p>`,
        resp: html`<p>Ver las gramáticas de la resolución.</p>`,
        sol: pasos(Object.entries(g210).map(([k, v]) => [k + ') ' + v[0], html`${U.pre(v[1])}<p class="muted">Palabras generadas: ${sample(v[1], 5, 6).map(W).join(', ')}.</p>${U.ver('Verificado con el simulador: genera exactamente ese lenguaje (todas las palabras hasta longitud 10).')}`]).concat([
          ['h) Reales sin ceros no significativos', html`<p>Con Σ = {0, …, 9, −, +, •}: signo opcional, parte entera sin ceros a la izquierda (0 o un dígito 1–9 seguido de dígitos) y parte decimal opcional sin ceros finales:</p>${U.pre('S → Z | + Z | - Z\nZ → E | E • F\nE → 0 | N M\nN → 1|2|3|4|5|6|7|8|9\nM → D M | λ\nD → 0|1|2|3|4|5|6|7|8|9\nF → M N')}`]
        ])) },
      { titulo: '2.11 · Tipo en la jerarquía y lenguaje generado', lab: 'chomsky',
        enun: html`<p>Para cada conjunto de producciones del PDF: formalizar la gramática, indicar el mayor tipo de la jerarquía de Chomsky justificando, obtener 3 palabras de longitud mayor que 4 y enunciar el lenguaje generado.</p>`,
        resp: html`<p>Usá el simulador para el tipo, la justificación y las palabras.</p>`,
        sol: pasos([['Con el simulador', html`<p>Pegá cada conjunto de producciones en «Probalo en el simulador»: calcula el mayor tipo, justifica con las reglas que lo determinan y genera palabras. Con esas palabras se descubre el patrón del lenguaje.</p>${res`Tipo y justificación calculados por el simulador`}`]]) }
    ]
  });

  // ---------------------------------------------------------------------------------------------------- TP 2
  const analyze = d => {
    const Q = d.Q, S = d.S, D = d.f;
    const acc = new Set([d.q0]); let st = [d.q0];
    while (st.length) { const q = st.pop(); S.forEach(c => { const p = D[q + ',' + c]; if (p && !acc.has(p)) { acc.add(p); st.push(p); } }); }
    const incoming = {}; Q.forEach(q => { incoming[q] = 0; });
    Object.entries(D).forEach(([k, p]) => { if (k.split(',')[0] !== p) incoming[p]++; });
    const gen = Q.filter(q => incoming[q] === 0 && S.some(c => D[q + ',' + c]));
    const sink = Q.filter(q => !d.F.includes(q) && S.every(c => D[q + ',' + c] === q));
    const complete = Q.every(q => S.every(c => D[q + ',' + c]));
    const f2 = Object.assign({}, D), Q2 = Q.filter(q => acc.has(q));
    let addedSink = null;
    const missing = []; Q2.forEach(q => S.forEach(c => { if (!f2[q + ',' + c]) missing.push([q, c]); }));
    if (missing.length) { addedSink = 'Z'; Q2.push('Z'); missing.forEach(([q, c]) => { f2[q + ',' + c] = 'Z'; }); S.forEach(c => { f2['Z,' + c] = 'Z'; }); }
    // palabras por búsqueda en anchura sobre el AFD completado
    const accepted = [], rejected = []; let level = [{ w: '', q: d.q0 }];
    for (let len = 0; len <= 5 && (accepted.length < 5 || rejected.length < 3); len++) {
      level.forEach(({ w, q }) => { const isAcc = d.F.includes(q); if (isAcc && accepted.length < 5 && !accepted.some(x => x.length === len)) accepted.push(w); if (!isAcc && rejected.length < 3 && !rejected.some(x => x.length === len)) rejected.push(w); });
      level = level.flatMap(({ w, q }) => S.map(c => ({ w: w + c, q: f2[q + ',' + c] })));
    }
    const trace = w => { let q = d.q0, out = [q + ' ⊢ ' + (w || 'λ')]; let rest = w; for (const c of w) { q = f2[q + ',' + c]; rest = rest.slice(1); out.push(q + ' ' + (rest || 'λ')); } return out.join(' ⊢ ') + (d.F.includes(q) ? '  (acepta)' : '  (rechaza)'); };
    return { acc, inaccessible: Q.filter(q => !acc.has(q)), gen, sink, complete, Q2, f2, addedSink, accepted, rejected, trace, missingCount: missing.length };
  };
  const afdHtml = (d, a) => U.table(['Pregunta', 'Respuesta'], [
    ['Estados generadores (solo salen transiciones)', a.gen.join(', ') || 'ninguno'],
    ['Estados sumideros (no finales que van a sí mismos)', a.sink.join(', ') || 'ninguno'],
    ['¿Es completo?', a.complete ? 'sí' : 'no: faltan ' + a.missingCount + ' transiciones (se envían a un sumidero nuevo Z)'],
    ['¿Es conexo?', a.inaccessible.length ? 'no: ' + a.inaccessible.join(', ') + ' no se alcanza(n) desde ' + d.q0 + ' (se eliminan)' : 'sí']
  ]) + '<p><strong>Tabla del AFD completo y conexo</strong></p>' + U.table([''].concat(d.S), a.Q2.map(q => [(q === d.q0 ? '→ ' : '') + (d.F.includes(q) ? '* ' : '') + q].concat(d.S.map(c => a.f2[q + ',' + c])))) +
    '<p><strong>Palabras aceptadas</strong> (de distinta longitud): ' + a.accepted.map(w => '<code>' + W(w) + '</code>').join(', ') + '</p><p><strong>Palabras rechazadas</strong>: ' + a.rejected.map(w => '<code>' + W(w) + '</code>').join(', ') + '</p>';
  const d18 = { Q: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'], S: ['a', 'b'], q0: 'q0', F: ['q3', 'q6'], f: { 'q0,a': 'q2', 'q0,b': 'q7', 'q1,a': 'q4', 'q2,a': 'q6', 'q2,b': 'q5', 'q3,b': 'q3', 'q4,a': 'q7', 'q4,b': 'q1', 'q5,a': 'q5', 'q5,b': 'q5', 'q6,a': 'q2', 'q7,b': 'q6' } };
  const d27 = { Q: ['A', 'B', 'C', 'D', 'E'], S: ['x', 'y', 'z'], q0: 'A', F: ['A', 'D'], f: { 'A,x': 'B', 'A,y': 'C', 'B,x': 'B', 'B,z': 'D', 'C,y': 'E', 'D,x': 'D', 'D,y': 'B', 'E,x': 'C', 'E,z': 'B' } };
  const a18 = analyze(d18), a27 = analyze(d27);

  // ER → descripción, verificadas
  const er = (s, flags) => new RegExp('^(?:' + s.replace(/\s+/g, '').replace(/λ/g, '(?:)').replace(/\./g, '').replace(/\+/g, '|') + ')$');
  const mod4 = [0, 1, 2, 3].map(v => [v, 'q' + v, 'q' + ((2 * v) % 4), 'q' + ((2 * v + 1) % 4)]);
  const vend = [0, 10, 20, 30, 40].map(s => ['$' + s, [10, 20, 50].map(b => { const t = s + b; return t >= 50 ? '$0 / entrega' : '$' + t + ' / —'; }).join('</td><td>')]);
  const g22 = {
    a: ['empiezan con «x» y terminan con «y»', 'S → xA\nA → xA | yA | y'],
    b: ['tienen al menos dos «x»', 'S → yS | xA\nA → yA | xB\nB → xB | yB | λ'],
    c: ['tienen una cantidad impar de «y»', 'S → xS | yA\nA → xA | yS | λ'],
    d: ['no tienen tres «x» consecutivas', 'S → yS | xA | λ\nA → yS | xB | λ\nB → yS | λ'],
    e: ['xⁿyᵐzᵖ con n par, m ≤ 2, p ≥ 1', 'S → xxS | yV | zW\nV → yX | zW\nX → zW\nW → zW | λ'],
    f: ['xⁿyᵐ con n, m ≥ 1', 'S → xS | xA\nA → yA | y']
  };

  NEW.tp({
    id: 'tp2', n: 2, sec: 'automatas', title: 'Gramáticas regulares y autómatas finitos',
    sub: 'Gramáticas regulares, expresiones regulares, MEF, análisis de un AFD y comprobación con simulador.',
    lecciones: ['r0', 'r1', 'm1', 'a1', 'a2'],
    problemas: [
      { titulo: '2.2 · Gramáticas regulares', lab: 'gramatica',
        enun: html`<p>Encontrar gramáticas regulares (a la derecha o a la izquierda) que generen los lenguajes indicados sobre Σ = {x, y}, es decir, todas las palabras que: a) empiezan con «x» y terminan con «y» · b) tienen al menos dos «x» · c) tienen una cantidad impar de «y» · d) no tienen tres «x» consecutivas · e) L = {xⁿyᵐzᵖ / n par, m ≤ 2, p ≥ 1} · f) L = {xⁿyᵐ / n, m ≥ 1}.</p>`,
        resp: html`<p>Ver las gramáticas de la resolución.</p>`,
        sol: pasos(Object.entries(g22).map(([k, v]) => [k + ') ' + v[0], html`${U.pre(v[1])}${U.ver('Verificado con el simulador: genera exactamente ese lenguaje (todas las palabras hasta longitud 10).')}`]).concat([['Control', html`<p>Todas son regulares por derecha: cada regla tiene terminales seguidos de a lo sumo un no terminal. Cada no terminal «recuerda» lo que ya se leyó (cuántas «x», si ya apareció una «y», etc.).</p>`]])) },
      { titulo: '1.3 y 2.3 · Expresiones regulares para lenguajes dados',
        enun: html`<p>Sobre Σ = {a, b}: L = {todas las palabras de longitud impar} y L = {todas las palabras cuya tercera letra sea «a»}. Sobre Σ = {x, y}: 1) palabras con exactamente tres «y» · 2) palabras de longitud par que comienzan con «x» · 3) palabras sin «y» consecutivas.</p>`,
        resp: html`<p>(a+b).((a+b).(a+b))* · (a+b).(a+b).a.(a+b)* · x*.y.x*.y.x*.y.x* · x.(x+y).((x+y).(x+y))* · (x+y.x)*.(y+λ)</p>`,
        lab: 'er',
        sol: pasos([
          ['Longitud impar', html`<p>Una letra y luego pares de letras: <strong>(a+b).((a+b).(a+b))*</strong>.</p>`],
          ['Tercera letra «a»', html`<p>Dos letras cualesquiera, una «a» y el resto libre: <strong>(a+b).(a+b).a.(a+b)*</strong>.</p>`],
          ['Exactamente tres «y»', html`<p>Tres «y» separadas por bloques de «x»: <strong>x*.y.x*.y.x*.y.x*</strong>.</p>`],
          ['Longitud par que comienza con «x»', html`<p><strong>x.(x+y).((x+y).(x+y))*</strong>: la x inicial, una letra más (par) y luego pares.</p>`],
          ['Sin «y» consecutivas', html`<p>Cada «y» va seguida de «x» salvo la última: <strong>(x+y.x)*.(y+λ)</strong>.</p>${U.ver('Verificado con el simulador: las cinco expresiones aceptan exactamente esos lenguajes (todas las palabras hasta longitud 9).')}`]
        ]) },
      { titulo: '1.4 y 2.4 · Describir en palabras el lenguaje de una ER', lab: 'er',
        enun: html`<p>Describir el lenguaje asociado a cada ER: a.(a+b)*.a + b.(b+a)*.b · (a*.b.a*.b.a*)* · (x + y.x + y.x.x)* · (x.(x+y))* · (y + x.y*.x)*.x.y*</p>`,
        resp: html`<p>Empiezan y terminan con la misma letra (≥ 2) · λ y cantidad par y positiva de b · toda y va seguida de x · longitud par con x en las posiciones impares · cantidad impar de x.</p>`,
        sol: pasos([
          ['a.(a+b)*.a + b.(b+a)*.b', html`<p>Palabras de longitud al menos 2 que empiezan y terminan con la misma letra.</p>`],
          ['(a*.b.a*.b.a*)*', html`<p>Cada bloque tiene exactamente dos «b» y puede haber cualquier cantidad de «a» entre ellas, así que el lenguaje es λ más las palabras con una cantidad par y <em>positiva</em> de «b» (por ejemplo, «aa» no pertenece, porque no tiene ninguna «b»).</p>`],
          ['(x + y.x + y.x.x)*', html`<p>Los bloques son x, yx e yxx: toda «y» va seguida de al menos una «x». Son las palabras sin «yy» que no terminan en «y».</p>`],
          ['(x.(x+y))*', html`<p>Cada bloque es una x y una letra cualquiera: longitud par, con «x» en las posiciones 1, 3, 5, …</p>`],
          ['(y + x.y*.x)*.x.y*', html`<p>Los bloques de la estrella tienen cero o dos «x»; el final aporta una más: cantidad impar de «x», con cualquier cantidad de «y».</p>${U.ver('Verificado con el simulador: cada descripción coincide con la ER en todas las palabras hasta longitud 9.')}`]
        ]) },
      { titulo: '1.6 · MEF que calcula el módulo 4 de la secuencia parcial', lab: 'afd',
        enun: html`<p>Diseñar una MEF, con criterio de Mealy o de Moore, que reciba una secuencia de dígitos binarios y produzca como salida el módulo 4 de la secuencia parcial leída. Convertirla al otro criterio.</p>`,
        resp: html`<p>Moore con 4 estados q0 a q3, salida igual al índice; δ(qᵥ, b) = q₍₂ᵥ₊b₎ mód 4.</p>`,
        sol: pasos([
          ['Idea', html`<p>Al leer un bit b, el número parcial pasa de v a 2v + b. Para el módulo 4 alcanza con recordar v mód 4: cuatro estados.</p>`],
          ['MEF de Moore', html`${U.table(['Estado (salida)', 'lee 0', 'lee 1'], mod4.map(r => [r[1] + ' (salida ' + r[0] + ')', r[2], r[3]]))}`],
          ['Conversión a Mealy', html`<p>En Mealy la salida se asocia a la transición: es la salida del estado destino. La tabla de transiciones es la misma y en cada celda se agrega, como salida, el índice del estado al que se llega (por ejemplo, de q1 leyendo 1 se va a q3 y se escribe 3). La salida aparece un paso antes que en Moore.</p>${res`Moore y Mealy de 4 estados`}`]
        ]) },
      { titulo: '1.7 · MEF de una máquina expendedora',
        enun: html`<p>Diseñar una MEF que modele una máquina expendedora de un solo producto que se entrega al depositar $50 por una ranura que acepta billetes de $10, $20 y $50. El producto se entrega automáticamente al llegar al importe requerido y no se entrega vuelto.</p>`,
        resp: html`<p>Mealy con estados $0, $10, $20, $30 y $40 (importe acumulado); al llegar a $50 o más entrega y vuelve a $0.</p>`,
        sol: pasos([
          ['Estados y entradas', html`<p>El estado es el importe acumulado (0, 10, 20, 30, 40). Las entradas son los billetes 10, 20 y 50.</p>`],
          ['Tabla de transición y salida (Mealy)', html`<table class="pt"><thead><tr><th>Estado</th><th>$10</th><th>$20</th><th>$50</th></tr></thead><tbody>${vend.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('')}</tbody></table><p>Cada celda es «estado siguiente / salida». Como no hay vuelto, un billete que supera el importe también entrega el producto.</p>`],
          ['Conversión a Moore', html`<p>Hay que separar el estado «entrega» del estado inicial: se agrega un estado E con salida «entrega» al que se llega cuando se completa el importe, y desde E se vuelve a $0 (o se trata E como el nuevo $0 con salida entrega).</p>${res`MEF de 5 estados (Mealy) o 6 estados (Moore)`}`]
        ]) },
      { titulo: '1.8 · Análisis de un AFD: generadores, sumideros, completo y conexo', lab: 'afd',
        enun: html`<p>Dado el AFD con Q = {q0, …, q7}, Σ = {a, b}, F = {q3, q6} y f(q0,a) = q2, f(q0,b) = q7, f(q1,a) = q4, f(q2,a) = q6, f(q2,b) = q5, f(q3,b) = q3, f(q4,a) = q7, f(q4,b) = q1, f(q5,a) = q5, f(q5,b) = q5, f(q6,a) = q2, f(q7,b) = q6: identificar estados generadores y sumideros, indicar si es completo y conexo y, si no, completarlo y hacerlo conexo. Obtener las secuencias de configuración de tres palabras aceptadas y tres rechazadas.</p>`,
        resp: html`<p>Generadores: ${a18.gen.join(', ')}. Sumideros: ${a18.sink.join(', ') || 'ninguno'}. No es completo; no es conexo (${a18.inaccessible.join(', ')}).</p>`,
        sol: pasos([
          ['Análisis', html`${afdHtml(d18, a18)}`],
          ['Secuencias de configuración', html`<p>Notación: estado y lo que falta leer.</p>${a18.accepted.slice(0, 3).map(w => '<p><code>' + a18.trace(w) + '</code></p>').join('')}${a18.rejected.slice(0, 3).map(w => '<p><code>' + a18.trace(w) + '</code></p>').join('')}${res`Completar enviando lo que falta a un sumidero y eliminar los estados inaccesibles`}`]
        ]) },
      { titulo: '2.6 a) · MEF que detecta «xyx»', lab: 'afd', labArg: 'xyx',
        enun: html`<p>Diseñar, con criterio de Mealy o de Moore, una MEF que reciba una secuencia sobre Σ = {x, y} y detecte las subcadenas «xyx». Convertirla al otro criterio.</p>`,
        resp: html`<p>Mealy: 3 estados (q0, q1, q2) que recuerdan el prefijo leído; la salida es 1 al completar «xyx».</p>`,
        sol: pasos([
          ['Estados', html`<p>q0: nada útil · q1: acabo de leer x · q2: leí xy. La detección ocurre en la transición q2 –x→ q1.</p>`],
          ['Mealy', html`${U.table(['Estado', 'lee x', 'lee y'], [['q0', 'q1 / 0', 'q0 / 0'], ['q1', 'q1 / 0', 'q2 / 0'], ['q2', 'q1 / 1', 'q0 / 0']])}<p>Se superponen las ocurrencias: la x final de «xyx» puede ser la primera de otra.</p>`],
          ['Moore', html`<p>En Moore se necesita un estado más, q3 (leí xyx), con salida 1: q2 –x→ q3, q3 –x→ q1, q3 –y→ q2. Es el autómata del simulador, donde q3 es el estado que «detecta».</p>${res`Mealy: 3 estados · Moore: 4 estados`}`]
        ]) },
      { titulo: '2.7 · Análisis de un AFD', lab: 'afd',
        enun: html`<p>Dado el AFD con Q = {A, B, C, D, E}, Σ = {x, y, z}, q₀ = A, F = {A, D} y f(A,x) = B, f(A,y) = C, f(B,x) = B, f(B,z) = D, f(C,y) = E, f(D,x) = D, f(D,y) = B, f(E,x) = C, f(E,z) = B: identificar estados generadores y sumideros, indicar si es completo y conexo, completarlo y hacerlo conexo. Encontrar cinco palabras aceptadas de diferente longitud y tres rechazadas.</p>`,
        resp: html`<p>Generadores: ${a27.gen.join(', ') || 'ninguno'}. Sumideros: ${a27.sink.join(', ') || 'ninguno'}. ${a27.complete ? 'Es completo' : 'No es completo'}; ${a27.inaccessible.length ? 'no es conexo' : 'es conexo'}.</p>`,
        sol: pasos([['Análisis', html`${afdHtml(d27, a27)}${res`AFD completo y conexo obtenido`}`]]) }
    ]
  });
})();
