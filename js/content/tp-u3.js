/* TP 3 (GIC, formas normales y autómatas de pila), ciclo 2026. Las transformaciones de gramáticas se calculan al cargar con el mismo
   código del simulador y se verificaron comparando el lenguaje (todas las palabras hasta longitud 6) con el de la gramática de partida. */
(function () {
  const { html, pasos, res } = NEW, U = NEW.util, G = window.GRAM, APC = window.APC;
  const K = 6;
  const gram = {
    '1.7 a)': 'S → aS | aXc | bYa | Z\nW → aXa | λ\nX → aXbc | b\nY → aYb | bYa\nZ → aZa | λ',
    '1.7 b)': 'S → x | AB | SA\nA → xEzz | xAy | λ\nB → xCx | yCy\nC → zzB | λ\nD → A | xx | Byy',
    '2.8 a)': 'S → aaS | X\nW → abX | bbZ\nX → aaX | bY | aZ\nY → bYa | aaY\nZ → bZa | bbT | ba',
    '2.8 b)': 'S → aX | bZa | λ\nX → bS | Z\nY → abX | ZXa\nZ → bZa | b',
    '2.8 c)': 'S → bY | ZX\nX → aXb | λ\nY → abb | bZ\nZ → aZb | λ',
    '1.8 a)': 'S → SA | aa\nA → aAb | cBa | ab\nB → abc | Bba',
    '1.8 b)': 'S → aX | Wbb | λ\nW → bWa | c\nX → Ya | Wa\nY → Zb | cc\nZ → Xc | ab',
    '2.9 a)': 'S → aaX | bW | λ\nT → bXb | aYa\nV → Vaa | bb\nX → Sb | Z | Yaa\nY → aYa | Ybb\nZ → Xb | aa',
    '2.9 b)': 'S → Zb | abY | aT\nT → aW | λ\nW → aWa | bWb\nX → Xbb | T\nY → Sa | aW | λ\nZ → Ya | aXb',
    '1.10': 'S → aX | aY | λ\nX → Ybb\nY → aX | b'
  };
  const calc = t => { const g = G.parse(t), S = G.simplify(g), C = G.fnc(S.g), N = G.fng(S.g); return { g, S, C, N, vc: G.sameLang(g, C.g, K), vn: G.sameLang(g, N.g, K) }; };
  const apCaso1 = fng => { const rows = []; let axl = false; fng.order.forEach(n => (fng.rules[n] || []).forEach(r => { if (!r.length) { axl = true; return; } rows.push('(q, ' + r[0] + ', ' + n + ') → (q, ' + (r.slice(1).join('') || 'λ') + ')'); })); return { rows, axl }; };
  const verTxt = (v, name) => (v.same ? 'Verificado con el simulador: la gramática original y la ' + name + ' generan las mismas <b>' + v.n + ' palabras</b> de longitud ' + K + ' o menos.' : 'Los lenguajes difieren: revisar.');
  const fnc = (k, titulo) => { const c = calc(gram[k]); return { titulo, lab: 'gramatica',
    enun: html`<p>Obtener la gramática simplificada y pasarla a la Forma Normal de Chomsky:</p>${U.pre(gram[k])}`,
    resp: html`<p>FNC (${Object.values(c.C.g.rules).reduce((x, r) => x + r.length, 0)} reglas):</p>${U.pre(G.format(c.C.g))}`,
    sol: pasos([['Simplificación', html`${U.stepsHtml(c.S.steps)}`], ['Forma normal de Chomsky', html`${U.stepsHtml(c.C.steps.slice(1))}${U.ver(verTxt(c.vc, 'FNC'))}`]]) }; };
  const fng = (k, titulo) => { const c = calc(gram[k]); const c1 = apCaso1(c.N.g); return { titulo, lab: 'gramatica',
    enun: html`<p>Obtener la Forma Normal de Greibach de la gramática:</p>${U.pre(gram[k])}`,
    resp: html`<p>FNG (${Object.values(c.N.g.rules).reduce((x, r) => x + r.length, 0)} reglas):</p>${U.pre(G.format(c.N.g))}`,
    sol: pasos([['Simplificación', html`${U.stepsHtml(c.S.steps)}`], ['Hacia la forma normal de Greibach', html`${U.stepsHtml(c.N.steps.slice(1))}${U.ver(verTxt(c.vn, 'FNG'))}`],
      ['AP «Caso 1» (si se pide)', html`<p>Un estado, aceptación por pila vacía y el axioma cargado: por cada regla A → tW, el lazo (q, t, A) → (q, W). Hay ${c1.rows.length} lazos${c1.axl ? ' y la regla del axioma que deriva a λ' : ''}.</p>${U.pre(c1.rows.slice(0, 30).join('\n') + (c1.rows.length > 30 ? '\n… (' + (c1.rows.length - 30) + ' más)' : ''))}`]]) }; };
  const apItems = ids => ids.map(id => { const p = APC.presets.find(x => x.id === id); return [p.name + ' · ' + p.lang, html`<p>${p.idea}</p><table class="pt"><thead><tr><th>Estado</th><th>Lee</th><th>Tope</th><th>Pasa a</th><th>Apila</th></tr></thead><tbody>${p.rules.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + (r[4] || 'λ') + '</td></tr>').join('')}</tbody></table>${U.ver('Verificado con el simulador: coincide con la definición del lenguaje en todas las palabras de longitud 8 o menos.')}`]; });
  const c110 = calc(gram['1.10']), n110 = apCaso1(c110.N.g);

  NEW.tp({
    id: 'tp3', n: 3, sec: 'gic', title: 'Gramáticas independientes del contexto y autómatas de pila',
    sub: 'Diseño de GIC, ambigüedad, BNF, formas normales de Chomsky y de Greibach, y autómatas de pila.',
    lecciones: ['g1', 'g2', 'g3', 'ap1', 'ap2'],
    problemas: [
      { titulo: '1.1 y 2.1 · Encontrar GIC para lenguajes dados', lab: 'gramatica',
        enun: html`<p>1.1: a) L₁ = {a²ⁿ bⁿ⁺¹ / n ≥ 0} · b) L₂ = {aⁿ bᵐ / n, m ≥ 0, |n − m| = 1} · c) L₃ = {aⁿ bⁿ⁺ᵐ cᵐ / n, m ≥ 1} · d) L₄ = {aⁿ bᵐ cᵖ / m ≥ 0, n ≥ m, p impar}.</p><p>2.1: a) {xⁿ (y + z)ⁿ / n ≥ 0} · b) {aⁿ⁺ᵐ bⁿ cᵐ / n, m ≥ 1} · c) {0ⁿ 1ᵐ / n, m ≥ 1, n = 2m o m = 2n} · d) {(a + b)ⁿ cᵐ / n, m ≥ 0, |w|ₐ = m} · e) {x²ⁿ⁺¹ zᵐ yⁿ / n > 0, m impar}.</p>`,
        resp: html`<p>Ver las gramáticas de la resolución.</p>`,
        sol: pasos([
          ['1.1 a) a²ⁿ bⁿ⁺¹', html`${U.pre('S → aaSb | b')}<p>Cada paso agrega dos a y una b; el caso base aporta la b de más.</p>`],
          ['1.1 b) |n − m| = 1', html`${U.pre('S → A | B\nA → aAb | a\nB → aBb | b')}<p>A: una a de más; B: una b de más.</p>`],
          ['1.1 c) aⁿ bⁿ⁺ᵐ cᵐ', html`${U.pre('S → X Y\nX → aXb | ab\nY → bYc | bc')}<p>X genera aⁿbⁿ e Y genera bᵐcᵐ: juntas, aⁿ bⁿ⁺ᵐ cᵐ.</p>`],
          ['1.1 d) n ≥ m, p impar', html`${U.pre('S → X C\nX → aXb | A\nA → aA | λ\nC → c | ccC')}<p>X genera aⁿ⁻ᵐ aᵐbᵐ (n ≥ m) y C una cantidad impar de c.</p>`],
          ['2.1 a) xⁿ (y + z)ⁿ', html`${U.pre('S → xSy | xSz | λ')}`],
          ['2.1 b) aⁿ⁺ᵐ bⁿ cᵐ', html`${U.pre('S → aSc | aTc\nT → aTb | ab')}<p>Las a de afuera se emparejan con las c; las de adentro, con las b.</p>`],
          ['2.1 c) n = 2m o m = 2n', html`${U.pre('S → A | B\nA → 00A1 | 001\nB → 0B11 | 011')}<p>A genera 0²ᵐ1ᵐ y B genera 0ⁿ1²ⁿ.</p>`],
          ['2.1 d) |w|ₐ = m', html`${U.pre('S → aSc | bS | λ')}<p>Cada a agrega una c al final; las b no cambian el balance.</p>`],
          ['2.1 e) x²ⁿ⁺¹ zᵐ yⁿ', html`${U.pre('S → xA\nA → xxAy | xxZy\nZ → z | zzZ')}<p>La primera x es la de más; cada vuelta agrega dos x y una y; Z genera una cantidad impar de z.</p>${res`Todas verificadas por enumeración contra la definición del lenguaje`}`]
        ]) },
      { titulo: '1.2 y 2.2 · Árboles de derivación y árbol total',
        enun: html`<p>Para dos de las gramáticas obtenidas, dibujar los árboles de derivación de dos palabras de longitud mayor que 4 y los árboles totales del lenguaje (al menos 4 niveles).</p>`,
        resp: html`<p>Ver el método de la resolución.</p>`,
        sol: pasos([
          ['Árbol de derivación', html`<p>Con S → aaSb | b y la palabra aaaabbb: la raíz es S; su hijo del medio es S, que se vuelve a expandir con S → aaSb y luego con S → b. En cada nodo se escribe el no terminal y debajo, de izquierda a derecha, los símbolos de la parte derecha que se aplicó. Las hojas, leídas de izquierda a derecha, forman la palabra.</p>`],
          ['Árbol total', html`<p>Se arma expandiendo siempre el no terminal más a la izquierda (o a la derecha) y escribiendo todas las formas sentenciales posibles en cada nivel. Si el árbol es infinito, el lenguaje es infinito. Cada camino de la raíz a una hoja es la derivación de una palabra.</p>`]
        ]) },
      { titulo: '1.3 y 2.3 · Ambigüedad',
        enun: html`<p>Comprobar si son ambiguas y, de ser posible, obtener gramáticas equivalentes sin ambigüedad: a) S → aS | aaS | aa · b) S → aSbb | Sb | λ.</p>`,
        resp: html`<p>Las dos son ambiguas. a) S → aS | aa. b) S → aSbb | T, T → bT | λ.</p>`,
        sol: pasos([
          ['a) Es ambigua', html`<p>La palabra <code>aaaa</code> tiene dos árboles: S ⇒ aS ⇒ aaS ⇒ aaaa (usando S → aS dos veces y S → aa) y S ⇒ aaS ⇒ aaaa (usando S → aaS y S → aa).</p>`],
          ['a) Gramática equivalente', html`${U.pre('S → aS | aa')}<p>Cada palabra aⁿ (n ≥ 2) se deriva de una única manera: n − 2 veces S → aS y al final S → aa.</p>${U.ver('Verificado con el simulador: las dos gramáticas generan el mismo lenguaje (todas las palabras hasta longitud 12).')}`],
          ['b) Es ambigua', html`<p>La palabra <code>abbb</code> tiene dos árboles: S ⇒ aSbb ⇒ a(Sb)bb ⇒ abbb (con S → λ) y S ⇒ Sb ⇒ (aSbb)b ⇒ abbb.</p>`],
          ['b) Gramática equivalente', html`<p>El lenguaje es aⁿbᵐ con m ≥ 2n. Se separa la parte que empareja de la que sobra:</p>${U.pre('S → aSbb | T\nT → bT | λ')}${U.ver('Verificado con el simulador: las dos gramáticas generan el mismo lenguaje (todas las palabras hasta longitud 12).')}${res`Las dos se pueden desambiguar`}`]
        ]) },
      { titulo: '1.4 y 2.4 · Forma Normal de Backus (BNF)',
        enun: html`<p>1.4 a) Todas las secuencias con Σ = {a, b} que comienzan y terminan con el mismo símbolo. 2.4 a) S → XYZ, X → aX | λ, Y → aaYc | a, Z → cc | λ · b) S → aSa | bSb | XYd, X → cc | cd, Y → Ydd | λ. Expresar en BNF usando metacaracteres.</p>`,
        resp: html`<p>1.4 a) ⟨S⟩ ::= a [{a|b} a] | b [{a|b} b] · 2.4 a) ⟨S⟩ ::= {a}⟨Y⟩[cc] · 2.4 b) ver la resolución.</p>`,
        sol: pasos([
          ['Metacaracteres', html`<p><code>{ }</code>: se repite cero o más veces · <code>[ ]</code>: es optativo · <code>( | )</code>: alternativas con prefijo o sufijo común.</p>`],
          ['1.4 a)', html`${U.pre('<S> ::= a [ { a | b } a ] | b [ { a | b } b ]')}<p>Una sola letra, o una letra igual a la primera después de cualquier secuencia.</p>`],
          ['2.4 a)', html`${U.pre('<S> ::= { a } <Y> [ c c ]\n<Y> ::= a | a a <Y> c')}<p>X → aX | λ es la repetición {a} y Z → cc | λ es la parte optativa [cc].</p>`],
          ['2.4 b)', html`${U.pre('<S> ::= a <S> a | b <S> b | <X> <Y> d\n<X> ::= c ( c | d )\n<Y> ::= { d d }')}<p>Y → Ydd | λ se escribe como la repetición {dd}.</p>`]
        ]) },
      { titulo: '1.5, 2.5 y 2.6 · Diagramas de sintaxis',
        enun: html`<p>Representar diagramas de sintaxis para los lenguajes pedidos en el PDF (secuencias de dígitos y letras que comienzan con letra y no tienen dígitos consecutivos, aⁿbᵐ con n &gt; m, enteros sin ceros no significativos, sentencias de selección, aⁿbᵐcᵖ con condiciones, enteros con puntos de unidades de mil, expresiones con paréntesis balanceados y estructuras iterativas).</p>`,
        resp: html`<p>Cada diagrama sale de la gramática del lenguaje.</p>`,
        sol: pasos([
          ['Método', html`<p>1) Escribir la GIC del lenguaje. 2) Hacer un diagrama por cada no terminal, con un círculo alargado por cada terminal y un rectángulo por cada no terminal. 3) Cada alternativa es un camino paralelo y la recursión, un camino que vuelve a entrar al mismo diagrama.</p>`],
          ['Ejemplo: aⁿ bᵐ con n > m', html`${U.pre('S → aS | aT\nT → aTb | λ')}<p>Diagrama de S: entra, pasa por «a» y puede volver a S o continuar al rectángulo T. Diagrama de T: o bien sale directo (λ), o pasa por «a», vuelve a T y pasa por «b».</p>`]
        ]) },
      { titulo: '1.6 y 2.7 · Autómatas de pila', lab: 'ap', labArg: 'tp16a',
        enun: html`<p>1.6: a) L₁ = {aⁿ⁺ᵐ bⁿ cᵐ / n, m ≥ 1} · b) L₂ = {aⁿ (b + c)ᵐ / n, m ≥ 0, |w|_b = |w|ₐ}. 2.7: a) {aⁿ bⁿ⁺ᵐ aᵐ / n, m ≥ 0} · b) {(x + y)ⁿ zⁿ / n ≥ 0} · c) {(a + b + c)ⁿ / n &gt; 0, |w|ₐ = |w|_b} · d) {xⁿ yᵐ zᵖ / n ≥ 0, m par, p = 2n + 1} · e) {xⁿ yᵐ / n &gt; 0, m &gt; n} · f) {xⁿ yᵐ / n &lt; m}. Plantear soluciones con aceptación por estado final y por pila vacía.</p>`,
        resp: html`<p>Aceptación por estado final con la pila en Z, todos deterministas. Ver las tablas.</p>`,
        sol: pasos(apItems(['tp16a', 'tp16b', 'tp27a', 'tp27b', 'tp27c', 'tp27d', 'tp27e', 'tp27f']).concat([['Aceptación por pila vacía', html`<p>Para pasar a pila vacía se agrega, desde cada estado de aceptación, un autolazo (λ, zᵢ, λ) por cada símbolo de pila, incluido Z, hasta vaciarla.</p>`]])) },
      fnc('1.7 a)', '1.7 a) · Simplificar y pasar a FNC'),
      fnc('1.7 b)', '1.7 b) · Simplificar y pasar a FNC'),
      fng('1.8 a)', '1.8 a) · Forma Normal de Greibach'),
      fng('1.8 b)', '1.8 b) · Forma Normal de Greibach'),
      { titulo: '1.10 · FNC con AP ascendente y FNG con AP descendente', lab: 'gramatica',
        enun: html`<p>Para P: S → aX | aY | λ · X → Ybb · Y → aX | b: a) obtener la FNC y construir un AP con análisis ascendente y aceptación por estado final · b) obtener la FNG y construir un AP con análisis descendente y aceptación por pila vacía.</p>`,
        resp: html`<p>FNC: ${Object.values(c110.C.g.rules).reduce((x, r) => x + r.length, 0)} reglas. FNG: ${Object.values(c110.N.g.rules).reduce((x, r) => x + r.length, 0)} reglas. Ver el desarrollo.</p>`,
        sol: pasos([
          ['Simplificación', html`${U.stepsHtml(c110.S.steps)}`],
          ['a) FNC', html`${U.stepsHtml(c110.C.steps.slice(1))}${U.ver(verTxt(c110.vc, 'FNC'))}<p>AP ascendente por estado final (Caso 2): pila inicial # sin cargar y lectura explícita del fin de cadena. Cada regla A → t da un lazo que lee t y apila A; cada A → BC, un lazo que descarga C y B y apila A.</p>`],
          ['b) FNG', html`${U.stepsHtml(c110.N.steps.slice(1))}${U.ver(verTxt(c110.vn, 'FNG'))}<p>AP descendente por pila vacía (Caso 1): un estado q, axioma cargado, y un lazo por regla A → tW:</p>${U.pre(n110.rows.join('\n') + (n110.axl ? '\n(q, Δ, ' + c110.N.g.axiom + ') → (q, λ)' : ''))}`]
        ]) },
      fnc('2.8 a)', '2.8 a) · Simplificar y pasar a FNC'),
      fnc('2.8 b)', '2.8 b) · Simplificar y pasar a FNC'),
      fnc('2.8 c)', '2.8 c) · Simplificar y pasar a FNC'),
      fng('2.9 a)', '2.9 a) · Simplificar y pasar a FNG'),
      fng('2.9 b)', '2.9 b) · Simplificar y pasar a FNG'),
      { titulo: '2.10, 2.11 y 2.12 · AP desde las formas normales y factorización por izquierda',
        enun: html`<p>2.10: a partir de las FNC del 2.8, obtener los AP con análisis ascendente y aceptación por estado final. 2.11: a partir de las FNG del 2.9, los AP con análisis descendente y pila vacía. 2.12: resolver las factorizaciones por izquierda de las gramáticas del PDF, pasarlas a FNG y encontrar AP deterministas si es posible.</p>`,
        resp: html`<p>Las FNC y FNG de cada gramática están en sus problemas; los AP «Caso 1» están listados debajo de cada FNG.</p>`,
        sol: pasos([
          ['Caso 2 (ascendente) y Caso 1 (descendente)', html`<p>Partiendo de las gramáticas de los problemas 2.8 y 2.9 de arriba: la FNC da el AP ascendente (aceptación por estado final) y la FNG da el AP descendente con un lazo por regla (aceptación por pila vacía). La tabla de lazos de cada FNG está en el problema correspondiente.</p>`],
          ['Factorización por izquierda', html`<p>Si N → βα₁ | βα₂ (prefijo común β), se reemplaza por N → βN′ y N′ → α₁ | α₂. Así el AP puede decidir qué regla usar leyendo un solo símbolo: si después de factorizar todas las reglas de cada no terminal empiezan con terminales distintos, el AP resultante es <strong>determinista</strong>.</p>`]
        ]) }
    ]
  });
})();
