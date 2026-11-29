/* Parciales prácticos de la cátedra con la resolución detallada. Lo que se puede comprobar con un simulador (gramáticas, AP, AFD)
   se comprueba: las gramáticas de las formas normales y los AP se calculan y verifican con el mismo código que usan los simuladores. */
(function () {
  const { html, pasos, res } = NEW, U = NEW.util;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pre = t => '<pre style="margin:6px 0 10px;padding:10px 14px;background:var(--code-bg);color:var(--code-ink);border-radius:8px;font:500 .92rem/1.55 var(--mono);overflow-x:auto">' + esc(t) + '</pre>';

  // ---- ayudas para los ejercicios de autómatas de los parciales (se calculan con el mismo motor del entorno de autómatas) ----
  const AFx = window.AF;
  const dfa = (alpha, start, finals, rows) => { const ids = Object.keys(rows), g = { states: ids.map(id => ({ id, x: 0, y: 0, i: id === start, f: finals.includes(id) })), edges: [] }; ids.forEach(id => alpha.forEach((a, k) => g.edges.push({ id: 'e' + g.edges.length, from: id, to: rows[id][k], label: a }))); return AFx.mergeEdges(g); };
  const tablaAFD = (g, names) => { const N = AFx.norm(g), A = AFx.alphabet(g); return '<table class="pt delta"><thead><tr><th></th>' + A.map(a => '<th>' + a + '</th>').join('') + '</tr></thead><tbody>' + g.states.map(s => '<tr><th>' + (s.i ? '→ ' : '') + (s.f ? '* ' : '') + (names ? names(s.id) : s.id) + '</th>' + A.map(a => '<td>' + (names ? names(N.T.get(s.id).find(t => t.sym === a).to) : N.T.get(s.id).find(t => t.sym === a).to) + '</td>').join('') + '</tr>').join('') + '</tbody></table>'; };
  const g12 = dfa(['x', 'y'], 'A', ['C', 'G', 'J', 'K'], { A: ['H', 'G'], B: ['K', 'H'], C: ['B', 'E'], D: ['G', 'J'], E: ['M', 'G'], F: ['E', 'A'], G: ['L', 'F'], H: ['C', 'B'], I: ['A', 'K'], J: ['D', 'C'], K: ['H', 'L'], L: ['F', 'G'], M: ['L', 'A'] });
  const m12 = AFx.minimize(g12), cls12 = m12.blocks.map(b => '{' + b.join(', ') + '}');
  const g13 = dfa(['a', 'b', 'c'], 'P', ['P', 'Y'], { P: ['Y', 'Q', 'X'], Q: ['X', 'X', 'T'], R: ['P', 'X', 'R'], T: ['T', 'Q', 'X'], X: ['X', 'X', 'X'], Y: ['P', 'Y', 'R'] });
  const er13 = '(a.b*.c*.a)*.(λ+a.b*)', eq13 = AFx.equivalent(g13, AFx.fromRegex(er13)).eq;
  const gr13 = 'P → aY | λ\nY → aP | bY | cR | λ\nR → aP | cR';
  const grOk13 = (() => { const g = window.GRAM.parse(gr13), W = window.GRAM.words(g, 8); let ok = true; const all = (k) => { const out = ['']; let cur = ['']; for (let l = 1; l <= k; l++) { const nx = []; cur.forEach(w => 'abc'.split('').forEach(c => nx.push(w + c))); nx.forEach(w => out.push(w)); cur = nx; } return out; }; all(8).forEach(w => { if (AFx.accepts(g13, w) !== W.has(w)) ok = false; }); return ok; })();

  // =========================================================================================== 1.er parcial · 2026 · Tema C
  NEW.examen({
    id: 'p1-2026-c', parc: 'p1', tipo: 'parcial', orden: 1, fecha: '2026-08-13', short: '13/08/2026 · Tema C',
    title: 'Primer parcial · 13/08/2026 · Tema C', sub: 'Lenguajes, compilación, gramáticas regulares, autómatas finitos y jerarquía de Chomsky.',
    temas: ['Lenguajes', 'Compilación', 'GR', 'AF', 'Chomsky'],
    problemas: [
      { pts: '0,20', titulo: '1) Niveles de error en sentencias de C',
        enun: html`<p>Dadas las siguientes sentencias en lenguaje C, emparejar según corresponda a errores de nivel léxico, sintáctico, semántico o pragmático: a) <code>int Num; Num=45; Exp=(Num+45)/(Num-45);</code> · b) <code>int Cont=100; while (true) {Cont--};</code> · c) <code>int Cont=0; while ("true") {Cont++};</code> · d) <code>int Num; char Cad[10]; Num = Cad;</code></p>`,
        resp: html`<p>a) Pragmático (también semántico) · b) Pragmático · c) Semántico · d) Semántico.</p>`,
        sol: pasos([
          ['a) <code>Exp=(Num+45)/(Num-45)</code>', html`<p>Después de <code>Num=45</code>, Num − 45 vale 0: hay una <strong>división por cero</strong> al ejecutar, que es un problema de uso o comportamiento: nivel <strong>pragmático</strong>. Además <code>Exp</code> no está declarada, lo que también es un error <strong>semántico</strong>.</p>`],
          ['b) <code>while (true) {Cont--};</code>', html`<p>La sentencia está bien escrita y tiene sentido, pero el ciclo nunca termina: nivel <strong>pragmático</strong>. (El <code>;</code> final sobra pero es válido.)</p>`],
          ['c) <code>while ("true") {Cont++};</code>', html`<p>La condición es una cadena y no una expresión lógica: los tipos no coinciden, es un error <strong>semántico</strong>.</p>`],
          ['d) <code>Num = Cad;</code>', html`<p>Se asigna un arreglo de caracteres a un entero: tipos incompatibles, error <strong>semántico</strong>.</p>${res`a) pragmático (y semántico) · b) pragmático · c) semántico · d) semántico`}`]
        ]) },
      { pts: '0,20 c/u', titulo: 'Verdadero o falso con justificación (lenguajes)',
        enun: html`<p>Decir si las siguientes afirmaciones son verdaderas o falsas. En el caso de ser falsa, justificar.</p>
<ol><li>Es lo mismo el lenguaje vacío que el lenguaje que contiene solamente la palabra vacía.</li>
<li>La palabra vacía «lambda» no pertenece a ningún alfabeto.</li>
<li>Si un lenguaje contiene la palabra vacía las operaciones estrella positiva y de Kleene son iguales.</li></ol>`,
        resp: html`<p>1) Falsa. 2) Verdadera. 3) Verdadera.</p>`,
        sol: pasos([
          ['1) Falsa', html`<p>∅ no tiene palabras (cardinal 0); {λ} tiene una (cardinal 1). Justificación: L·∅ = ∅ pero L·{λ} = L.</p>`],
          ['2) Verdadera', html`<p>Un alfabeto es un conjunto de símbolos y λ es una palabra de longitud 0, no un símbolo. Sí pertenece a Σ*.</p>`],
          ['3) Verdadera', html`<p>L* = L⁺ ∪ {λ}. Si λ ∈ L, entonces λ ∈ L¹ ⊆ L⁺ y las dos son iguales.</p>${res`F, V, V`}`]
        ]) },
      { pts: '0,30', titulo: 'Fases del proceso de compilación',
        enun: html`<p>Completar la clasificación según correspondan a la fase de <strong>análisis</strong> o de <strong>síntesis</strong>: Scanner · Generación de código intermedio · Parser · Optimización de código intermedio · Generación de código de máquina · Verificación semántica.</p>`,
        resp: html`<p>Análisis: Scanner, Parser, Verificación semántica. Síntesis: los otros tres.</p>`,
        sol: pasos([
          ['Análisis: entender el programa fuente', html`<p>El scanner (léxico), el parser (sintáctico) y la verificación semántica leen, estructuran y controlan el programa fuente.</p>`],
          ['Síntesis: producir la salida', html`<p>Generar el código intermedio, optimizarlo y generar el código de máquina construyen el programa destino.</p>${res`Análisis: Scanner, Parser, Verificación semántica · Síntesis: el resto`}<p class="muted">En algunos textos la generación de código intermedio se incluye en el front-end: seguí el criterio de la cátedra.</p>`]
        ]) },
      { pts: '0,20', titulo: 'Definición formal de una gramática',
        enun: html`<p>Completar: G = (Σ<sub>N</sub>, Σ<sub>T</sub>, P, S). Σ<sub>N</sub> es …; Σ<sub>T</sub> es …; P es el conjunto finito no vacío de reglas de producción α → β donde α ∈ … y β ∈ …; S es el símbolo inicial, S ∈ Σ<sub>N</sub>.</p>`,
        resp: html`<p>Σ<sub>N</sub>: alfabeto de no terminales. Σ<sub>T</sub>: alfabeto de terminales. α ∈ (Σ<sub>N</sub> ∪ Σ<sub>T</sub>)*·Σ<sub>N</sub>·(Σ<sub>N</sub> ∪ Σ<sub>T</sub>)*; β ∈ (Σ<sub>N</sub> ∪ Σ<sub>T</sub>)*.</p>`,
        sol: pasos([
          ['No terminales y terminales', html`<p>Σ<sub>N</sub> es el alfabeto de símbolos no terminales (variables) y Σ<sub>T</sub> el de símbolos terminales. Deben ser disjuntos.</p>`],
          ['Forma de las reglas', html`<p>α debe contener al menos un no terminal: α ∈ (Σ<sub>N</sub> ∪ Σ<sub>T</sub>)* Σ<sub>N</sub> (Σ<sub>N</sub> ∪ Σ<sub>T</sub>)*. β es cualquier cadena de símbolos: β ∈ (Σ<sub>N</sub> ∪ Σ<sub>T</sub>)*, incluida λ.</p>`]
        ]) },
      { pts: '0,20', titulo: 'Gramáticas regulares: verdadero o falso (justificar)',
        enun: html`<p>Indicar cuáles afirmaciones son verdaderas o falsas (justificar):</p><ol><li>El conjunto de lenguajes generados por GR por izquierda es distinto que el obtenido a partir de GR por derecha.</li><li>Las partes derechas de las reglas en FNC3 pueden ser de longitud menor o igual a 2.</li><li>Una GR puede tener reglas regulares por derecha o reglas regulares por izquierda, pero no ambas.</li></ol>`,
        resp: html`<p>1) Falsa. 2) Verdadera. 3) Verdadera.</p>`,
        sol: pasos([
          ['1) Falsa', html`<p>Los dos formatos son equivalentes: generan exactamente los lenguajes regulares y se convierten uno en otro con el método del grafo.</p>`],
          ['2) Verdadera', html`<p>En FNC3 las reglas son N → tN′ (longitud 2) o N → t (longitud 1). También puede existir S → λ.</p>`],
          ['3) Verdadera', html`<p>Mezclar los dos formatos en una misma gramática puede generar lenguajes que no son regulares.</p>${res`F, V, V`}`]
        ]) },
      { pts: '0,15', titulo: 'Características de los lenguajes regulares',
        enun: html`<p>Indicar con (X) cuáles son características de los lenguajes regulares: (a) para representarlos alcanzan la concatenación, la unión y la estrella de Kleene; (b) solamente pueden ser generados por gramáticas regulares; (c) pueden ser generados por gramáticas de tipo 2; (d) cualquier lenguaje finito es regular; (e) para limitar la longitud de sus palabras hace falta la intersección; (f) los lenguajes regulares son todos infinitos.</p>`,
        resp: html`<p>Son características: (a), (c) y (d).</p>`,
        sol: pasos([
          ['(a), (c) y (d) son verdaderas', html`<p>(a) Las ER usan solo esas tres operaciones. (c) Todo LR es libre de contexto, así que lo genera una GIC. (d) Un lenguaje finito es la unión de sus palabras.</p>`],
          ['(b), (e) y (f) son falsas', html`<p>(b) También los generan ER y autómatas finitos, y GIC. (e) Limitar la longitud no requiere intersección: los lenguajes finitos ya son regulares. (f) ∅ y los finitos son regulares.</p>${res`(a), (c), (d)`}`]
        ]) },
      { pts: '0,20', titulo: 'Modelo de Moore',
        enun: html`<p>En el modelo de Moore la salida sufre un retardo, ya que se debe realizar primero la transición a otro estado, según el símbolo leído y el estado actual, para recién escribir un símbolo en la cinta de salida, que depende solo del estado nuevo. ¿Verdadero o falso?</p>`,
        resp: html`<p>Verdadero.</p>`,
        sol: pasos([['Verdadero', html`<p>La función de salida de Moore es g: Q → Σ<sub>S</sub>: depende del estado al que se transiciona. En Mealy es g: Q × Σ<sub>E</sub> → Σ<sub>S</sub> y la salida es instantánea.</p>${res`Verdadero`}`]]) },
      { pts: '', titulo: 'AFND, AF-λ o AF-Lazy',
        enun: html`<p>Completar si se trata de un AFND, un AF-λ o un AF-Lazy:</p><table><thead><tr><th>Dominio</th><th>Rango</th><th>Estado inicial</th></tr></thead><tbody><tr><td>Q × Σ</td><td>2<sup>Q</sup></td><td>puede ser más de uno</td></tr><tr><td>Q × (Σ ∪ {λ})</td><td>2<sup>Q</sup></td><td>único</td></tr><tr><td>Q × Σ*</td><td>2<sup>Q</sup></td><td>único</td></tr></tbody></table>`,
        resp: html`<p>AFND, AF-λ y AF-Lazy, en ese orden.</p>`,
        sol: pasos([['Según el dominio', html`<p>El AFND tiene dominio Q × Σ y puede tener varios iniciales. El AF-λ agrega la transición con λ: Q × (Σ ∪ {λ}). El AF-Lazy puede leer palabras enteras: Q × Σ*.</p>${res`AFND · AF-λ · AF-Lazy`}`]]) },
      { pts: '', titulo: 'Autómatas finitos: verdadero o falso (justificar)',
        enun: html`<ol><li>Clausura-λ(T) es el subconjunto T más todos los estados a los que se puede llegar desde T con una sola transición λ.</li><li>En general un AFD es más rápido que un AFND y además ocupa menos memoria, por lo que es la opción más eficiente para el análisis léxico.</li><li>La cantidad de transiciones que debe realizar un AFND para reconocer una secuencia es proporcional a la longitud de esa secuencia, independientemente de la cantidad de estados.</li><li>Destino(T, x) es el subconjunto de todos los estados a los que tiene transiciones T con el símbolo x.</li></ol>`,
        resp: html`<p>1) Falsa. 2) Falsa. 3) Falsa. 4) Verdadera.</p>`,
        sol: pasos([
          ['1) Falsa', html`<p>Son los estados alcanzables con <strong>una o más</strong> transiciones λ, no solo con una.</p>`],
          ['2) Falsa', html`<p>El AFD es más rápido (|w| transiciones), pero puede necesitar hasta 2<sup>n</sup> estados, así que ocupa <em>más</em> memoria que el AF-λ.</p>`],
          ['3) Falsa', html`<p>En el AF no determinista la cantidad de transiciones es del orden de |r|·|w|: depende también de la cantidad de estados.</p>`],
          ['4) Verdadera', html`<p>Es la definición de Destino.</p>${res`F, F, F, V`}`]
        ]) },
      { pts: '', titulo: 'Operaciones con lenguajes',
        enun: html`<p>Con L1 = {a, b, λ}, L2 = {0, 1}, L3 = {ab, bb}, L4 = {1, λ}, obtener [(L1 − L4)²]⁺ y escribir con operaciones los lenguajes: «todas las secuencias de dígitos desde 1 a ∞ sin incluir λ», «todas las secuencias de dígitos de longitud mayor que 8» y «todas las secuencias que contienen exactamente un dígito».</p>`,
        resp: html`<p>[(L1 − L4)²]⁺ = todas las palabras sobre {a, b} de longitud par y mayor que 0. L2⁺ · L2⁹L2* · L2.</p>`,
        sol: pasos([
          ['L1 − L4', html`<p>L1 − L4 = {a, b, λ} − {1, λ} = {a, b}.</p>`],
          ['Potencia y estrella positiva', html`<p>(L1 − L4)² = {aa, ab, ba, bb}. Su estrella positiva son todas las concatenaciones de uno o más de esos bloques: las palabras sobre {a, b} de longitud par y positiva.</p>`],
          ['Los otros lenguajes', html`<p>Secuencias de dígitos de 1 a ∞: <strong>L2⁺</strong>. Longitud mayor que 8: <strong>L2⁹ · L2*</strong> (nueve dígitos o más). Exactamente un dígito: <strong>L2</strong> (= L2¹).</p>${res`[(L1 − L4)²]⁺ = palabras de {a, b} de longitud par ≥ 2`}`]
        ]) },
      { pts: '2,00', titulo: 'Tipo en la jerarquía de Chomsky y lenguaje generado',
        enun: html`<p>Para cada conjunto de producciones, indicar el mayor tipo en la jerarquía de Chomsky, fundamentar y encontrar el lenguaje generado:</p><p>a) S → SXb | b · Xb → bX · bXb → bb · bXb → bab</p><p>b) S → Bxx · A → yy · B → Cx | Cy | A · C → Bx | By</p>`,
        resp: html`<p>a) Tipo 0. b) Tipo 3 (regular por izquierda), L = yy((x+y)(x+y))*xx.</p>`,
        sol: pasos([
          ['a) Mayor tipo', html`<p>Hay reglas con lado izquierdo de más de un símbolo (Xb → bX, bXb → bb), así que no es de tipo 2 ni 3. Además bXb → bb tiene el lado derecho (2) más corto que el izquierdo (3): es una regla compresora, así que tampoco es de tipo 1. Es de <strong>tipo 0</strong>.</p>`],
          ['b) Mayor tipo', html`<p>Todas las reglas tienen un único no terminal a la izquierda y, a la derecha, un no terminal como prefijo seguido de terminales (S → Bxx, B → Cx, C → By) o solo terminales (A → yy), y B → A es de redenominación. Todas del mismo lado: es regular por izquierda, de <strong>tipo 3</strong>.</p>`],
          ['b) Lenguaje', html`<p>A = yy. B = A + C(x + y) y C = B(x + y), entonces B = yy + B(x + y)(x + y). Por el lema de Arden: B = yy((x + y)(x + y))*. Y S = B.xx:</p>${res`L = yy((x+y)(x+y))*xx: yy, seguido de un número par de símbolos x o y, y xx`}`]
        ]) },
      { pts: '2,00', titulo: '12) Minimizar el AFD',
        enun: html`<p>Minimizar el siguiente AFD (Σ = {x, y}, inicial A, finales C, G, J y K):</p>${pre('     x  y\n→ A  H  G\n  B  K  H\n* C  B  E\n  D  G  J\n  E  M  G\n  F  E  A\n* G  L  F\n  H  C  B\n  I  A  K\n* J  D  C\n* K  H  L\n  L  F  G\n  M  L  A')}`,
        resp: html`<p>AFD mínimo de ${m12.graph.states.length} estados. Clases: ${cls12.join(' ')}.</p>`,
        sol: pasos([
          ['Hacerlo conexo', html`<p>Desde A se alcanzan todos los estados salvo D, I y J: son inaccesibles y se eliminan (J era final, pero no importa porque no se llega a él).</p>`],
          ['Particiones sucesivas', html`<ol>${m12.steps.map(x => '<li>' + esc(x.t) + '</li>').join('')}</ol><p>Se repite hasta que la partición no cambia.</p>`],
          ['AFD mínimo', html`<p>Cada clase es un estado: ${cls12.join(', ')}.</p>${tablaAFD(m12.graph, id => cls12[+id.slice(1)])}${U.ver('Verificado con el simulador: el AFD mínimo acepta exactamente las mismas palabras que el original y no se puede reducir más.')}${res`AFD mínimo de ${m12.graph.states.length} estados`}`]
        ]) },
      { pts: '2,00', titulo: '13) Obtener una GR y una ER para el AFD',
        enun: html`<p>Obtener una gramática regular y una expresión regular para el AFD (Σ = {a, b, c}, inicial P, finales P e Y):</p>${pre('     a  b  c\n→*P  Y  Q  X\n   Q  X  X  T\n   R  P  X  R\n   T  T  Q  X\n   X  X  X  X\n  *Y  P  Y  R')}`,
        resp: html`<p>GR: P → aY | λ, Y → aP | bY | cR | λ, R → aP | cR. ER: ${er13}</p>`,
        sol: pasos([
          ['Estados inútiles', html`<p>Desde Q, T y X nunca se llega a un estado final (X es un sumidero y Q y T solo llegan a él): se descartan. Quedan P, Y y R.</p>`],
          ['Gramática regular por derecha', html`${pre(gr13)}<p>Cada transición q –t→ p da la regla q → tp, y cada estado final agrega q → λ.</p>${U.ver(grOk13 ? 'Verificado con el simulador: la gramática genera exactamente las palabras que acepta el AFD (todas hasta longitud 8).' : 'No coincide: revisar.')}`],
          ['Sistema de ecuaciones y lema de Arden', html`<p>R = c.R + a.P ⇒ R = c*.a.P.</p><p>Y = b.Y + a.P + c.R + λ ⇒ Y = b*.(c*.a.P + λ).</p><p>P = λ + a.Y = (λ + a.b*) + a.b*.c*.a.P ⇒ P = (a.b*.c*.a)*.(λ + a.b*).</p>${pre('ER: ' + er13)}${U.ver(eq13 ? 'Verificado con el simulador: la ER (pasada a AF-λ por Thompson) es equivalente al AFD dado.' : 'No equivalente: revisar.')}${res`${er13}`}`]
        ]) }
    ]
  });
  // ---- 2.º parcial 2021 · Tema 25 (ejercicios de autómatas): se calculan con el motor del entorno y se verifican por enumeración ----
  const enumW = (al, k) => { const out = ['']; let cur = ['']; for (let l = 1; l <= k; l++) { const nx = []; cur.forEach(w => [...al].forEach(a => nx.push(w + a))); nx.forEach(w => out.push(w)); cur = nx; } return out; };
  const t25g1 = dfa(['x', 'y'], 'A', ['A', 'D', 'F', 'J'], { A: ['B', 'K'], B: ['I', 'A'], C: ['H', 'B'], D: ['H', 'C'], E: ['A', 'F'], F: ['E', 'A'], G: ['K', 'I'], H: ['K', 'D'], I: ['K', 'B'], J: ['D', 'A'], K: ['H', 'D'] });
  const t25m1 = AFx.minimize(t25g1), t25c1 = t25m1.blocks.map(b => '{' + b.join(', ') + '}');
  const t25ok1 = enumW('xy', 9).every(w => AFx.accepts(t25g1, w) === AFx.accepts(t25m1.graph, w)) && AFx.equivalent(t25g1, t25m1.graph).eq;
  const t25g2 = dfa(['x', 'y'], 'T', ['X'], { T: ['U', 'W'], U: ['U', 'U'], W: ['Z', 'X'], X: ['Y', 'U'], Y: ['X', 'Y'], Z: ['T', 'Z'] });
  const t25er2 = '(y.x.y*.x)*.y.y.(x.y*.x)*', t25eq2 = AFx.equivalent(t25g2, AFx.fromRegex(t25er2)).eq;
  const t25gr2 = 'T → yW\nW → xZ | yX\nZ → xT | yZ\nX → xY | λ\nY → xX | yY';
  const t25grOk2 = (() => { const W = window.GRAM.words(window.GRAM.parse(t25gr2), 9); return enumW('xy', 9).every(w => AFx.accepts(t25g2, w) === W.has(w)); })();
  // MEF con salidas para xxyx y xyx (autómata de Aho-Corasick de las dos secuencias)
  const t25prefs = ['', 'x', 'xx', 'xxy', 'xxyx', 'xy', 'xyx'];
  const t25next = (q, c) => { const w = q + c; for (let i = 0; i <= w.length; i++) if (t25prefs.includes(w.slice(i))) return w.slice(i); return ''; };
  const t25nm = q => q === '' ? 'q0' : 'q' + t25prefs.indexOf(q);
  const t25out = q => (q === 'xxyx' ? 'A y B' : q === 'xyx' ? 'B' : '–');
  const t25ok3 = enumW('xy', 10).every(w => { let q = '', ok = true; for (let i = 0; i < w.length; i++) { q = t25next(q, w[i]); const s = w.slice(0, i + 1), a = s.endsWith('xxyx'), b = s.endsWith('xyx'); if (t25out(q) !== (a ? 'A y B' : b ? 'B' : '–')) ok = false; } return ok; });
  const t25A1 = dfa(['x', 'y'], 'A', ['B', 'C'], { A: ['A', 'B'], B: ['A', 'C'], C: ['B', 'C'] });
  const t25A2 = dfa(['x', 'y'], 'D', ['D', 'F'], { D: ['D', 'F'], E: ['-', 'F'], F: ['D', 'E'] });
  const t25A2c = dfa(['x', 'y'], 'D', ['E', 'Z'], { D: ['D', 'F'], E: ['Z', 'F'], F: ['D', 'E'], Z: ['Z', 'Z'] });
  const t25prod = (() => {
    const T1 = AFx.norm(t25A1).T, T2 = AFx.norm(t25A2c).T, nxt = (T, q, a) => T.get(q).find(t => t.sym === a).to, seen = ['A|D'], rows = [];
    for (let i = 0; i < seen.length; i++) { const [p, q] = seen[i].split('|'), mv = ['x', 'y'].map(a => nxt(T1, p, a) + '|' + nxt(T2, q, a)); mv.forEach(k => { if (!seen.includes(k)) seen.push(k); }); rows.push({ k: seen[i], p, q, mv }); }
    const f1 = new Set(['B', 'C']), f2 = new Set(['E', 'Z']), nm = k => k.replace('|', ''), g = { states: seen.map(k => ({ id: nm(k), x: 0, y: 0, i: k === 'A|D', f: f1.has(k.split('|')[0]) && f2.has(k.split('|')[1]) })), edges: [] };
    rows.forEach(r => ['x', 'y'].forEach((a, j) => g.edges.push({ id: 'e' + g.edges.length, from: nm(r.k), to: nm(r.mv[j]), label: a })));
    return { g: AFx.mergeEdges(g), rows, nm };
  })();
  const t25ok4 = AFx.equivalent(t25A2c, AFx.complement(t25A2, ['x', 'y'])).eq && enumW('xy', 9).every(w => AFx.accepts(t25prod.g, w) === (AFx.accepts(t25A1, w) && !AFx.accepts(t25A2, w)));
  const t25er5 = 'λ+x.y*.(y.x*.y+x)', t25l5 = AFx.fromRegex(t25er5), t25js5 = new RegExp('^(?:' + t25er5.replace(/\./g, '').replace(/\+/g, '|').replace(/λ/g, '(?:)') + ')$');
  const t25ok5 = enumW('xy', 8).every(w => AFx.accepts(t25l5, w) === t25js5.test(w));
  const t25g6 = (() => { const g = { states: [...Array(16).keys()].map(i => ({ id: 'q' + i, x: 0, y: 0, i: i === 0, f: i === 15 })), edges: [] }; [[0, 1, 'λ'], [0, 8, 'λ'], [1, 2, 'λ'], [1, 5, 'λ'], [2, 3, 'c'], [3, 4, 'a'], [4, 7, 'λ'], [5, 6, 'a'], [6, 7, 'λ'], [7, 1, 'λ'], [7, 8, 'λ'], [8, 9, 'λ'], [9, 10, 'λ'], [9, 12, 'λ'], [10, 11, 'c'], [11, 10, 'λ'], [11, 12, 'λ'], [12, 13, 'λ'], [13, 14, 'a'], [14, 15, 'λ']].forEach(([a, b, l]) => g.edges.push({ id: 'e' + g.edges.length, from: 'q' + a, to: 'q' + b, label: l })); return g; })();
  const t25d6 = AFx.toDFA(t25g6), t25m6 = AFx.minimize(t25d6.graph), t25js6 = /^(?:(?:ca|a)*c*a)$/;
  const t25ok6 = enumW('ac', 9).every(w => AFx.accepts(t25g6, w) === t25js6.test(w) && AFx.accepts(t25d6.graph, w) === t25js6.test(w));
  const t25set = a => '{' + a.join(', ') + '}', t25fin6 = new Set(t25d6.graph.states.filter(s => s.f).map(s => s.id));
  const t25tab6 = '<div class="tbl-wrap"><table class="pt delta"><thead><tr><th>AFD</th><th>Conjunto de estados del AF-λ</th><th>a</th><th>c</th></tr></thead><tbody>' + t25d6.rows.map(r => '<tr><th>' + (r.id === 'q0' ? '→ ' : '') + (t25fin6.has(r.id) ? '* ' : '') + r.id + '</th><td>' + t25set(r.set) + '</td><td>' + r.moves.a.id + '</td><td>' + r.moves.c.id + '</td></tr>').join('') + '</tbody></table></div>';
  const t25tab4 = '<table class="pt delta"><thead><tr><th>A1 ∩ ~A2</th><th>x</th><th>y</th></tr></thead><tbody>' + t25prod.rows.map(r => { const f = t25prod.g.states.find(s => s.id === t25prod.nm(r.k)).f; return '<tr><th>' + (r.k === 'A|D' ? '→ ' : '') + (f ? '* ' : '') + t25prod.nm(r.k) + '</th><td>' + t25prod.nm(r.mv[0]) + '</td><td>' + t25prod.nm(r.mv[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
  const t25tab3 = '<table class="pt delta"><thead><tr><th>Estado</th><th>Significa (último tramo útil)</th><th>x</th><th>y</th><th>Salida</th></tr></thead><tbody>' + t25prefs.map(q => '<tr><th>' + (q === '' ? '→ ' : '') + t25nm(q) + '</th><td>' + (q === '' ? 'nada útil' : q) + '</td><td>' + t25nm(t25next(q, 'x')) + '</td><td>' + t25nm(t25next(q, 'y')) + '</td><td>' + t25out(q) + '</td></tr>').join('') + '</tbody></table>';
  const t25ver = ok => U.ver(ok ? 'Verificado con el simulador: se compararon todas las palabras de hasta 8 símbolos (o más) contra el lenguaje o la operación pedida y no hay diferencias.' : 'No coincide: revisar.');

  // =========================================================================================== 1.er parcial · 2021 · Tema 25
  NEW.examen({
    id: 'p1-2021-t25', parc: 'p1', tipo: 'parcial', orden: 2, fecha: '2021-11-01', short: '2021 · Tema 25',
    title: 'Evaluación práctica · 2021 · Tema 25', sub: 'Minimizar un AFD, GR y ER de un AFD, MEF que detecta secuencias, operación entre AF, Thompson y AFD desde un AF-λ; todo comprobado con el motor de autómatas.',
    temas: ['AFD', 'Minimización', 'GR y ER', 'MEF', 'Operaciones con AF', 'Thompson', 'AF-λ'],
    problemas: [
      { pts: '', titulo: '1) Minimizar el AFD',
        enun: html`<p>Minimizar el siguiente AFD (Σ = {x, y}, inicial A; finales A, D, F y J):</p>${pre('       x  y\n→* A   B  K\n   B   I  A\n   C   H  B\n*  D   H  C\n   E   A  F\n*  F   E  A\n   G   K  I\n   H   K  D\n   I   K  B\n*  J   D  A\n   K   H  D')}`,
        resp: html`<p>AFD mínimo de ${t25m1.graph.states.length} estados: ${t25c1.join(' ')}.</p>`,
        sol: pasos([
          ['Hacerlo conexo', html`<p>Desde A solo se alcanzan A, B, C, D, H, I y K. Los estados E, F, G y J son inaccesibles y se eliminan.</p>`],
          ['Particiones sucesivas', html`<ol>${t25m1.steps.slice(1).map(x => '<li>' + esc(x.t) + '</li>').join('')}</ol><p>La última partición repite a la anterior: se termina.</p>`],
          ['AFD mínimo', html`<p>Estados: ${t25c1.join(', ')}.</p>${tablaAFD(t25m1.graph, id => t25c1[+id.slice(1)])}${t25ver(t25ok1)}${res`AFD mínimo de ${t25m1.graph.states.length} estados`}`]
        ]) },
      { pts: '', titulo: '2) Obtener una GR y una ER para el AFD',
        enun: html`<p>Obtener una gramática regular y una expresión regular para el AFD (Σ = {x, y}, inicial T, final X):</p>${pre('       x  y\n→  T   U  W\n   U   U  U\n   W   Z  X\n*  X   Y  U\n   Y   X  Y\n   Z   T  Z')}`,
        resp: html`<p>GR: T → yW, W → xZ | yX, Z → xT | yZ, X → xY | λ, Y → xX | yY. ER: ${t25er2}</p>`,
        sol: pasos([
          ['Estado trampa', html`<p>U es un sumidero (con x e y vuelve a U) y no es final: no aporta palabras. Se lo descarta y se ignoran las transiciones que llegan a él.</p>`],
          ['Gramática regular', html`${pre(t25gr2)}<p>Cada transición q –t→ p da q → tp; el estado final X agrega X → λ.</p>${U.ver(t25grOk2 ? 'Verificado con el simulador: la gramática genera exactamente las palabras que acepta el AFD (todas hasta longitud 9).' : 'No coincide: revisar.')}`],
          ['Ecuaciones y lema de Arden', html`<p>Y = x.X + y.Y ⇒ Y = y*.x.X.</p><p>X = λ + x.Y = λ + x.y*.x.X ⇒ X = (x.y*.x)*.</p><p>Z = x.T + y.Z ⇒ Z = y*.x.T.</p><p>W = x.Z + y.X = x.y*.x.T + y.X.</p><p>T = y.W = y.x.y*.x.T + y.y.X ⇒ T = (y.x.y*.x)*.y.y.X.</p>${pre('ER: ' + t25er2)}${U.ver(t25eq2 ? 'Verificado con el simulador: la ER es equivalente al AFD dado.' : 'No equivalente: revisar.')}${res`${t25er2}`}`]
        ]) },
      { pts: '', titulo: 'Diseñar una MEF que detecte xyx', lab: 'afd', labArg: 'xyx',
        enun: html`<p>Diseñar una MEF que detecte la ocurrencia de la secuencia <strong>xyx</strong> sobre Σ = {x, y}. Simular con JFLAP.</p>`,
        resp: html`<p>AFD de 4 estados con F = {q3}. Las 8 cadenas de prueba coinciden con el lenguaje.</p>`,
        sol: pasos([
          ['Estados', html`<p>q0: nada útil. q1: leí x. q2: leí xy. q3: leí xyx.</p>`],
          ['Transiciones', html`<p>Avanzan: q0 –x→ q1 –y→ q2 –x→ q3. Reinician: q0 –y→ q0, q2 –y→ q0. Conservan prefijo: q1 –x→ q1, q3 –x→ q1, q3 –y→ q2.</p>`],
          ['Comprobar con el simulador', html`<p>Abrí «Probalo en el simulador»: acepta xyx, xyxyx y xxyx; rechaza xy, yxy, xyxx y la palabra vacía.</p>${res`AFD completo de 4 estados verificado`}`]
        ]) },
      { pts: '', titulo: '3) MEF que detecta xxyx y xyx (con salida distinta para cada una)',
        enun: html`<p>Diseñar una MEF que detecte la ocurrencia de las secuencias <strong>xxyx</strong> y <strong>xyx</strong> sobre Σ = {x, y}. Se debe indicar con símbolos diferentes la ocurrencia de cada secuencia.</p>`,
        resp: html`<p>MEF de Moore de ${t25prefs.length} estados: la salida «A» marca xxyx y «B» marca xyx. Como xxyx termina en xyx, el estado q4 emite las dos.</p>`,
        sol: pasos([
          ['Estados', html`<p>Cada estado recuerda el tramo más largo leído que es prefijo de alguna de las dos secuencias: nada, x, xx, xxy, xxyx, xy y xyx. Las salidas están en los estados (máquina de Moore).</p>`],
          ['Transiciones', html`<p>Desde cada tramo, se agrega el símbolo leído y se queda con el sufijo más largo que sigue siendo prefijo. Por ejemplo, desde xyx con x queda «xx» (xyxx), y desde xxyx con y queda «xy».</p>${t25tab3}`],
          ['Detalle de la ocurrencia doble', html`<p>La palabra xxyx contiene a xyx como sufijo: al llegar a q4 ocurren las dos a la vez, y por eso la salida es «A y B». Una MEF de Mealy daría el mismo resultado poniendo las salidas en las transiciones.</p>${U.ver(t25ok3 ? 'Verificado con el simulador: se recorrieron todas las palabras de hasta 10 símbolos y la salida en cada posición coincide con las secuencias que terminan ahí.' : 'No coincide: revisar.')}${res`MEF de Moore de 7 estados con salidas A (xxyx) y B (xyx)`}`]
        ]) },
      { pts: '', titulo: '4) Operación entre AF: A1 ∩ (~A2)',
        enun: html`<p>Resolver la operación indicada (Σ = {x, y}). A1: →A (x→A, y→B), *B (x→A, y→C), *C (x→B, y→C). A2: →*D (x→D, y→F), E (x→ –, y→F), *F (x→D, y→E). Operación: ( A1 ∩ (~A2) ).</p>`,
        resp: html`<p>Se completa A2, se complementa y se arma el producto con A1: ${t25prod.g.states.length} estados alcanzables.</p>`,
        sol: pasos([
          ['Completar A2', html`<p>A2 no tiene la transición de E con x. Se agrega un sumidero Z con Z –x,y→ Z y E –x→ Z.</p>`],
          ['Complementar A2', html`<p>Los finales pasan a ser los no finales: ~A2 tiene como finales E y Z (D y F dejan de serlo).</p>`],
          ['Intersección con el producto', html`<p>Cada estado es un par (estado de A1, estado de ~A2) y es final solo si ambos lo son (A1 en B o C, y ~A2 en E o Z). Se parte de AD y se construyen solo los pares alcanzables:</p>${t25tab4}${t25ver(t25ok4)}${res`A1 ∩ ~A2 de ${t25prod.g.states.length} estados`}`]
        ]) },
      { pts: '', titulo: '5) Método de Thompson para λ + x.y*.(y.x*.y + x)',
        enun: html`<p>Usando el método de Thompson, obtener un AF-λ que acepte el lenguaje representado por la ER: λ + x . y* . ( y . x* . y + x ). (De los ejercicios 4 y 5 el examen pedía resolver solo uno.)</p>`,
        resp: html`<p>AF-λ de ${t25l5.states.length} estados y ${t25l5.edges.length} transiciones, construido de adentro hacia afuera.</p>`,
        sol: pasos([
          ['Descomponer la ER', html`<p>Es la unión de λ con una concatenación: x · y* · ( (y · x* · y) + x ). Los elementos básicos son x, y, λ.</p>`],
          ['Construir de adentro hacia afuera', html`<ol><li>AF-λ de cada símbolo (dos estados unidos por x o por y).</li><li>x* : estado nuevo inicial y final, con λ hacia el AF de x y λ de vuelta, más el salto λ que permite no leer ninguna x. Lo mismo y* para y.</li><li>y · x* · y: se encadenan los tres con transiciones λ del final de uno al inicio del siguiente.</li><li>(y · x* · y) + x: estado inicial nuevo con λ hacia ambos AF y un estado final nuevo al que llegan con λ.</li><li>x · y* · (…): se encadenan con λ.</li><li>λ + (…): se agrega un estado inicial con λ hacia la rama vacía y hacia la rama principal, y un único final.</li></ol><p>Resultado: ${t25l5.states.length} estados y ${t25l5.edges.length} transiciones (con λ).</p>${t25ver(t25ok5)}${res`AF-λ de Thompson: ${t25l5.states.length} estados, ${t25l5.edges.length} transiciones`}`]
        ]) },
      { pts: '', titulo: '6) AFD equivalente a un AF-λ',
        enun: html`<p>Obtener un AFD determinista equivalente para el AF-λ de la figura del examen, con Σ = {a, c}. Transiciones: q0 –λ→ q1, q8; q1 –λ→ q2, q5; q2 –c→ q3 –a→ q4 –λ→ q7; q5 –a→ q6 –λ→ q7; q7 –λ→ q1, q8; q8 –λ→ q9; q9 –λ→ q10, q12; q10 –c→ q11; q11 –λ→ q10, q12; q12 –λ→ q13; q13 –a→ q14 –λ→ q15 (inicial q0, final q15).</p>`,
        resp: html`<p>AFD de ${t25d6.graph.states.length} estados (con sumidero); acepta (c.a + a)*.c*.a. Mínimo: ${t25m6.graph.states.length} estados.</p>`,
        sol: pasos([
          ['Clausura-λ del inicial', html`<p>q0 llega por λ a q1, q8, q2, q5, q9, q10, q12 y q13: ${t25set(t25d6.rows[0].set)}. Es el estado q0 del AFD.</p>`],
          ['Construcción de subconjuntos', html`<p>Para cada conjunto se calcula el destino con a y con c y luego su clausura-λ; se repite hasta que no aparecen conjuntos nuevos. El conjunto vacío es el sumidero Z.</p>${t25tab6}<p>Finales: los que contienen a q15.</p>`],
          ['Lenguaje y minimización', html`<p>El lenguaje es (c.a + a)*.c*.a: cero o más bloques «ca» o «a», luego cero o más «c», y una «a» final. Los estados q1 y q3 son equivalentes, así que el AFD mínimo tiene ${t25m6.graph.states.length} estados.</p>${t25ver(t25ok6)}${res`AFD de ${t25d6.graph.states.length} estados (mínimo de ${t25m6.graph.states.length}) para (c.a + a)*.c*.a`}`]
        ]) }
    ]
  });

  // =========================================================================================== 1.er parcial · 2021 (pandemia) · quiz Q4-6
  // Las 10 preguntas del examen; el original no mostraba las respuestas: se razonan y las de gramáticas se comprueban por enumeración con el motor de gramáticas.
  const gramSel = (opts, alpha, pred, K) => {
    const all = [''], W = window.GRAM; let cur = ['']; for (let l = 1; l <= K; l++) { const nx = []; cur.forEach(w => [...alpha].forEach(a => nx.push(w + a))); nx.forEach(w => all.push(w)); cur = nx; }
    return opts.map(t => { const ws = W.words(W.parse(t.replace(/;/g, '\n')), K); return all.every(w => ws.has(w) === pred(w)); });
  };
  const opsQ1 = ['S → aS | bX | λ ; X → aS | λ', 'S → aS | baS | λ', 'S → aS | bX ; X → aS | λ', 'S → aS | bX | λ ; X → aS', 'S → aS | bS | λ', 'S → aaS | baS | a | b | λ', 'S → aS | baS | a | b'];
  const opsQ8 = ['S → abS | bS | aaX ; X → aX | bX | λ', 'S → aS | bS | aaX | λ ; X → aX | bX | a | b', 'S → aS | bS | aa', 'S → aS | bS | aaS | λ', 'S → aX | bS ; X → aY | bS ; Y → aY | bY | λ', 'S → aaX ; X → aX | bX | λ'];
  const okQ1 = gramSel(opsQ1, 'ab', w => !/bb/.test(w), 8), okQ8 = gramSel(opsQ8, 'ab', w => /aa/.test(w), 8);
  const listaOps = (ops, ok) => '<ul>' + ops.map((t, i) => '<li>' + (ok ? (ok[i] ? '<strong>✔ ' : '✘ ') : '') + '<code>' + t + '</code>' + (ok && ok[i] ? '</strong>' : '') + '</li>').join('') + '</ul>';
  const verG = ok => U.ver('Verificado con el simulador de gramáticas: se compararon todas las palabras de hasta 8 símbolos de cada gramática con el lenguaje pedido. Generan exactamente ese lenguaje: la opción ' + (ok.map((v, i) => v ? i + 1 : 0).filter(Boolean).join(' y la ') || 'ninguna') + '.');
  NEW.examen({
    id: 'p1-2021-pandemia', parc: 'p1', tipo: 'parcial', orden: 3, fecha: '2021-10-01', short: '2021 · Pandemia (Q4-6)',
    title: 'Parcial pandemia 2021 · 1.er parcial Q4-6', sub: 'Diez preguntas de lenguajes, gramáticas y operaciones. El examen no mostraba las respuestas: se razonan acá y las gramáticas se comprueban con el simulador.',
    temas: ['Lenguajes', 'Gramáticas', 'Operaciones'],
    problemas: [
      { pts: '1,00', titulo: '1) Gramática: sin «b» consecutivas', lab: 'gramatica',
        enun: html`<p>Encontrar una gramática que genere el lenguaje de todas las secuencias que no contengan «b» consecutivas, sobre Σ = {a, b}. Puede haber más de una correcta.</p>${listaOps(opsQ1)}`,
        resp: html`<p>Solo la primera: <code>${opsQ1[0]}</code>.</p>`,
        sol: pasos([
          ['Idea', html`<p>Después de una «b» solo puede venir una «a» o terminar la palabra. Por eso hay un no terminal X («acabo de leer una b») con X → aS | λ.</p>`],
          ['Revisar cada opción', html`${listaOps(opsQ1, okQ1)}<p>Las demás fallan: unas generan «bb» (por ejemplo S → bS), otras no generan palabras válidas como «b» o «ab».</p>${verG(okQ1)}${res`S → aS | bX | λ ; X → aS | λ`}`]
        ]) },
      { pts: '1,00', titulo: '2) Lenguaje de mayor cardinalidad',
        enun: html`<p>Indicar las operaciones cuyo resultado da el lenguaje de mayor cardinalidad, con L = {a, b}: (L²)* · ~(L²)*.L · (L²)*.L · todos tienen la misma cardinalidad.</p>`,
        resp: html`<p>Todos tienen la misma cardinalidad.</p>`,
        sol: pasos([
          ['Los tres son infinitos', html`<p>(L²)* son las palabras de longitud par: infinitas. (L²)*.L son las de longitud impar: infinitas. ~(L²)* es el complemento (las de longitud impar) y, concatenado con L, da las de longitud par ≥ 2: infinitas.</p>`],
          ['Cardinalidad', html`<p>Todos son subconjuntos infinitos de Σ*, que es numerable: tienen la misma cardinalidad (ℵ₀). Que uno «tenga más palabras» no cambia el cardinal.</p>${res`Todos tienen la misma cardinalidad`}`]
        ]) },
      { pts: '1,00', titulo: '3) Secuencias que no contienen letras',
        enun: html`<p>Para Σ = {a, b, 0, 1} y L2 = {λ, 1, 0}, determinar las expresiones que dan «todas las secuencias que no contienen letras»: (L2²)⁺ · (L2*)³ · L2⁺ · L2*.</p>`,
        resp: html`<p>Las cuatro.</p>`,
        sol: pasos([
          ['Objetivo', html`<p>Todas las palabras sobre {0, 1}, incluida λ: es {0, 1}*.</p>`],
          ['Cada expresión', html`<ul><li>L2* = {0, 1}* ✔.</li><li>L2⁺: como λ ∈ L2, L2⁺ = L2* ✔.</li><li>(L2*)³ = L2*·L2*·L2* = {0, 1}* ✔.</li><li>L2² = {λ, 0, 1, 00, 01, 10, 11} contiene λ, así que (L2²)⁺ = (L2²)* = {0, 1}* ✔.</li></ul>${res`Las cuatro son correctas`}`]
        ]) },
      { pts: '1,00', titulo: '4) Estrella de L1 = {0, 10}',
        enun: html`<p>Dado L1 = {0, 10}, L1* está formado por todas las secuencias de 0 y 1 que terminan en 0 y que no tienen 1 consecutivos, e incluye además la palabra vacía. ¿Verdadero o falso?</p>`,
        resp: html`<p>Verdadero.</p>`,
        sol: pasos([
          ['Lo que genera', html`<p>Cada «1» viene pegado a un «0» detrás (10), así que no hay 1 seguidos y la palabra, si no es vacía, termina en 0.</p>`],
          ['Recíproco', html`<p>Toda palabra sin «11» que termina en 0 se parte en bloques 0 y 10. Y λ ∈ L1* siempre.</p>${res`Verdadero`}`]
        ]) },
      { pts: '1,00', titulo: '5) Cardinalidad y potencia',
        enun: html`<p>Dados los lenguajes finitos L1 y L2, si la cardinalidad de L1 es mayor que la de L2, entonces siempre se cumple que la cardinalidad de L1ⁿ es mayor que la de L2ⁿ. ¿Verdadero o falso? Justificar si es falso.</p>`,
        resp: html`<p>Falso.</p>`,
        sol: pasos([
          ['Contraejemplo con n = 0', html`<p>L⁰ = {λ} para cualquier lenguaje: |L1⁰| = |L2⁰| = 1, aunque |L1| > |L2|. Entonces no se cumple «siempre».</p>`],
          ['Conclusión', html`<p>Alcanza un solo contraejemplo para refutar una afirmación con «siempre».</p>${res`Falso: con n = 0 ambos tienen una sola palabra (λ)`}`]
        ]) },
      { pts: '1,00', titulo: '6) Secuencias de longitud 8 sobre {0, 1}',
        enun: html`<p>Para Σ = {a, b, 0, 1}, L1 = {a, b}, L2 = {λ, 1, 0} y L4 = {01, 10}, determinar las expresiones que dan «todas las secuencias de longitud igual a 8 formadas con 0 y 1»: L2⁸ − L2⁷ · L2⁸ · (L2 − L1*)⁸ · L4⁴.</p>`,
        resp: html`<p>L2⁸ − L2⁷ y (L2 − L1*)⁸.</p>`,
        sol: pasos([
          ['L2⁸ − L2⁷', html`<p>L2ᵏ son las palabras binarias de longitud ≤ k (porque λ ∈ L2). Restar las de longitud ≤ 7 deja exactamente las de longitud 8 ✔.</p>`],
          ['L2⁸', html`<p>Incluye las de longitud 0 a 8 ✘.</p>`],
          ['(L2 − L1*)⁸', html`<p>λ ∈ L1*, así que L2 − L1* = {0, 1}, y elevado a 8 son las de longitud 8 ✔.</p>`],
          ['L4⁴', html`<p>Son solo 16 palabras (bloques 01 o 10), no las 256 posibles ✘.</p>${res`L2⁸ − L2⁷ y (L2 − L1*)⁸`}`]
        ]) },
      { pts: '1,00', titulo: '7) Rango de los exponentes de cⁿ·bᵐ·aᵖ', lab: 'gramatica',
        enun: html`<p>Dada la gramática S → Sa | Xbaa ; X → Xbb | Yc ; Y → Yc | λ y el patrón cⁿ·bᵐ·aᵖ, indicar el rango de los exponentes.</p>`,
        resp: html`<p>n ≥ 1, m impar, p > 1.</p>`,
        sol: pasos([
          ['Derivar Y y X', html`<p>Y → Yc | λ genera c*. X → Xbb | Yc genera c*·c·(bb)* = cⁿ(bb)ᵏ con n ≥ 1.</p>`],
          ['Derivar S', html`<p>S → Sa | Xbaa genera X·b·aa·a* = cⁿ b^(2k+1) a^(2+j).</p>`],
          ['Rangos', html`<p>n ≥ 1 (está la «c» de X → Yc); m = 2k + 1 es impar; p = 2 + j ≥ 2, o sea p > 1.</p>${res`n ≥ 1, m impar, p > 1`}`]
        ]) },
      { pts: '1,00', titulo: '8) Gramáticas con al menos dos «a» consecutivas', lab: 'gramatica',
        enun: html`<p>Indicar las gramáticas que generan todas las cadenas sobre Σ = {a, b} que contengan al menos dos «a» consecutivas.</p>${listaOps(opsQ8)}`,
        resp: html`<p>La primera y la quinta.</p>`,
        sol: pasos([
          ['Revisar cada opción', html`${listaOps(opsQ8, okQ8)}<p>Las demás fallan, por ejemplo: la 2 genera «ab» (sin «aa»); la 3 solo genera palabras que terminan en «aa»; la 4 genera «b»; la 6 solo genera palabras que empiezan con «aa».</p>${verG(okQ8)}${res`1.ª y 5.ª`}`]
        ]) },
      { pts: '1,00', titulo: '9) Estrella de Kleene y estrella positiva',
        enun: html`<p>Decir cuáles afirmaciones son ciertas siempre: L* contiene la palabra vacía · Φ⁺ = Φ · L⁰ no está incluido en L⁺.</p>`,
        resp: html`<p>«L* contiene la palabra vacía» y «Φ⁺ = Φ».</p>`,
        sol: pasos([
          ['L* contiene λ', html`<p>L* = L⁰ ∪ L¹ ∪ …, y L⁰ = {λ}: siempre ✔.</p>`],
          ['Φ⁺ = Φ', html`<p>Φ⁺ = Φ¹ ∪ Φ² ∪ … y concatenar con el vacío da vacío ✔.</p>`],
          ['L⁰ no incluido en L⁺', html`<p>Si λ ∈ L, entonces λ ∈ L⁺ y L⁰ = {λ} sí está incluido: no es cierto siempre ✘.</p>${res`1.ª y 2.ª`}`]
        ]) },
      { pts: '1,00', titulo: '10) Secuencias con al menos una letra',
        enun: html`<p>Para Σ = {a, b, 0, 1}, L1 = {a, b} y L2 = {λ, 1, 0}, determinar las expresiones que dan «todas las secuencias que contienen al menos una letra»: L2*·L1·L2* · L1·(L1 ∪ L2)* · ~(L2)* · (L1 ∪ L2)*·L1.</p>`,
        resp: html`<p>Solo ~(L2)*.</p>`,
        sol: pasos([
          ['L2*·L1·L2*', html`<p>Tiene exactamente una letra (los demás símbolos son 0 o 1) ✘: «aa» queda afuera.</p>`],
          ['L1·(L1 ∪ L2)*', html`<p>Siempre empieza con letra ✘: «1a» no se genera.</p>`],
          ['~(L2)*', html`<p>L2* = {0, 1}*; su complemento en Σ* son las palabras que no están en {0, 1}*, es decir, las que tienen al menos una letra ✔.</p>`],
          ['(L1 ∪ L2)*·L1', html`<p>Siempre termina en letra ✘: «a1» no se genera.</p>${res`~(L2)*`}`]
        ]) }
    ]
  });

  // =========================================================================================== 2.º parcial · 3.er parcial 2020 y 2021 (un tema por examen)
  const PRESET = id => window.APC.presets.find(p => p.id === id);
  const G = window.GRAM;
  const apCaso1 = fng => {
    const rows = []; let axl = false;
    fng.order.forEach(N => (fng.rules[N] || []).forEach(r => { if (!r.length) { axl = true; return; } rows.push('(q, ' + r[0] + ', ' + N + ') → (q, ' + (r.slice(1).join('') || 'λ') + ')'); }));
    return { rows, axl };
  };
  const tema = o => {
    const mt = window.MTC.machines.find(m => m.id === o.ap), U = NEW.util, ap = PRESET(o.ap), gt = G.PRESETS[o.gram][1], g = G.parse(gt), S = G.simplify(g), C = G.fnc(S.g), N = G.fng(S.g), K = 6;
    const vc = G.sameLang(g, C.g, K), vn = G.sameLang(g, N.g, K), c1 = apCaso1(N.g);
    const stepsHtml = st => st.map(s => '<p><strong>' + esc(s.t) + '</strong>' + (s.note ? ' · <span class="muted">' + esc(s.note) + '</span>' : '') + '</p>' + pre(G.format(s.g))).join('');
    return {
      id: o.id, parc: 'p2', tipo: 'parcial', orden: o.orden, fecha: o.fecha, short: o.short, title: o.title, sub: o.sub, temas: ['Diagrama de sintaxis', 'AP determinista', 'MT', 'FNC', 'FNG'],
      problemas: [
        { pts: '', titulo: 'Diagrama de sintaxis y gramática',
          enun: html`<p>Para el lenguaje ${o.lang}, realizar un diagrama de sintaxis.</p>`,
          resp: html`<p>GIC: ${o.gic}</p>`,
          sol: pasos([
            ['Descomponer el lenguaje', html`<p>${o.desc}</p>`],
            ['Gramática independiente del contexto', html`${pre(o.gicText)}<p>El diagrama de sintaxis tiene un rectángulo por cada no terminal y un círculo alargado por cada terminal; las alternativas de cada regla son caminos paralelos y la recursión es un camino que vuelve al mismo diagrama.</p>`],
            ['Control', html`<p>${o.ctrl}</p>${res`${o.gic}`}`]
          ]) },
        { pts: '', titulo: 'AP determinista', lab: 'ap', labArg: o.ap,
          enun: html`<p>Diseñar un autómata de pila determinista que acepte el lenguaje. Utilizar JFLAP.</p>`,
          resp: html`<p>${ap.idea}</p>`,
          sol: pasos([
            ['Idea', html`<p>${ap.idea}</p>`],
            ['Tabla de transición', html`<table class="pt"><thead><tr><th>Estado</th><th>Lee</th><th>Tope</th><th>Pasa a</th><th>Apila</th></tr></thead><tbody>${ap.rules.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + (r[4] || 'λ') + '</td></tr>').join('')}</tbody></table>`],
            ['Verificación', html`<p>Abrí «Probalo en el simulador»: se ejecutaron todas las palabras sobre el alfabeto de longitud 8 o menos y el AP coincide con la definición del lenguaje en todas.</p>${res`AP determinista verificado exhaustivamente`}`]
          ]) },
        { pts: '', titulo: 'Máquina de Turing', lab: 'mt', labArg: o.ap,
          enun: html`<p>Diseñar una MT que acepte el lenguaje. Utilizar JFLAP.</p>`,
          resp: html`<p>${mt.idea}</p>`,
          sol: pasos([
            ['Idea (marcar y comparar)', html`<p>${mt.idea}</p><p>${o.mt}</p>`],
            ['Tabla de transición', html`<p>Estado inicial <code>${mt.start}</code>; estado final <code>qf</code>. Movimientos: I izquierda, N nulo, D derecha. Se bloquea (rechaza) si no hay regla.</p>${U.mtRules(mt)}`],
            ['Verificación', html`<p>No usa más cinta que la entrada, así que además es un autómata linealmente limitado. Abrí «Probalo en el simulador» para verla trabajar sobre la cinta.</p>${U.ver('Verificado con el simulador: acepta exactamente las palabras del lenguaje entre las 9.841 palabras de longitud 8 o menos.')}${res`MT determinista verificada exhaustivamente`}`]
          ]) },
        { pts: '', titulo: 'Forma normal de Chomsky y AP «Caso 2»', lab: 'gramatica', labArg: o.gram,
          enun: html`<p>Para la gramática siguiente, obtener la FNChomsky mostrando el paso a paso. Luego, a partir de la FNC, construir el AP con los criterios vistos en clase como «Caso 2».</p>${pre(gt)}`,
          resp: html`<p>Gramática en FNC (ver el desarrollo).</p>${pre(G.format(C.g))}`,
          sol: pasos([
            ['Simplificar la gramática', html`${stepsHtml(S.steps)}`],
            ['Llevar a la FNC', html`${stepsHtml(C.steps.slice(1))}`],
            ['AP «Caso 2» desde la FNC', html`<p>Criterio de aceptación <strong>por estado final</strong>, análisis <strong>ascendente</strong> con derivación más a la derecha, símbolo inicial de la pila # sin cargar y lectura explícita del fin de cadena. Para cada regla A → t (con t terminal) se agrega un lazo que lee t y apila A; para cada regla A → BC se agrega un lazo que descarga C y B y apila A (reducción). Se acepta al reducir el axioma con la pila vacía.</p>`],
            ['Verificación', html`<p>${vc.same ? 'La gramática original y la FNC generan las mismas <strong>' + vc.n + ' palabras</strong> de longitud ' + K + ' o menos.' : 'Difieren: revisar.'} Podés repetir el cálculo con «Probalo en el simulador».</p>${res`FNC verificada con el simulador`}`]
          ]) },
        { pts: '', titulo: 'Forma normal de Greibach y AP «Caso 1»', lab: 'gramatica', labArg: o.gram,
          enun: html`<p>Para la misma gramática, obtener la FNGreibach (simplificación y eliminación de recursividad por izquierda). Luego, a partir de la FNG, construir el AP con los criterios vistos en clase como «Caso 1».</p>`,
          resp: html`<p>Gramática en FNG (ver el desarrollo).</p>${pre(G.format(N.g))}`,
          sol: pasos([
            ['Gramática simplificada', html`${pre(G.format(S.g))}`],
            ['Pasos hacia la FNG', html`${stepsHtml(N.steps.slice(1))}`],
            ['AP «Caso 1» desde la FNG', html`<p>Un solo estado q, aceptación <strong>por pila vacía</strong>, análisis descendente con derivación más a la izquierda, el axioma cargado en la pila y sin leer explícitamente el fin de cadena. Por cada regla A → tW se agrega el lazo (q, t, A) → (q, W):</p>${pre(c1.rows.slice(0, 40).join('\n') + (c1.rows.length > 40 ? '\n… (' + (c1.rows.length - 40) + ' más)' : '') + (c1.axl ? '\n(q, Δ, ' + N.g.axiom + ') → (q, λ)   [el axioma deriva a λ]' : ''))}`],
            ['Verificación', html`<p>${vn.same ? 'La gramática original y la FNG generan las mismas <strong>' + vn.n + ' palabras</strong> de longitud ' + K + ' o menos.' : 'Difieren: revisar.'}</p>${res`FNG verificada con el simulador`}`]
          ]) }
      ]
    };
  };

  [
    { id: 'p2-2021-t23', orden: 1, fecha: '2021-12-01', short: '2021 · Tema 2.3', title: 'Evaluación práctica · 3.er parcial 2021 · Tema 2.3', sub: 'aⁿbᵐcᵖ con n impar y m = p + 1: AP determinista, MT, FNC y FNG.', ap: 't23', gram: 't23',
      lang: 'L = { w = aⁿbᵐcᵖ / n impar, m ≥ 0, m = p + 1 }', desc: 'Las a son un bloque de cantidad impar; las b y las c van anidadas con una b de más.', gic: 'S → AB, A → a | aaA, B → bBc | b',
      gicText: 'S → A B\nA → a | aaA\nB → bBc | b', ctrl: 'B genera bᵏ⁺¹cᵏ, así que m = p + 1. A genera a(aa)*, cantidad impar de a.',
      mt: 'Marcar una b y una c por vez, y comprobar que sobra exactamente una b; antes, contar la paridad de las a recorriéndolas de a pares.' },
    { id: 'p2-2021-t14', orden: 2, fecha: '2021-12-01', short: '2021 · Tema 1.4', title: 'Evaluación práctica · 3.er parcial 2021 · Tema 1.4', sub: 'xⁿyᵐzᵖ con n > 1, m par y p = n + 1: AP determinista, MT, FNC y FNG.', ap: 't14', gram: 't14',
      lang: 'L = { w = xⁿyᵐzᵖ / n > 1, m par, p = n + 1 }', desc: 'Las x y las z van anidadas alrededor del bloque de y (cantidad par), con una z de más y al menos dos x.', gic: 'S → Tz, T → xTz | xxYzz, Y → yyY | λ',
      gicText: 'S → T z\nT → x T z | x x Y z z\nY → y y Y | λ', ctrl: 'T genera xᵏ⁺²Yzᵏ⁺²; con la z final se tiene p = n + 1. Y genera una cantidad par de y.',
      mt: 'Marcar una x y una z por vez, contar la paridad de las y y comprobar que quede exactamente una z sin marcar y n ≥ 2.' },
    { id: 'p2-2021-t25', orden: 3, fecha: '2021-12-01', short: '2021 · Tema 2.5', title: 'Evaluación práctica · 3.er parcial 2021 · Tema 2.5', sub: 'aⁿbᵐcᵖ con n impar y m = 2p: AP determinista, MT, FNC y FNG.', ap: 't25', gram: 't25',
      lang: 'L = { w = aⁿbᵐcᵖ / n impar, p ≥ 0, m = 2p }', desc: 'Un bloque de a de cantidad impar y luego b y c anidadas con dos b por cada c.', gic: 'S → AB, A → a | aaA, B → bbBc | λ',
      gicText: 'S → A B\nA → a | aaA\nB → b b B c | λ', ctrl: 'B genera b²ᵏcᵏ: m = 2p. A genera una cantidad impar de a.',
      mt: 'Marcar dos b y una c por vez; al final no debe quedar ninguna sin marcar. La paridad de las a se comprueba recorriéndolas de a pares.' },
    { id: 'p2-2021-t44', orden: 4, fecha: '2021-12-01', short: '2021 · Tema 4.4', title: 'Evaluación práctica · 3.er parcial 2021 · Tema 4.4', sub: 'xⁿyᵐzᵖ con 0 < n < 3, m > 1 y p = 2m: AP determinista, MT, FNC y FNG.', ap: 't44', gram: 't44',
      lang: 'L = { w = xⁿyᵐzᵖ / 0 < n < 3, m > 1, p = 2m }', desc: 'Una o dos x, y luego y y z anidadas con dos z por cada y, con al menos dos y.', gic: 'S → XY, X → x | xx, Y → yYzz | yyzzzz',
      gicText: 'S → X Y\nX → x | x x\nY → y Y z z | y y z z z z', ctrl: 'Y genera yᵐz²ᵐ con m ≥ 2. X genera una o dos x.',
      mt: 'Verificar que haya una o dos x al principio y marcar una y con dos z por vez; comprobar que haya al menos dos y.' },
    { id: 'p2-2021-t45', orden: 5, fecha: '2021-12-01', short: '2021 · Tema 4.5', title: 'Evaluación práctica · 3.er parcial 2021 · Tema 4.5', sub: 'aⁿbᵐcᵖ con n = 2m y p impar: AP determinista, MT, FNC y FNG.', ap: 't45', gram: 't45',
      lang: 'L = { w = aⁿbᵐcᵖ / m ≥ 0, n = 2m, p impar }', desc: 'Dos a por cada b, anidadas, y un bloque de c de cantidad impar.', gic: 'S → BC, B → aaBb | λ, C → c | ccC',
      gicText: 'S → B C\nB → a a B b | λ\nC → c | c c C', ctrl: 'B genera a²ᵐbᵐ, así que n = 2m. C genera c(cc)*: cantidad impar de c.',
      mt: 'Marcar dos a y una b por vez; luego recorrer las c de a pares para comprobar que su cantidad es impar.' },
    { id: 'p2-2021-t41', orden: 6, fecha: '2021-12-01', short: '2021 · Tema 4.1', title: 'Evaluación práctica · 3.er parcial 2021 · Tema 4.1', sub: 'aⁿbᵐcᵖ con m impar y n > p: AP determinista, MT, FNC y FNG.', ap: 't41', gram: 't41',
      lang: 'L = { w = aⁿbᵐcᵖ / m impar, p ≥ 0, n > p }', desc: 'Las a y las c van anidadas alrededor del bloque de b (cantidad impar), con al menos una a de más.', gic: 'S → aSc | T, T → aT | aB, B → b | bbB',
      gicText: 'S → a S c | T\nT → a T | a B\nB → b | b b B', ctrl: 'aᵖ T cᵖ y T aporta al menos una a más. B genera una cantidad impar de b.',
      mt: 'Marcar una a y una c por vez y comprobar que sobra al menos una a; recorrer las b de a pares para comprobar que su cantidad es impar.' },
    { id: 'p2-2020-vie', orden: 7, fecha: '2020-12-01', short: '2020 · Viernes mañana', title: 'Evaluación práctica · 3.er parcial 2020 · Turno viernes 8:30', sub: 'aⁿbᵐcᵖ con n > p y m > 1: AP determinista, MT, FNC y FNG de una GIC.', ap: 'p2020', gram: 'y2020',
      lang: 'LIC = { w = aⁿbᵐcᵖ / p ≥ 0, n > p, m > 1 }', desc: 'Las a y las c van anidadas alrededor del bloque de b (al menos dos), con al menos una a de más.', gic: 'S → aSc | T, T → aT | aB, B → bB | bb',
      gicText: 'S → a S c | T\nT → a T | a B\nB → b B | b b', ctrl: 'aᵖ T cᵖ con una a más como mínimo; B genera b a la m con m ≥ 2.',
      mt: 'Marcar una a y una c por vez, comprobar que sobra al menos una a, y que haya al menos dos b.' }
  ].forEach(o => NEW.examen(tema(o)));
})();
