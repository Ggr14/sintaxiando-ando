/* Primer parcial: Unidad 1 (lingüística matemática, compilación) y Unidad 2 (gramáticas regulares, ER, MEF y autómatas finitos).
   Preguntas: { vf: true, q, a: true|false, e, j } es verdadero/falso (si es falso, j es la justificación modelo);
   { q, o: [correcta, ...], e } es opción múltiple (la correcta va siempre primera: la guía las mezcla). */
(function () {
  const { html, lab } = NEW;

  // ============================================================ UNIDAD 1
  NEW.add({
    id: 'l0', sec: 'lenguajes', n: 1,
    title: 'Introducción al lenguaje',
    sub: 'Signos, tipos de lenguaje y las cuatro dimensiones de un lenguaje: léxico, sintáctico, semántico y pragmático.',
    src: 'Clase 1 · Introducción a SSL · QUIZ-1',
    body: html`
<h2>Signos</h2>
<p>Un <strong>signo</strong> es algo que evoca o representa una cosa o un concepto. Se clasifican según tengan o no intención comunicativa:</p>
<ul>
  <li><strong>Sin intención comunicativa</strong> (no hay pareja emisor-receptor): el <strong>índice</strong>, que da indicios de una entidad o un hecho (humo → fuego).</li>
  <li><strong>Con intención comunicativa</strong> (hay emisor y receptor): el <strong>ícono</strong>, que se parece a lo que representa, y el <strong>símbolo</strong>, que es puramente convencional.</li>
</ul>
<h2>Lenguaje formal y natural</h2>
<table><thead><tr><th></th><th>Formal</th><th>Natural</th></tr></thead><tbody>
<tr><td>Se formaliza</td><td>antes de usarse</td><td>después de usarse</td></tr>
<tr><td>Ambigüedad</td><td>no es ambiguo</td><td>es ambiguo</td></tr>
<tr><td>Dominio</td><td>específico</td><td>general</td></tr>
<tr><td>Destinatario</td><td>humanos y/o máquinas</td><td>humanos</td></tr>
</tbody></table>
<h2>Niveles de un lenguaje</h2>
<ul>
  <li><strong>Léxico</strong>: el «diccionario»; cada palabra se forma con un componente léxico.</li>
  <li><strong>Sintáctico</strong>: cómo se organizan los componentes léxicos para formar frases válidas. Es independiente del contexto.</li>
  <li><strong>Semántico</strong>: el significado de los componentes y de las frases válidas.</li>
  <li><strong>Pragmático</strong>: los hechos o acciones que evocan las frases; depende del contexto de uso.</li>
</ul>`,
    quiz: [
      { vf: true, q: 'Un lenguaje formal se formaliza antes de ser usado y no es ambiguo.', a: true, e: 'Es la diferencia con los lenguajes naturales, que se usan primero y se formalizan después, y son ambiguos.' },
      { vf: true, q: 'El ícono es un signo meramente convencional que no guarda ningún parecido con lo que representa.', a: false,
        e: 'Eso describe al símbolo. El ícono es un signo que por su aspecto se asemeja a lo que representa.',
        j: 'El ícono se parece a lo que representa; el signo convencional sin parecido es el símbolo.' },
      { q: 'El nivel del lenguaje que depende del contexto donde se aplica es el…', o: ['pragmático', 'léxico', 'sintáctico', 'semántico'], e: 'El nivel pragmático trata los hechos o acciones que evocan las frases y por eso depende del contexto.' },
      { q: 'El nivel que estudia cómo se organizan los componentes léxicos para formar frases válidas es el…', o: ['sintáctico', 'léxico', 'semántico', 'pragmático'], e: 'Es el nivel sintáctico, y es independiente del contexto.' },
      { q: 'Un signo sin intención comunicativa, que da indicios de una entidad o hecho, es un…', o: ['índice', 'ícono', 'símbolo', 'token'], e: 'No hay pareja emisor-receptor: el índice solo da indicios.' }
    ]
  });

  NEW.add({
    id: 'l1', sec: 'lenguajes', n: 2,
    title: 'Alfabetos, palabras y lenguajes',
    sub: 'Símbolos, palabras, longitud, la palabra vacía, lenguajes y sus operaciones: unión, diferencia, intersección, complemento, concatenación, potencia, Kleene, estrella positiva e inversa.',
    src: 'Clases 2 y 3 · Lingüística matemática · TP 1 · QUIZ-2, 4, 6 y 7',
    body: html`
<h2>Los tres niveles</h2>
<p>Un <strong>alfabeto</strong> Σ es un conjunto finito y no vacío de <strong>símbolos</strong>. Un símbolo tiene un <em>significante</em> (la imagen gráfica) y un <em>significado</em> (el concepto asociado). Un <strong>dato</strong> es un conjunto de símbolos; la <strong>información</strong>, un conjunto de datos significativos.</p>
<p>Una <strong>palabra</strong> sobre Σ es una secuencia finita de símbolos. La <strong>palabra vacía</strong> λ tiene longitud 0 y <em>no es un símbolo</em>: no pertenece a ningún alfabeto, pero sí a Σ*. Σ* es el conjunto universal de palabras sobre Σ y Σ⁺ es Σ* sin λ.</p>
<p>Un <strong>lenguaje</strong> es cualquier subconjunto de Σ*. El lenguaje universal es Σ* y el lenguaje vacío es ∅.</p>
<table><thead><tr><th>Lenguaje</th><th>Qué contiene</th><th>Cardinal</th></tr></thead><tbody>
<tr><td>∅</td><td>ninguna palabra</td><td>0</td></tr>
<tr><td>{λ}</td><td>solo la palabra vacía</td><td>1</td></tr>
<tr><td>Σ*</td><td>todas las palabras sobre Σ, incluida λ</td><td>infinito</td></tr>
</tbody></table>

<h2>Operaciones con palabras</h2>
<ul>
  <li><strong>Concatenación</strong>: uv es la secuencia de u seguida de la de v.</li>
  <li><strong>Potenciación</strong>: uʲ es u repetida j veces (u⁰ = λ).</li>
  <li><strong>Longitud</strong> |u|: la cantidad de símbolos.</li>
  <li><strong>Inversa</strong>: la imagen especular de u.</li>
</ul>

<h2>Operaciones con lenguajes</h2>
<ul>
  <li><strong>Unión</strong> L₁ ∪ L₂, <strong>diferencia</strong> L₁ − L₂ (las de L₁ que no están en L₂), <strong>intersección</strong> L₁ ∩ L₂ y <strong>complemento</strong> (las de Σ* que no están en L₁).</li>
  <li><strong>Producto o concatenación</strong> L₁·L₂: todas las uv con u en L₁ y v en L₂, <em>en ese orden</em>.</li>
  <li><strong>Potencia</strong> Lⁿ = L·L·…·L (n veces), con L⁰ = {λ}.</li>
  <li><strong>Estrella de Kleene</strong> L* = L⁰ ∪ L¹ ∪ L² ∪ … y <strong>estrella positiva</strong> L⁺ = L¹ ∪ L² ∪ …. Siempre vale L* = L⁺ ∪ {λ}; si λ ∈ L, las dos son iguales.</li>
  <li><strong>Inversa</strong>: las inversas de todas las palabras de L.</li>
  <li>Neutros y absorbentes: L·{λ} = L y L·∅ = ∅.</li>
</ul>

<h2>Propiedades de las operaciones</h2>
<table><thead><tr><th>Operación</th><th>Asociativa</th><th>Conmutativa</th><th>Elemento neutro</th></tr></thead><tbody>
<tr><td>Concatenación de palabras u·v</td><td>sí</td><td>no (en general u·v ≠ v·u)</td><td>λ</td></tr>
<tr><td>Unión L₁ ∪ L₂</td><td>sí</td><td>sí</td><td>∅</td></tr>
<tr><td>Intersección L₁ ∩ L₂</td><td>sí</td><td>sí</td><td>Σ*</td></tr>
<tr><td>Diferencia L₁ − L₂</td><td>no</td><td>no</td><td>∅ (a derecha: L₁ − ∅ = L₁)</td></tr>
<tr><td>Concatenación de lenguajes L₁·L₂</td><td>sí</td><td>no (en general L₁·L₂ ≠ L₂·L₁)</td><td>{λ}</td></tr>
</tbody></table>
<ul>
  <li><strong>Potencia de una palabra</strong>: es una forma reducida de concatenar la palabra consigo misma. Por definición u⁰ = λ y u¹ = u. Con Σ = {0, 1}: 101² = 101101 y 1³ = 111.</li>
  <li><strong>Longitud</strong>: |λ| = 0 y |u|ₐ es la cantidad de símbolos a que hay en u. Con Σ = dígitos: |00110| = 5 y |01001|₀ = 3.</li>
  <li><strong>Inversa de una palabra</strong>: λ⁻¹ = λ y es <em>involutiva</em>, (u⁻¹)⁻¹ = u. Si u⁻¹ = u, la palabra es un <strong>palíndromo</strong>. Ejemplo: arroz⁻¹ = zorra, y «neuquén» o «dábale arroz a la zorra el abad» (sin espacios ni tildes) son palíndromos.</li>
  <li><strong>Complemento</strong>: L̄ = Σ* − L, con ∅̄ = Σ* y Σ̄* = ∅. También es involutivo: (L̄)̄ = L.</li>
  <li><strong>Potencia de un lenguaje</strong>: es el producto del lenguaje consigo mismo. Por definición L⁰ = {λ} y L¹ = L. Con L = {a, b}: L³ = {aaa, aab, aba, abb, baa, bab, bba, bbb}.</li>
  <li><strong>Kleene</strong>: (L*)* = L*, ∅* = {λ} y {λ}* = {λ}. Con L = {aa, ab, ba, bb}, L* son todas las secuencias de a y b de longitud par, incluida λ. <strong>Estrella positiva</strong>: (L⁺)⁺ = L⁺, ∅⁺ = ∅ y {λ}⁺ = {λ}; la misma L⁺ son las secuencias de longitud par, sin λ.</li>
  <li><strong>Inversa de un lenguaje</strong>: (L₁·L₂)⁻¹ = L₂⁻¹·L₁⁻¹ (se invierte el orden), (L⁻¹)⁻¹ = L y (L*)⁻¹ = (L⁻¹)*. Con L₁ = {ab, bb} y L₂ = {aa, ba}: L₁·L₂ = {abaa, abba, bbaa, bbba}, L₂⁻¹ = {aa, ab} y L₁⁻¹ = {ba, bb}.</li>
</ul>

<h2>Ejemplos de la teoría</h2>
<ul>
  <li><strong>Alfabetos</strong>: Σ = {a, b, c, d}; Letras = {a, b, …, z}; Binario = {0, 1}; Vocal = {a, e, i, o, u}; Español = {el, la, casa, perro, es, come, linda, …}.</li>
  <li><strong>Palabras</strong>: sobre Σ = {a, b, c, d}, las palabras a, ab, abcd o aadd; sobre Binario, 011, 11011, 00 o 11; sobre Letras, casa, pieza o del.</li>
  <li><strong>Lenguajes</strong>: L₁ = {a, b, aa, ab, ba, bb, abcd, aadd}, L₂ = {011, 11011, 00, 11}, L₃ = {casa, pieza, del, abc} y L₄ = {la casa es linda, el perro come alegremente}.</li>
  <li><strong>Concatenación</strong>: con Vocal, ae·ou = aeou, iui·λ = iui y (ieu·aa)·u = ieu·(aa·u) = ieuaau.</li>
  <li><strong>Operaciones</strong>: con L₁ = {λ, ba}, L₂ = {a, b, ab} y L₃ = {aa, ab}: L₁ ∪ L₂ = {λ, a, b, ab, ba} y L₂ ∪ L₃ = {a, b, aa, ab}. Con L₁ = {λ, a, ab}, L₂ = {a, b, ba} y L₃ = {a, b, ab}: L₁ − L₂ = {λ, ab}, L₂ − L₃ = {ba} y L₁ − L₃ = {λ}. Con L₁ = {λ, a, ab}, L₂ = {a, b, bb} y L₃ = {b, bb, aa}: L₁ ∩ L₂ = {a} y L₂ ∩ L₃ = {b, bb}.</li>
</ul>`,
    quiz: [
      { vf: true, q: 'Es lo mismo el lenguaje vacío que el lenguaje que contiene solamente la palabra vacía.', a: false,
        e: 'Son lenguajes distintos: ∅ no tiene palabras (cardinal 0) y {λ} tiene exactamente una, la de longitud 0 (cardinal 1). Se nota en la concatenación: L·∅ = ∅, pero L·{λ} = L.',
        j: 'El lenguaje vacío no tiene ninguna palabra y {λ} tiene una (λ), así que sus cardinales son 0 y 1.' },
      { vf: true, q: 'La palabra vacía λ no pertenece a ningún alfabeto.', a: true,
        e: 'Un alfabeto es un conjunto de símbolos y λ no es un símbolo sino una palabra de longitud 0. Sí pertenece a Σ*.' },
      { vf: true, q: 'Si un lenguaje contiene la palabra vacía, las operaciones estrella positiva y de Kleene son iguales.', a: true,
        e: 'L* = L⁺ ∪ {λ}. Si λ ya está en L, entonces λ ∈ L¹ ⊆ L⁺ y las dos operaciones dan el mismo conjunto.' },
      { vf: true, q: 'Si Σ es un alfabeto finito, entonces Σ* también es finito.', a: false,
        e: 'Σ* tiene palabras de toda longitud, así que es infinito apenas Σ tenga un símbolo.',
        j: 'Hay una palabra de cada longitud n, por lo tanto Σ* es infinito aunque Σ sea finito.' },
      { vf: true, q: 'La estrella positiva de un lenguaje L incluye siempre la palabra vacía.', a: false,
        e: 'L⁺ se forma con las potencias desde i = 1, así que no incluye λ salvo que λ ya pertenezca a L.',
        j: 'L⁺ = L¹ ∪ L² ∪ … no contiene L⁰ = {λ}; solo contiene λ si λ ∈ L.' },
      { q: '¿Cuántas palabras tiene el lenguaje {a, b}²?', o: ['4', '2', '3', '8'], e: 'Son las palabras de longitud 2: aa, ab, ba y bb.' },
      { q: 'Siendo L un lenguaje cualquiera, L·∅ es igual a…', o: ['∅', 'L', '{λ}', 'L*'], e: 'No hay forma de elegir una palabra del segundo factor, así que no se forma ninguna palabra. ∅ es absorbente de la concatenación.' },
      { q: 'La diferencia L₁ − L₂ está formada por…', o: ['las palabras de L₁ que no pertenecen a L₂', 'las palabras que están en L₁ o en L₂', 'las palabras que están en ambos lenguajes', 'las palabras de Σ* que no están en L₁'], e: 'Las palabras de L₁ excepto las que también pertenecen a L₂.' }
    ]
  });

  NEW.add({
    id: 'l2', sec: 'lenguajes', n: 3,
    title: 'Gramáticas y jerarquía de Chomsky',
    sub: 'Gramática estructurada por frases, derivación, forma sentencial, lenguaje generado y los cuatro tipos con sus modelos y niveles.',
    src: 'Clases 3 y 4 · Gramáticas · Jerarquía de Chomsky · TP 1 · QUIZ-3 y QUIZ-6',
    body: html`
<h2>Gramática estructurada por frases</h2>
<p>Una gramática es <strong>G = ⟨Σ<sub>N</sub>, Σ<sub>T</sub>, P, S⟩</strong>: no terminales, terminales, producciones y símbolo inicial (axioma). Σ<sub>N</sub> y Σ<sub>T</sub> deben ser conjuntos <strong>disjuntos</strong>. Cada producción tiene la forma α → β, con α que contiene al menos un no terminal.</p>
<ul>
  <li><strong>Derivación</strong>: S ⇒ α₁ ⇒ … ⇒ w. Se escribe S ⇒* w.</li>
  <li><strong>Forma sentencial</strong>: cualquier cadena que se obtiene del axioma. Si solo tiene terminales se llama <strong>sentencia</strong> y termina la derivación.</li>
  <li>Derivación <strong>más a la izquierda</strong> o <strong>más a la derecha</strong>: se reemplaza siempre el no terminal de ese lado.</li>
  <li><strong>Lenguaje generado</strong> L(G) = { w ∈ Σ<sub>T</sub>* : S ⇒* w }. Dos gramáticas son <strong>equivalentes</strong> si generan el mismo lenguaje.</li>
</ul>

<h2>Jerarquía de Chomsky</h2>
<table><thead><tr><th>Tipo</th><th>Gramática</th><th>Lenguaje</th><th>Restricción</th><th>Modelo</th></tr></thead><tbody>
<tr><td>0</td><td>Irrestricta</td><td>Recursivamente enumerable</td><td>ninguna</td><td>Máquina de Turing</td></tr>
<tr><td>1</td><td>Dependiente del contexto</td><td>Dependiente del contexto</td><td>el lado derecho no es más corto que el izquierdo (sin reglas compresoras)</td><td>Autómata linealmente limitado</td></tr>
<tr><td>2</td><td>Independiente del contexto (GIC)</td><td>LIC</td><td>lado izquierdo de longitud 1 (un no terminal)</td><td>Autómata de pila</td></tr>
<tr><td>3</td><td>Regular (GR)</td><td>Regular (LR)</td><td>un no terminal a lo sumo, siempre del mismo lado</td><td>Autómata finito</td></tr>
</tbody></table>
<p>Cada tipo surge de restringir al anterior, así que L₃ ⊂ L₂ ⊂ L₁ ⊂ L₀ (inclusión estricta). El tipo 0 corresponde al nivel pragmático, el 1 al semántico, el 2 al sintáctico y el 3 al léxico. En el tipo 1 la única regla compresora admitida es S → λ, y solo si S no aparece del lado derecho.</p>`,
    quiz: [
      { vf: true, q: 'Una gramática regular (tipo 3) puede generar lenguajes que una gramática libre de contexto (tipo 2) no puede generar.', a: false,
        e: 'La jerarquía es inclusiva: tipo 3 ⊂ tipo 2 ⊂ tipo 1 ⊂ tipo 0. Es al revés: aⁿbⁿ es libre de contexto y no es regular.',
        j: 'Los lenguajes regulares son un subconjunto de los libres de contexto, así que una GIC genera todo lo que genera una GR.' },
      { vf: true, q: 'Una gramática dependiente del contexto no puede tener reglas cuyo lado derecho sea más corto que el izquierdo, salvo S → λ con S fuera de los lados derechos.', a: true,
        e: 'Es la restricción del tipo 1: sin reglas compresoras. La única excepción permite generar la palabra vacía.' },
      { vf: true, q: 'Los conjuntos de símbolos no terminales y terminales de una gramática pueden compartir símbolos.', a: false,
        e: 'Deben ser disjuntos: un símbolo es terminal o no terminal, nunca ambos.',
        j: 'La definición exige que Σ_N y Σ_T sean conjuntos disjuntos.' },
      { q: '¿Qué modelo reconoce los lenguajes de tipo 2?', o: ['Autómata de pila', 'Autómata finito', 'Autómata linealmente limitado', 'Máquina de Turing'], e: 'El autómata de pila es el reconocedor de los lenguajes independientes del contexto.' },
      { q: 'El tipo de gramática cuyo lado izquierdo siempre es un único no terminal es el…', o: ['2', '1', '0', 'ninguno'], e: 'Es la restricción de las gramáticas independientes del contexto. La regular, además, restringe el lado derecho.' },
      { q: 'Las gramáticas de tipo 0 son reconocidas por…', o: ['una máquina de Turing', 'un autómata finito', 'un autómata de pila', 'un autómata linealmente limitado'], e: 'Las gramáticas irrestrictas generan los lenguajes recursivamente enumerables, que reconoce la máquina de Turing.' }
    ]
  });

  NEW.add({
    id: 'c1', sec: 'compilacion', n: 1,
    title: 'Proceso de compilación',
    sub: 'Tipos de traductores, fases de análisis y de síntesis, compilación, enlace y carga, y los niveles de error.',
    src: 'Clase 5 · Proceso de compilación · QUIZ-5',
    body: html`
<h2>Traductores</h2>
<p>Un <strong>traductor</strong> convierte un programa de un lenguaje fuente a un programa equivalente en un lenguaje destino, y avisa si hay errores.</p>
<table><thead><tr><th>Traductor</th><th>Qué hace</th></tr></thead><tbody>
<tr><td>Preprocesador</td><td>Modifica el programa fuente antes de la compilación real.</td></tr>
<tr><td>Compilador</td><td>Traduce un lenguaje de alto nivel a uno de bajo nivel (código máquina) y lo guarda en un archivo.</td></tr>
<tr><td>Intérprete</td><td>Traduce y ejecuta sentencia por sentencia, sin guardar un archivo.</td></tr>
<tr><td>Pseudo intérprete</td><td>Genera un pseudoejecutable que corre sobre un motor de ejecución (por ejemplo Java).</td></tr>
<tr><td>Ensamblador</td><td>Compilador sencillo: cada sentencia fuente pasa a una única instrucción máquina.</td></tr>
<tr><td>Transpilador</td><td>Traduce de un lenguaje de alto nivel a otro de alto nivel (por ejemplo TypeScript).</td></tr>
</tbody></table>
<h2>Fases de ejecución</h2>
<ol>
  <li><strong>Compilación</strong>: genera módulos objeto (.obj) con código máquina y una tabla de símbolos.</li>
  <li><strong>Enlace</strong>: une todos los módulos en un único bloque, organiza la memoria y genera el ejecutable.</li>
  <li><strong>Carga</strong>: el cargador del sistema operativo coloca el ejecutable en memoria y suma la dirección base a las direcciones relativas.</li>
</ol>
<h2>Análisis y síntesis</h2>
<table><thead><tr><th>Etapa</th><th>Fase</th><th>Qué hace</th></tr></thead><tbody>
<tr><td rowspan="3">Análisis</td><td>Léxico (scanner)</td><td>Agrupa los caracteres en <strong>tokens</strong>.</td></tr>
<tr><td>Sintáctico (parser)</td><td>Controla que los tokens respeten la gramática y arma el árbol.</td></tr>
<tr><td>Semántico</td><td>Controla el significado: tipos, declaraciones, alcance.</td></tr>
<tr><td rowspan="3">Síntesis</td><td>Código intermedio</td><td>Traduce el árbol a una representación independiente de la máquina.</td></tr>
<tr><td>Optimización</td><td>Mejora el código intermedio sin cambiar lo que hace.</td></tr>
<tr><td>Código objeto</td><td>Genera el código de la máquina destino.</td></tr>
</tbody></table>
<h2>Niveles de error</h2>
<ul>
  <li><strong>Léxico</strong>: un símbolo o token que no pertenece al lenguaje.</li>
  <li><strong>Sintáctico</strong>: la estructura no respeta la gramática (falta un <code>;</code>).</li>
  <li><strong>Semántico</strong>: la estructura es correcta pero no tiene sentido (variable sin declarar, tipos incompatibles).</li>
</ul>`,
    quiz: [
      { vf: true, q: 'El scanner pertenece a la fase de análisis del proceso de compilación.', a: true, e: 'El análisis léxico es la primera fase de análisis: transforma los caracteres en tokens.' },
      { vf: true, q: 'El análisis sintáctico se ocupa de controlar que los tipos de una asignación sean compatibles.', a: false,
        e: 'Controlar tipos es trabajo del análisis semántico. El parser solo verifica que la estructura respete la gramática.',
        j: 'La compatibilidad de tipos depende del significado y no de la estructura, así que la controla el análisis semántico.' },
      { vf: true, q: 'Un intérprete traduce y ejecuta sentencia por sentencia sin generar un archivo con el código traducido.', a: true, e: 'Esa es la diferencia con el compilador, que guarda el resultado en un archivo.' },
      { q: 'Un traductor de un lenguaje de alto nivel a otro lenguaje de alto nivel se llama…', o: ['transpilador', 'ensamblador', 'preprocesador', 'cargador'], e: 'Permite portabilidad entre lenguajes, por ejemplo de TypeScript a JavaScript.' },
      { q: 'La fase que une los módulos objeto en un único ejecutable es…', o: ['el enlace', 'la carga', 'la optimización', 'el análisis léxico'], e: 'El enlazador unifica los módulos, organiza la memoria y genera el ejecutable final.' },
      { q: 'Usar una variable que nunca se declaró es un error de nivel…', o: ['semántico', 'léxico', 'sintáctico', 'de síntesis'], e: 'La sentencia está bien formada, pero el identificador no tiene significado en ese contexto.' },
      { q: 'Escribir una sentencia sin el punto y coma final es un error…', o: ['sintáctico', 'léxico', 'semántico', 'de optimización'], e: 'Todos los tokens son válidos, pero la estructura no respeta la gramática del lenguaje.' }
    ]
  });

  // ============================================================ UNIDAD 2: gramáticas regulares y ER
  NEW.add({
    id: 'r0', sec: 'regulares', n: 1,
    title: 'Gramáticas regulares',
    sub: 'Formato de las reglas, forma normal FNC3 y equivalencia entre gramáticas regulares por derecha y por izquierda.',
    src: 'Clase 9 · Gramática regular · QUIZ-9 y QUIZ-10',
    body: html`
<h2>Qué es una GR</h2>
<p>Son gramáticas de <strong>tipo 3</strong>. Sus reglas tienen la forma <code>N₁ → wN₂</code> (regular por derecha), <code>N₁ → N₂w</code> (regular por izquierda) o <code>N → w</code>, pero <em>no ambos formatos a la vez</em>. Generan solo lenguajes regulares y describen el nivel léxico de un lenguaje. El modelo que acepta estos lenguajes es el autómata finito.</p>
<h2>Forma normal FNC3</h2>
<p>Las reglas quedan así: por derecha <code>N₁ → tN₂</code>, por izquierda <code>N₁ → N₂t</code>, y de cualquier lado <code>N → t</code>, con t terminal. Puede existir S → λ si S no aparece a la derecha de ninguna regla.</p>
<ol>
  <li>Eliminar las reglas innecesarias y las de redenominación (N₁ → N₂).</li>
  <li>Si λ ∈ L(GR) y S aparece a la derecha: crear un axioma nuevo S₁ con S₁ → S | λ.</li>
  <li>Eliminar las reglas de borrado N → λ sustituyendo lo que resultaría sin el λ.</li>
  <li>Reducir a uno la longitud de las secuencias de terminales, agregando no terminales.</li>
</ol>
<h2>De regular por izquierda a regular por derecha</h2>
<p>Los dos formatos son equivalentes. Se arma un grafo con un nodo por no terminal y otro para λ: cada regla <code>N₁ → N₂t</code> es un arco de N₁ a N₂ rotulado t, y cada <code>N → t</code> un arco de N a λ. Se <strong>intercambian las etiquetas de S y λ</strong>, se <strong>invierten los arcos</strong> y se vuelve a escribir cada arco como regla.</p>`,
    quiz: [
      { vf: true, q: 'Una gramática regular puede mezclar reglas regulares por derecha y por izquierda en la misma gramática.', a: false,
        e: 'Puede ser por derecha o por izquierda, pero no ambas a la vez. Mezclarlas puede generar lenguajes que no son regulares.',
        j: 'Una GR tiene todas sus reglas con el no terminal del mismo lado (todas por derecha o todas por izquierda).' },
      { vf: true, q: 'Las gramáticas regulares y las regulares por izquierda generan la misma clase de lenguajes.', a: true, e: 'Los dos formatos son equivalentes y se convierten uno en otro con el método del grafo.' },
      { q: 'La regla A → aB, con a terminal y B no terminal, es una regla…', o: ['regular por derecha', 'regular por izquierda', 'de borrado', 'de redenominación'], e: 'El no terminal queda como sufijo: A → aB es regular por derecha.' },
      { q: 'Para pasar de regular por izquierda a regular por derecha con el método del grafo, hay que…', o: ['intercambiar las etiquetas de S y λ e invertir los arcos', 'agregar un sumidero', 'eliminar el axioma', 'duplicar los estados finales'], e: 'Ese es el algoritmo de la cátedra: se intercambian las etiquetas de los nodos S y λ y se invierte el sentido de todos los arcos.' },
      { q: 'La regla B → C, con ambos no terminales, es una regla de…', o: ['redenominación', 'borrado', 'terminal', 'axioma'], e: 'N₁ → N₂ solo cambia el nombre del no terminal. Hay que eliminarlas para llegar a la FNC3.' }
    ]
  });

  NEW.add({
    id: 'r1', sec: 'regulares', n: 2,
    title: 'Expresiones regulares',
    sub: 'Definición, operadores, propiedades, sistema de ecuaciones características de una GR y lema de Arden.',
    src: 'Clases 10 a 12 · Expresiones regulares · QUIZ-11 y QUIZ-12',
    body: html`
<h2>Definición</h2>
<p>Las ER se definen sobre un alfabeto Σ con los símbolos especiales <code>+ * . Φ λ ( )</code>:</p>
<ol>
  <li>Φ, λ y todo x ∈ Σ son ER.</li>
  <li>Si E₁ y E₂ son ER, también lo son E₁ + E₂ (unión) y E₁ . E₂ (concatenación).</li>
  <li>Si E es ER, también lo son E* (clausura) y (E).</li>
</ol>
<p>La prioridad de los operadores es: clausura, concatenación y unión. Se usan para describir patrones de texto (grep, awk, regex), para el léxico de los lenguajes de programación y están asociadas a los LR, las GR y los AF.</p>
<table><thead><tr><th>ER</th><th>Lenguaje</th></tr></thead><tbody>
<tr><td><code>x.y*</code></td><td>una x seguida de cero o más y</td></tr>
<tr><td><code>(x+y)*.x.y.x</code></td><td>palabras sobre {x, y} que terminan en xyx</td></tr>
<tr><td><code>(x.x)*</code></td><td>cantidad par de x (incluida la vacía)</td></tr>
</tbody></table>
<h2>Propiedades</h2>
<ul>
  <li>Φ* = λ · E.E* = E*.E · E* = λ + E.E*</li>
  <li>(E₁ + E₂)* = (E₁* . E₂*)* = (E₁* . E₂)* . E₁*</li>
</ul>
<h2>Del sistema de ecuaciones a la ER</h2>
<p>Dada una GR por derecha en FNC3, cada no terminal X se iguala a la unión de sus partes derechas (reemplazando <code>|</code> por <code>+</code> y escribiendo la concatenación con <code>.</code>). Cada ecuación tiene la forma <strong>X = R + T.X</strong> y su solución es el <strong>lema de Arden</strong>: <strong>X = T*.R</strong>. La ER del lenguaje es la solución del axioma.</p>
<p>Ejemplo: con C = c.C + c se obtiene C = c*.c; con B = c.B + a, B = c*.a; con A = b.A + a.B, A = b*.a.c*.a. Entonces S = a.A + b.B + c.C = a.b*.a.c*.a + b.c*.a + c.c*.c.</p>
<h3>Probalo</h3>${lab('er')}`,
    quiz: [
      { vf: true, q: 'Toda expresión regular representa un lenguaje que también puede generarse con una gramática regular.', a: true, e: 'ER, GR y AF son formalismos equivalentes: representan la clase de los lenguajes regulares.' },
      { vf: true, q: 'La expresión regular (a+b)* representa solamente palabras con igual cantidad de a y de b.', a: false,
        e: '(a+b)* es todo Σ* sobre {a, b}: cualquier palabra, con cualquier cantidad de a y de b, incluida λ. Contar igual cantidad de símbolos no es un lenguaje regular.',
        j: '(a+b)* genera todas las palabras sobre {a, b}, sin ninguna restricción sobre las cantidades de a y de b.' },
      { q: '¿Qué palabra pertenece al lenguaje de x.y*?', o: ['xyyy', 'yx', 'xyx', 'λ'], e: 'Empieza con una sola x y sigue con cualquier cantidad de y. λ no tiene la x obligatoria.' },
      { q: 'Según el lema de Arden, la solución de X = R + T.X es…', o: ['X = T*.R', 'X = R*.T', 'X = R.T*', 'X = (R + T)*'], e: 'Se aplica la estrella a T y se posconcatena con R: T*.R.' },
      { q: 'El orden de prioridad de los operadores de una ER, de mayor a menor, es…', o: ['clausura, concatenación, unión', 'unión, concatenación, clausura', 'concatenación, clausura, unión', 'unión, clausura, concatenación'], e: 'Primero se aplica * a lo más cercano, luego la concatenación y por último la unión.' },
      { q: 'La clausura de Kleene de una ER siempre incluye a…', o: ['λ', 'Φ', 'la ER misma únicamente', 'ningún elemento'], e: 'R* = R⁰ ∪ R¹ ∪ …, y R⁰ = {λ}.' }
    ]
  });

  NEW.add({
    id: 'r2', sec: 'regulares', n: 3,
    title: 'Derivadas, propiedades de los LR y lema del bombeo',
    sub: 'Derivada de una ER, gramática de una ER, propiedades de los lenguajes regulares y cómo probar que un lenguaje no es regular.',
    src: 'Clase 21 · Propiedades de los LR · QUIZ-21',
    body: html`
<h2>Derivada de una ER</h2>
<p>La derivada de E respecto de x es D<sub>x</sub>(E) = { w : x.w ∈ E }: las palabras de E que empiezan con x, sin ese prefijo.</p>
<ul>
  <li>D<sub>x</sub>(Φ) = Φ · D<sub>x</sub>(x) = λ · D<sub>x</sub>(λ) = Φ · D<sub>x</sub>(y) = Φ si y ≠ x.</li>
  <li>D<sub>x</sub>(E₁ + E₂) = D<sub>x</sub>(E₁) + D<sub>x</sub>(E₂).</li>
  <li>D<sub>x</sub>(E₁ . E₂) = D<sub>x</sub>(E₁) . E₂ + f(E₁) . D<sub>x</sub>(E₂), con f(E₁) = λ si λ ∈ E₁ y Φ si no.</li>
  <li>D<sub>x</sub>(E*) = D<sub>x</sub>(E) . E*.</li>
</ul>
<p>Con las derivadas distintas de E₀ se arma la GR: los no terminales son E₀ y las derivadas, y por cada D<sub>x</sub>(E₁) = E₂ se crea E₁ → xE₂ (y E₁ → x si λ ∈ D<sub>x</sub>(E₁)).</p>
<h2>Propiedades de los LR</h2>
<ul>
  <li>Todo lenguaje finito es regular.</li>
  <li>Todo LR tiene un AF que lo acepta y una GR que lo genera.</li>
  <li>Los LR son cerrados para unión, concatenación, Kleene, estrella positiva, inversa, complemento e intersección.</li>
</ul>
<h2>Lema del bombeo</h2>
<p>Si L es regular y lo acepta un AFD de n estados, toda w ∈ L con |w| ≥ n se escribe w = xyz con <strong>|y| &gt; 0</strong>, <strong>|xy| ≤ n</strong> y <strong>xyⁱz ∈ L para todo i ≥ 0</strong>. Se usa por contradicción para probar que un lenguaje <em>no</em> es regular: por ejemplo, aᵏbᵏ no lo es, porque al bombear la parte de las a se rompe el equilibrio con las b.</p>`,
    quiz: [
      { vf: true, q: 'Todo lenguaje finito es un lenguaje regular.', a: true, e: 'Se puede escribir como la unión finita de sus palabras, y la unión de ER de una sola palabra es una ER.' },
      { vf: true, q: 'El lema del bombeo permite demostrar que un lenguaje es regular.', a: false,
        e: 'Es una condición necesaria: sirve para demostrar que un lenguaje NO es regular. Que cumpla el lema no prueba que sea regular.',
        j: 'El lema del bombeo se usa por contradicción para probar que un lenguaje no es regular; no alcanza para probar lo contrario.' },
      { q: '¿Cuánto vale D_x(x), la derivada del símbolo x respecto de x?', o: ['λ', 'Φ', 'x', 'x*'], e: 'Las palabras de {x} que empiezan con x, sin ese prefijo, son solo la palabra vacía.' },
      { q: 'Los lenguajes regulares NO son cerrados respecto de…', o: ['ninguna de las operaciones de la lista', 'el complemento', 'la intersección', 'la unión'], e: 'Son cerrados para unión, concatenación, Kleene, estrella positiva, inversa, complemento e intersección.' },
      { q: 'El lenguaje aⁿbⁿ (n ≥ 1) …', o: ['no es regular', 'es regular', 'es finito', 'es regular solo si n es par'], e: 'Un AF no puede contar la cantidad de a para igualarla con las b. Se prueba con el lema del bombeo.' }
    ]
  });

  // ============================================================ UNIDAD 2: autómatas
  NEW.add({
    id: 'm1', sec: 'automatas', n: 1,
    title: 'Máquinas de estados finitos (MEF)',
    sub: 'Componentes, funcionamiento, modelos de Moore y de Mealy, configuración.',
    src: 'Clases 13 y 14 · MEF · QUIZ-13 y QUIZ-14',
    body: html`
<h2>Qué es una MEF</h2>
<p>Una MEF es un caso particular de máquina de Turing que produce una secuencia de salida de igual longitud que la de entrada. La salida no depende solo de la entrada sino también del <strong>estado</strong> en el que está la máquina.</p>
<table><thead><tr><th>Componente</th><th>Qué es</th></tr></thead><tbody>
<tr><td>Cinta finita de entrada</td><td>Contiene los símbolos que hay que procesar.</td></tr>
<tr><td>Cabezal de lectura</td><td>Empieza en el primer símbolo y se mueve a la derecha después de leer.</td></tr>
<tr><td>Cinta de salida</td><td>Donde se escriben los símbolos de salida.</td></tr>
<tr><td>Control y estados</td><td>Conjunto finito y no vacío de estados y el componente que determina las acciones.</td></tr>
</tbody></table>
<p>Definición formal: <strong>MEF = ⟨Q, Σ<sub>E</sub>, Σ<sub>S</sub>, f, g⟩</strong>, con f: Q × Σ<sub>E</sub> → Q (transición) y g la función de salida.</p>
<h2>Moore y Mealy</h2>
<table><thead><tr><th></th><th>Mealy</th><th>Moore</th></tr></thead><tbody>
<tr><td>Salida</td><td>g: Q × Σ<sub>E</sub> → Σ<sub>S</sub></td><td>g: Q → Σ<sub>S</sub></td></tr>
<tr><td>Depende de</td><td>el estado actual y el símbolo leído</td><td>el estado al que se transiciona</td></tr>
<tr><td>Momento</td><td>instantánea: se escribe antes de cambiar de estado</td><td>con retardo: primero se transiciona y después se escribe</td></tr>
</tbody></table>
<p>La <strong>configuración</strong> de una MEF es la terna: estado actual, secuencia que falta leer y secuencia escrita hasta el momento.</p>`,
    quiz: [
      { vf: true, q: 'En una MEF de tipo Moore la salida depende del estado al que se transiciona.', a: true, e: 'Su función de salida es g: Q → Σ_S: primero se transiciona y después se escribe la salida del nuevo estado.' },
      { vf: true, q: 'En una MEF de tipo Mealy la salida depende únicamente del estado, sin importar el símbolo leído.', a: false,
        e: 'Eso describe a Moore. En Mealy la salida depende del estado actual y del símbolo leído: g: Q × Σ_E → Σ_S.',
        j: 'La función de salida de Mealy es g: Q × Σ_E → Σ_S, así que depende también del símbolo leído.' },
      { q: 'La configuración de una MEF está formada por…', o: ['el estado actual, lo que falta leer y lo escrito en la salida', 'solo el estado actual', 'la pila y el estado', 'la cinta y la posición del cabezal'], e: 'Es la terna que describe el instante de la máquina.' },
      { q: 'La función de transición de una MEF tiene la forma…', o: ['f: Q × Σ_E → Q', 'f: Q → Σ_S', 'f: Q × Σ_S → Q', 'f: Σ_E → Σ_S'], e: 'A partir del estado y del símbolo leído se obtiene el nuevo estado.' }
    ]
  });

  NEW.add({
    id: 'a1', sec: 'automatas', n: 2,
    title: 'Autómata finito determinista',
    sub: 'Definición, función extendida, lenguaje aceptado, conexo, completo, sumidero, equivalencia y minimización.',
    src: 'Clases 15 a 17 · AFD · QUIZ-15, QUIZ-18',
    body: html`
<h2>Definición</h2>
<p>Un AF es una MEF de tipo Moore con dos salidas (acepta o rechaza), integradas en los estados. <strong>AF = ⟨Q, Σ, q₀, F, f⟩</strong> con f: Q × Σ → Q. Lee un símbolo por vez; si llega a un estado de F con toda la entrada leída, la palabra se <strong>acepta</strong>. Si llega a un estado sin transición definida, el AF se <strong>bloquea</strong> y rechaza. Todo LR tiene un AF que lo acepta y rechaza su complemento: el problema de los LR siempre tiene solución.</p>
<p>La <strong>función extendida</strong> f′: Q × Σ* → Q se define por f′(q, λ) = q y f′(q, xw) = f′(f(q, x), w). Entonces L(AFD) = { w : f′(q₀, w) ∈ F }.</p>
<h2>Propiedades de un AFD</h2>
<ul>
  <li><strong>Conexo</strong>: todos sus estados son accesibles desde el inicial. Para lograrlo se eliminan los inaccesibles.</li>
  <li><strong>Completo</strong>: todo estado tiene transición con cada símbolo. Para completarlo se envían las faltantes a un <strong>estado sumidero</strong> (no final, y con todas las transiciones a sí mismo).</li>
  <li><strong>Equivalentes</strong>: aceptan el mismo lenguaje.</li>
</ul>
<h2>Minimización</h2>
<p>El AFD mínimo tiene la menor cantidad de estados. Dos estados son <strong>equivalentes</strong> si para toda palabra w ambos llegan o ninguno llega a un estado final. Se calculan las particiones de equivalencia de orden N: se parte de {finales, no finales} y se separa mientras los estados vayan a clases distintas con algún símbolo. El proceso se estabiliza en K − 1 pasos para K estados.</p>
<h2>Cómo diseñar uno</h2>
<ol>
  <li>Decidí qué tiene que <strong>recordar</strong> cada estado (por ejemplo, «leí xy»).</li>
  <li>Dibujá las transiciones que <strong>avanzan</strong> hacia la aceptación.</li>
  <li>Completá las que <strong>reinician o retroceden</strong>: en un AFD toda combinación estado-símbolo tiene destino.</li>
</ol>
<h3>Simulador</h3>${lab('afd')}`,
    quiz: [
      { vf: true, q: 'En un autómata finito determinista completo, desde cada estado sale exactamente una transición por cada símbolo del alfabeto.', a: true, e: 'La función de transición es total y determinista: f(q, a) tiene un único valor para cada par.' },
      { vf: true, q: 'Un AFD acepta una palabra si pasa por algún estado de aceptación mientras la lee.', a: false,
        e: 'Acepta solo si el estado en el que termina de leer la palabra es de aceptación. Pasar por uno en el camino no alcanza.',
        j: 'Lo que decide la aceptación es el estado final, después de consumir todo el input, y no los estados intermedios.' },
      { vf: true, q: 'Para complementar un AF hace falta que sea determinista y completo; después se intercambian los estados finales con los no finales.', a: true, e: 'Si el AF no fuera completo o fuera no determinista, las palabras rechazadas por bloqueo no pasarían a ser aceptadas.' },
      { q: 'Un estado sumidero es aquel que…', o: ['no es final y transiciona a sí mismo con todos los símbolos', 'es inicial y final a la vez', 'solo tiene transiciones de salida', 'no tiene ninguna transición'], e: 'Es un estado de rechazo del que no se puede salir.' },
      { q: 'El AFD de la guía que detecta xyx, ¿en qué estado queda al leer «xyxy»?', o: ['q2', 'q3', 'q0', 'q1'], e: 'q0 –x→ q1 –y→ q2 –x→ q3 –y→ q2. Termina en q2, que no es de aceptación, por eso rechaza xyxy.' },
      { q: '¿Cuántos estados mínimos necesita un AFD que acepte palabras sobre {x, y} con cantidad par de x?', o: ['2', '1', '3', '4'], e: 'Alcanza con recordar la paridad: un estado «par» (inicial y de aceptación) y un estado «impar».' },
      { q: 'Un AFD es conexo cuando…', o: ['todos sus estados son accesibles desde el inicial', 'tiene un solo estado final', 'todos sus estados son finales', 'no tiene bucles'], e: 'Los estados inaccesibles se eliminan sin cambiar el lenguaje aceptado.' }
    ]
  });

  NEW.add({
    id: 'a2', sec: 'automatas', n: 3,
    title: 'AFND, AF-λ y construcción del AFD',
    sub: 'Los tres modelos no deterministas, equivalencias, AF y gramática regular, clausura λ, destino y construcción de subconjuntos.',
    src: 'Clases 18, 19, 23 y 24 · AFND y AF-λ · QUIZ-19 a QUIZ-24',
    body: html`
<h2>Los tres modelos no deterministas</h2>
<table><thead><tr><th>Modelo</th><th>Transición</th></tr></thead><tbody>
<tr><td>AFND</td><td>f: Q × Σ → 2<sup>Q</sup>, con un conjunto Q₀ de estados iniciales</td></tr>
<tr><td>AF-λ</td><td>f: Q × (Σ ∪ {λ}) → 2<sup>Q</sup>: puede cambiar de estado sin leer</td></tr>
<tr><td>AF-Lazy</td><td>f: Q × Σ* → 2<sup>Q</sup>: puede leer una palabra entera</td></tr>
</tbody></table>
<p>Los tres son <strong>equivalentes</strong> entre sí y equivalentes al AFD: todo AF no determinista tiene un AFD equivalente. Un AFND con varios iniciales pasa a AF-λ agregando un inicial nuevo con transiciones λ; un Lazy se parte en transiciones de un símbolo con estados nuevos. Si hay varios finales conviene unificarlos con transiciones λ.</p>
<h2>AF y gramática regular</h2>
<ul>
  <li><strong>AF → GR</strong>: Σ<sub>N</sub> = Q, S = q₀; por cada f(q, w) = p, la regla q → wp; y q → λ si q ∈ F.</li>
  <li><strong>GR → AF</strong>: Q = Σ<sub>N</sub> ∪ {E}, q₀ = S, F = {E}; N₁ → wN₂ da f(N₁, w) = N₂ y N → w da f(N, w) = E.</li>
</ul>
<h2>Del AF-λ al AFD</h2>
<ol>
  <li><strong>Clausura-λ(T)</strong>: T más todos los estados alcanzables desde T con una o más transiciones λ.</li>
  <li><strong>Destino(T, x)</strong>: los estados a los que lleva T al leer x.</li>
  <li>El inicial del AFD es Clausura-λ({q₀}). Cada conjunto nuevo se arma como Clausura-λ(Destino(T, x)). Se repite hasta que no aparezcan conjuntos nuevos; son finales los conjuntos con algún final.</li>
</ol>
<h2>Complejidad</h2>
<p>Con el método de Thompson el AF-λ tiene a lo sumo 2·|r| estados. El AFD equivalente tiene a lo sumo 2<sup>|Q₁|</sup>. El AFD acepta o rechaza w en exactamente |w| transiciones; el AF-λ necesita del orden de |r|·|w|. El AFD es más rápido; el AF-λ, más chico.</p>`,
    quiz: [
      { vf: true, q: 'Todo AFND tiene un AFD equivalente que acepta el mismo lenguaje.', a: true, e: 'Se construye con el método de subconjuntos. El indeterminismo no agrega poder de reconocimiento a los autómatas finitos.' },
      { vf: true, q: 'Los autómatas finitos no deterministas reconocen más lenguajes que los deterministas.', a: false,
        e: 'Reconocen exactamente los mismos: los lenguajes regulares. El AFND puede ser más chico, pero no más potente.',
        j: 'Cada AFND se puede convertir en un AFD equivalente mediante el método de subconjuntos, por lo tanto aceptan los mismos lenguajes.' },
      { q: 'Si el AFND tiene 3 estados, ¿cuál es la cantidad máxima de estados del AFD equivalente?', o: ['8', '3', '6', '9'], e: 'Cada estado del AFD es un subconjunto de los 3 estados: 2³ = 8.' },
      { q: 'La clausura λ de un conjunto de estados T es el conjunto de estados alcanzables desde T…', o: ['sin consumir ningún símbolo', 'consumiendo un símbolo', 'solo con bucles sobre sí mismos', 'consumiendo cualquier palabra'], e: 'Incluye a T y a los estados que se alcanzan por transiciones λ encadenadas.' },
      { q: 'Al pasar de AF a gramática regular, ¿qué regla se agrega para cada estado final q?', o: ['q → λ', 'q → q', 'S → q', 'q → qF'], e: 'Los no terminales son los estados y cada final puede terminar la derivación con λ.' },
      { q: 'El estado inicial del AFD obtenido de un AF-λ es…', o: ['la clausura-λ del estado inicial', 'el conjunto vacío', 'el conjunto de todos los estados finales', 'el estado inicial sin cambios'], e: 'Hay que incluir todos los estados a los que se llega sin leer símbolos.' }
    ]
  });

  NEW.add({
    id: 'a3', sec: 'automatas', n: 4,
    title: 'Operaciones con AF y método de Thompson',
    sub: 'Unión, concatenación, Kleene, estrella positiva, inversa, complemento e intersección con autómatas, y del AF-λ de una ER.',
    src: 'Clases 19 a 22 · Operaciones con AF · QUIZ-21 y QUIZ-22',
    body: html`
<h2>Operaciones</h2>
<table><thead><tr><th>Operación</th><th>Construcción</th></tr></thead><tbody>
<tr><td>Unión</td><td>AF-Lazy con un inicial nuevo y transiciones λ a los iniciales de ambos.</td></tr>
<tr><td>Concatenación</td><td>Transiciones λ desde todos los finales del primero al inicial del segundo; inicial del primero y finales del segundo.</td></tr>
<tr><td>Estrella de Kleene</td><td>Inicial nuevo con λ al inicial viejo, y λ desde los finales al inicial viejo.</td></tr>
<tr><td>Estrella positiva</td><td>λ desde los finales al inicial; no se cambia el inicial.</td></tr>
<tr><td>Inversa</td><td>Se invierten todas las transiciones, el inicial pasa a ser el único final, y un inicial nuevo con λ a los finales viejos.</td></tr>
<tr><td>Complemento</td><td>El AF debe ser <strong>determinista y completo</strong>; se cambian finales por no finales.</td></tr>
<tr><td>Intersección</td><td>AF deterministas y completos; estados [q₁, q₂], inicial [q₁, q₂] y f([q₁, q₂], x) = [f₁(q₁, x), f₂(q₂, x)]; finales F₁ × F₂.</td></tr>
</tbody></table>
<h2>Método de Thompson</h2>
<p>Dada una ER, se construye un AF-λ por cada símbolo de Σ (y por λ si hace falta), se combinan según los operadores de la ER usando las plantillas de la unión, la concatenación y la clausura, y en cada paso se unifican los estados finales.</p>
<h2>Equivalencia ER, GR y AF</h2>
<p>De una ER se llega a un AF-λ por Thompson o a una GR por derivadas; del AF se vuelve a la GR por el algoritmo de la lección anterior; y de la GR se llega a la ER por el sistema de ecuaciones y el lema de Arden.</p>`,
    quiz: [
      { vf: true, q: 'Para obtener el complemento de un autómata finito hace falta que sea determinista y completo.', a: true, e: 'Solo así cada palabra termina en algún estado, y al intercambiar finales con no finales se invierte la aceptación.' },
      { vf: true, q: 'La intersección de dos AF se construye con el producto de estados y no requiere que los autómatas sean deterministas.', a: false,
        e: 'La construcción con pares [q₁, q₂] exige AF deterministas y completos para que cada par tenga una única transición por símbolo.',
        j: 'La función f([q₁, q₂], x) = [f₁(q₁, x), f₂(q₂, x)] solo está bien definida si ambos autómatas son deterministas y completos.' },
      { q: 'Para la unión de dos AF se agrega…', o: ['un estado inicial nuevo con transiciones λ a los dos iniciales', 'un estado final nuevo', 'un sumidero', 'transiciones λ entre los finales'], e: 'El resultado es un AF-λ (Lazy) que acepta las palabras de cualquiera de los dos lenguajes.' },
      { q: 'En la estrella positiva de un AF, ¿qué se agrega?', o: ['transiciones λ desde los finales al inicial', 'un inicial nuevo final', 'un sumidero', 'nada'], e: 'No se cambia el estado inicial: así λ no queda aceptada salvo que ya lo estuviera.' }
    ]
  });
})();
