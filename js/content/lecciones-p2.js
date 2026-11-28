/* Segundo parcial: Unidad 3 (GIC, formas normales, autómatas de pila) y Unidad 4 (máquina de Turing). */
(function () {
  const { html, lab } = NEW;

  // ============================================================ UNIDAD 3: GIC
  NEW.add({
    id: 'g1', sec: 'gic', n: 1,
    title: 'Gramáticas independientes del contexto: diseño y operaciones',
    sub: 'Definición, artificios de diseño y operaciones con GIC: unión, concatenación, Kleene, estrella positiva e inversa.',
    src: 'Clases 25 y 27 · GIC · QUIZ-27',
    body: html`
<h2>Definición</h2>
<p>Una GIC es <strong>⟨Σ<sub>N</sub>, Σ<sub>T</sub>, P, S⟩</strong> con reglas de la forma <strong>N → β</strong>, con N ∈ Σ<sub>N</sub> y β ∈ (Σ<sub>N</sub> ∪ Σ<sub>T</sub>)*. Pertenece al tipo 2 de la jerarquía de Chomsky, describe el <strong>nivel sintáctico</strong> y el modelo que la reconoce es el autómata de pila.</p>
<h2>Cómo diseñar una GIC para un lenguaje</h2>
<ol>
  <li><strong>Adaptación</strong> de una gramática conocida. Por ejemplo, aⁿbᵐ con n &gt; m se obtiene agregando al esquema de aⁿbⁿ una regla que produzca al menos una a de más.</li>
  <li><strong>Mezcla</strong> de gramáticas: se juntan las reglas de ambas con el mismo axioma, cuidando los símbolos de cada una.</li>
  <li><strong>Operaciones</strong> con GIC (abajo).</li>
</ol>
<h2>Operaciones con GIC</h2>
<table><thead><tr><th>Operación</th><th>Nueva gramática G₃</th></tr></thead><tbody>
<tr><td>Unión</td><td>Σ<sub>N3</sub> = Σ<sub>N1</sub> ∪ Σ<sub>N2</sub> ∪ {S₃}, P₃ = P₁ ∪ P₂ ∪ {S₃ → S₁ | S₂}</td></tr>
<tr><td>Concatenación</td><td>P₃ = P₁ ∪ P₂ ∪ {S₃ → S₁S₂}</td></tr>
<tr><td>Estrella de Kleene</td><td>P₃ = P₁ ∪ {S₃ → S₁S₃ | λ}</td></tr>
<tr><td>Estrella positiva</td><td>P₃ = P₁ ∪ {S₃ → S₁S₃ | S₁}</td></tr>
<tr><td>Inversa</td><td>Se invierte cada parte derecha: N → β⁻¹</td></tr>
</tbody></table>`,
    quiz: [
      { vf: true, q: 'Las reglas de una GIC tienen un único no terminal en el lado izquierdo.', a: true, e: 'Esa es la restricción del tipo 2: N → β con N ∈ Σ_N y β ∈ (Σ_N ∪ Σ_T)*.' },
      { vf: true, q: 'Para la concatenación de dos GIC se agrega la regla S₃ → S₁ | S₂.', a: false,
        e: 'Esa es la unión. La concatenación usa S₃ → S₁S₂.',
        j: 'S₃ → S₁ | S₂ genera L(G₁) ∪ L(G₂); la concatenación se logra con S₃ → S₁S₂.' },
      { q: 'La producción S → aSb | ab genera el lenguaje…', o: ['aⁿbⁿ con n ≥ 1', 'a*b*', 'cualquier palabra sobre {a, b}', '(ab)*'], e: 'Cada paso agrega una a y una b a los extremos, manteniendo la igualdad de cantidades.' },
      { q: 'Para la estrella de Kleene de L(G₁) se agrega a las reglas de G₁…', o: ['S₃ → S₁S₃ | λ', 'S₃ → S₁ | λ', 'S₃ → S₁S₃', 'S₃ → λ'], e: 'La recursión repite S₁ cuantas veces haga falta y λ cierra con cero repeticiones.' },
      { q: 'El nivel del lenguaje que describe una GIC es el…', o: ['sintáctico', 'léxico', 'semántico', 'pragmático'], e: 'Las GIC describen la estructura de las frases; el nivel léxico lo describen las GR.' }
    ]
  });

  NEW.add({
    id: 'g2', sec: 'gic', n: 2,
    title: 'Árboles de derivación, ambigüedad, BNF y diagramas de sintaxis',
    sub: 'Árbol de derivación, árbol total del lenguaje, ambigüedad, notación BNF y diagramas de sintaxis.',
    src: 'Clase 26 y 28 · Árboles, ambigüedad, DS, BNF · QUIZ-28 y QUIZ-32',
    body: html`
<h2>Árbol de derivación</h2>
<ol>
  <li>Cada nodo tiene una etiqueta y la raíz es el axioma.</li>
  <li>Los nodos que no son hojas tienen etiquetas de Σ<sub>N</sub>; las hojas, de Σ<sub>T</sub> ∪ {λ}.</li>
  <li>Si un nodo N tiene hijos N₁ … Nₘ, entonces N → N₁ … Nₘ ∈ P.</li>
</ol>
<p>El árbol se recorre en <strong>preorden</strong>. El <strong>árbol total</strong> de un lenguaje contiene todas sus palabras: si es finito, el lenguaje es finito; si no tiene hojas, el lenguaje es Φ.</p>
<h2>Ambigüedad</h2>
<p>Una GIC es <strong>ambigua</strong> si alguna palabra tiene más de un árbol de derivación (usando siempre el mismo criterio, izquierda o derecha). La ambigüedad es una propiedad de la gramática, no del lenguaje: se corrige introduciendo no terminales que eliminen los árboles no deseados, y no existe un algoritmo general para hacerlo. Si no se puede, el lenguaje es <strong>inherentemente ambiguo</strong>.</p>
<table><thead><tr><th>E → E + E | E * E | id</th><th>Problema</th></tr></thead><tbody>
<tr><td>id + id * id</td><td>Dos árboles: (id+id)*id o id+(id*id). Se arregla con niveles de precedencia.</td></tr>
</tbody></table>
<h2>BNF</h2>
<ul>
  <li><code>&lt; &gt;</code> encierran los no terminales, <code>::=</code> reemplaza a la flecha y <code>|</code> separa alternativas.</li>
  <li><code>{ }</code> encierran lo que se repite (A → Aβ | λ pasa a ⟨A⟩ ::= {β}).</li>
  <li><code>[ ]</code> encierran lo optativo (A → β | λ pasa a ⟨A⟩ ::= [β]).</li>
  <li><code>( )</code> agrupan alternativas con prefijo o sufijo común.</li>
</ul>
<h2>Diagramas de sintaxis</h2>
<p>Representación gráfica del nivel sintáctico: el círculo alargado es un componente léxico (terminal), el rectángulo una estructura con su propio diagrama (no terminal) y la flecha indica qué sigue.</p>`,
    quiz: [
      { vf: true, q: 'Una gramática es ambigua si existe una palabra del lenguaje con más de un árbol de derivación.', a: true, e: 'Esa es la definición: la ambigüedad es una propiedad de la gramática, no del lenguaje.' },
      { vf: true, q: 'Si una gramática es ambigua, el lenguaje que genera no puede ser generado por ninguna gramática no ambigua.', a: false,
        e: 'Muchos lenguajes tienen una gramática ambigua y otra equivalente sin ambigüedad (las expresiones aritméticas con precedencia). Solo algunos son inherentemente ambiguos.',
        j: 'La ambigüedad es de la gramática y se puede eliminar reescribiéndola, salvo en los lenguajes inherentemente ambiguos.' },
      { vf: true, q: 'Las hojas de un árbol de derivación pueden estar etiquetadas con terminales o con λ.', a: true, e: 'Las hojas están en Σ_T ∪ {λ}; los nodos internos, en Σ_N.' },
      { q: 'En BNF, las llaves { } se usan para encerrar…', o: ['secuencias que se repiten', 'secuencias optativas', 'no terminales', 'alternativas con prefijo común'], e: 'La regla recursiva A → Aβ | λ se escribe ⟨A⟩ ::= {β}.' },
      { q: 'En BNF, los corchetes [ ] se usan para…', o: ['lo optativo', 'lo que se repite', 'los terminales', 'las producciones recursivas'], e: 'A → β | λ se escribe ⟨A⟩ ::= [β].' },
      { q: '¿Qué se necesita para probar que una gramática es ambigua?', o: ['Una palabra con dos árboles de derivación distintos', 'Una palabra que no se pueda derivar', 'Una producción recursiva', 'Un no terminal inútil'], e: 'Alcanza un solo ejemplo de palabra con dos árboles.' }
    ]
  });

  NEW.add({
    id: 'g3', sec: 'gic', n: 3,
    title: 'Simplificación, FNC, FNG y factorización',
    sub: 'Reglas innecesarias, de borrado y de redenominación; forma normal de Chomsky y de Greibach; recursividad por izquierda; factorización.',
    src: 'Clases 29, 31 y 33 · FNC, FNG · QUIZ-31, QUIZ-33 y QUIZ-36',
    body: html`
<h2>Simplificar una GIC</h2>
<ol>
  <li><strong>Eliminar las reglas innecesarias</strong>: las que no cumplen S ⇒* αNβ y N ⇒* w con w ∈ Σ<sub>T</sub>*, y las de la forma N → N.</li>
  <li><strong>Palabra vacía</strong>: si S ⇒* λ y S aparece a la derecha, crear S₁ con S₁ → S | λ.</li>
  <li><strong>Eliminar reglas de borrado</strong> N → λ: calcular el conjunto A de no terminales anulables y sustituir por las reglas que resultan de omitirlos.</li>
  <li><strong>Eliminar reglas de redenominación</strong> N₁ → N₂.</li>
</ol>
<h2>Forma normal de Chomsky (FNC)</h2>
<p>Reglas A → BC o A → a. Se obtiene así: (1) GIC simplificada; (2) reemplazar los terminales de las partes derechas largas por no terminales nuevos (N<sub>a</sub> → a); (3) reducir la longitud de las reglas con más de dos no terminales agregando no terminales auxiliares.</p>
<h2>Forma normal de Greibach (FNG)</h2>
<p>Reglas <strong>N → tW</strong> con t terminal y W ∈ Σ<sub>N</sub>*. Pasos: (1) simplificar; (2) <strong>eliminar la recursividad por izquierda</strong>; (3) sustituir para que todas empiecen con terminal; (4) reemplazar los terminales que no sean el primero por no terminales nuevos.</p>
<p>La recursividad directa <code>N → Nα₁ | … | Nαₙ | β₁ | … | βₘ</code> se reemplaza por <code>N → β₁N′ | … | βₘN′</code> y <code>N′ → α₁N′ | … | αₙN′ | λ</code>.</p>
<h2>Factorización por izquierda</h2>
<p>Si <code>N → βα₁ | βα₂ | … | βαₖ</code> (prefijo común), se cambia por <code>N → βN′</code> y <code>N′ → α₁ | … | αₖ</code>. Elimina la indeterminación al elegir qué regla aplicar.</p>`,
    quiz: [
      { vf: true, q: 'En la forma normal de Chomsky, cada producción tiene un terminal o exactamente dos no terminales a la derecha.', a: true, e: 'Las formas permitidas son A → BC y A → a.' },
      { vf: true, q: 'Eliminar la recursividad por izquierda es un paso necesario para llegar a la forma normal de Chomsky.', a: false,
        e: 'Ese paso corresponde a la forma normal de Greibach. Para la FNC alcanza con simplificar y reducir la longitud de las reglas.',
        j: 'La FNC admite recursividad por izquierda; el paso de eliminarla pertenece al algoritmo de la FNG.' },
      { q: 'Una producción A → aBC está en forma normal de…', o: ['Greibach', 'Chomsky', 'ninguna de las dos', 'ambas'], e: 'Empieza con un terminal seguido de no terminales: es la forma de Greibach. En Chomsky no se permite un terminal junto con no terminales.' },
      { q: 'La producción A → BCD, ¿cumple la forma normal de Chomsky?', o: ['No: tiene tres no terminales', 'Sí', 'Sí, si D es λ', 'Solo si A es el símbolo inicial'], e: 'La FNC admite exactamente dos no terminales. Se divide con un no terminal auxiliar: A → BX, X → CD.' },
      { q: 'Si S aparece a la derecha de alguna regla y λ pertenece al lenguaje, se debe…', o: ['introducir un axioma nuevo S₁ con S₁ → S | λ', 'eliminar S', 'agregar S → S', 'duplicar el lenguaje'], e: 'El artificio evita que S aparezca a la derecha de la regla de borrado.' },
      { q: 'La factorización por izquierda se aplica cuando…', o: ['varias reglas del mismo no terminal tienen un prefijo común', 'hay reglas de borrado', 'hay no terminales inútiles', 'el axioma aparece a la derecha'], e: 'N → βα₁ | βα₂ pasa a N → βN′ y N′ → α₁ | α₂.' }
    ]
  });

  // ============================================================ UNIDAD 3: autómatas de pila
  NEW.add({
    id: 'ap1', sec: 'pila', n: 1,
    title: 'Autómatas de pila',
    sub: 'Definición, funcionamiento, convención de la pila, configuración, criterios de aceptación y cambio de criterio.',
    src: 'Clase 29 y 35 · Autómata de pila · QUIZ-29',
    body: html`
<h2>Qué agrega la pila</h2>
<p>El AP es un caso particular de máquina de Turing y también un AF con una <strong>cinta auxiliar infinita de apilamiento</strong>. Resuelve el problema de aceptación de los lenguajes de tipo 2 (LIC). La cinta de entrada termina con un símbolo de fin de cadena Δ y la pila empieza con el símbolo z₀.</p>
<ol>
  <li>Lee un símbolo de entrada (o λ).</li>
  <li>Descarga (POP) un símbolo del tope de la pila (o λ).</li>
  <li>Según el estado, el símbolo leído y el descargado, <strong>carga</strong> (PUSH) una secuencia de símbolos y pasa a un nuevo estado.</li>
</ol>
<p>Se repite hasta llegar a un estado final (palabra aceptada) o hasta un estado sin transición definida (el AP se <strong>bloquea</strong> y rechaza). Una palabra rechazada es la que bloquea al modelo.</p>
<h2>Definición formal</h2>
<p><strong>AP = ⟨Q, Σ<sub>E</sub>, Σ<sub>P</sub>, q₀, z₀, F, f⟩</strong>, con f: (Q − F) × (Σ<sub>E</sub> ∪ {Δ, λ}) × Σ<sub>P</sub>* → 2<sup>Q × Σ<sub>P</sub>*</sup>. Se escribe con tabla de transición: estado actual, símbolo que lee, lo que saca de la pila, estado nuevo y lo que agrega. Al apilar x₁x₂…xₙ entra de derecha a izquierda, así que x₁ queda en el tope.</p>
<p>La <strong>configuración</strong> es: estado actual, contenido de la pila y lo que falta leer de la entrada.</p>
<h2>Criterios de aceptación</h2>
<ul>
  <li><strong>Por estado final</strong>: se acepta al leer el fin de cadena y llegar a un estado final.</li>
  <li><strong>Por pila vacía</strong>: se acepta al leer el fin de cadena con la pila vacía.</li>
  <li>De estado final a pila vacía: se agrega un autolazo (λ, zᵢ, λ) para vaciar la pila. De pila vacía a estado final: se agregan transiciones (Δ, z₀, λ) hacia un estado final nuevo. Los dos criterios son equivalentes.</li>
</ul>
<h2>Determinismo</h2>
<p>Los AP son <strong>no deterministas por naturaleza</strong>: los AP deterministas reconocen una clase estrictamente menor, así que no todo AP no determinista tiene un equivalente determinista.</p>
`,
    quiz: [
      { vf: true, q: 'Un AP con aceptación por pila vacía tiene un equivalente que acepta por estado final.', a: true, e: 'Se agregan transiciones (Δ, z₀, λ) desde los estados de aceptación hacia un estado final nuevo.' },
      { vf: true, q: 'Todo autómata de pila no determinista tiene un autómata de pila determinista equivalente.', a: false,
        e: 'A diferencia del AF y de la MT, el AP es no determinista por naturaleza: los AP deterministas reconocen menos lenguajes.',
        j: 'Hay lenguajes independientes del contexto que no pueden ser reconocidos por un AP determinista, así que el indeterminismo agrega poder.' },
      { vf: true, q: 'Un autómata de pila no determinista y una gramática independiente del contexto describen los mismos lenguajes.', a: true, e: 'Son formalismos equivalentes: describen los LIC.' },
      { q: '¿Qué estructura de memoria agrega un autómata de pila respecto de uno finito?', o: ['Una pila', 'Una cola', 'Una cinta bidireccional', 'Un contador de pasos'], e: 'La pila apila y desapila símbolos del alfabeto de pila, con acceso solo al tope.' },
      { q: 'Las operaciones elementales de un AP sobre sus cintas son…', o: ['leer, pop y push', 'leer, escribir y mover', 'solo leer', 'leer y escribir'], e: 'Lee de la entrada, descarga (pop) de la pila y carga (push) en ella.' },
      { q: 'Para pasar de aceptación por estado final a aceptación por pila vacía se agrega…', o: ['un autolazo (λ, zᵢ, λ) para cada símbolo de pila', 'un estado sumidero', 'una cinta nueva', 'transiciones λ entre los finales'], e: 'Así, al llegar al estado final se vacía la pila.' }
    ]
  });

  NEW.add({
    id: 'ap2', sec: 'pila', n: 2,
    title: 'AP a partir de una GIC y propiedades de los LIC',
    sub: 'Construcción del AP desde la FNG o la FNC, equivalencia GIC-AP, propiedades de los LIC y lema del bombeo.',
    src: 'Clases 31 y 35 · GIC y AP · QUIZ-34, QUIZ-35 y QUIZ-38',
    body: html`
<h2>AP desde una GIC</h2>
<p>El AP sigue el proceso de derivación de las palabras, recorriendo el árbol total: de la raíz a la hoja (análisis <strong>descendente</strong>, derivación más a la izquierda) o de la hoja a la raíz (análisis <strong>ascendente</strong>, derivación más a la derecha).</p>
<table><thead><tr><th></th><th>Caso 1: desde la FNG</th><th>Caso 2: desde la FNC</th></tr></thead><tbody>
<tr><td>Criterio de aceptación</td><td>por pila vacía</td><td>por estado final</td></tr>
<tr><td>Análisis</td><td>descendente, más a la izquierda</td><td>ascendente, más a la derecha</td></tr>
<tr><td>Pila inicial</td><td>el axioma, ya cargado</td><td>#, sin cargar nada</td></tr>
<tr><td>Fin de cadena</td><td>no se lee explícitamente</td><td>se lee explícitamente</td></tr>
<tr><td>Estructura</td><td>un solo estado con un lazo por regla</td><td>lazos en el segundo estado</td></tr>
</tbody></table>
<h2>Equivalencia entre LIC, GIC y AP</h2>
<p>De un AP que acepta por pila vacía se obtiene una GIC cuyos no terminales son las ternas [pXq] (sacar X de la pila pasando del estado p al q) más el axioma S. Las reglas son S → [q₀Sp] para todo p, y para cada transición f(q, t, X) = (r, Y₁…Yₖ) las reglas [qXrₖ] → t[rY₁r₁][r₁Y₂r₂]…[rₖ₋₁Yₖrₖ]. Se generan todas las posibilidades y se eliminan las innecesarias.</p>
<h2>Propiedades de los LIC</h2>
<ul>
  <li>Todo LIC tiene un AP que lo acepta y una GIC que lo genera.</li>
  <li>Son cerrados para unión, concatenación, Kleene, estrella positiva e inversa.</li>
  <li><strong>No</strong> son cerrados para la intersección ni para el complemento: la intersección de dos LIC no es necesariamente un LIC, y por De Morgan tampoco el complemento.</li>
  <li><strong>Lema del bombeo</strong>: existe k tal que toda w ∈ L con |w| &gt; k se escribe w = uvxyz con v e y no ambas vacías y uvⁱxyⁱz ∈ L para todo i ≥ 0.</li>
</ul>
<h3>Simulador</h3>${lab('ap')}`,
    quiz: [
      { vf: true, q: 'Los lenguajes independientes del contexto son cerrados con respecto a la unión, la concatenación y la estrella de Kleene.', a: true, e: 'Se construye la GIC correspondiente con las operaciones de la lección de diseño.' },
      { vf: true, q: 'La intersección de dos LIC es siempre otro LIC.', a: false,
        e: 'Los LIC no son cerrados para la intersección. Por ejemplo, {aⁿbⁿcᵏ} ∩ {aᵏbⁿcⁿ} = {aⁿbⁿcⁿ}, que no es libre de contexto.',
        j: 'Hay dos LIC cuya intersección es aⁿbⁿcⁿ, que es dependiente del contexto, así que los LIC no son cerrados para la intersección.' },
      { vf: true, q: 'El lenguaje aⁿbⁿcⁿ puede ser reconocido por un autómata de pila.', a: false,
        e: 'Con una sola pila se puede comparar la cantidad de a con la de b, pero entonces se pierde la cuenta para comparar con la de c. aⁿbⁿcⁿ es dependiente del contexto.',
        j: 'Una pila permite comparar solo dos cantidades; aⁿbⁿcⁿ exige comparar tres, así que no es libre de contexto.' },
      { q: 'Para construir el AP a partir de una GIC en FNG se usa el criterio de aceptación…', o: ['por pila vacía', 'por estado final', 'por bloqueo', 'por cinta vacía'], e: 'Con la FNG el análisis es descendente, el axioma está cargado en la pila y se acepta por pila vacía.' },
      { q: 'Desde una GIC en FNC el AP resultante hace análisis…', o: ['ascendente con derivación más a la derecha', 'descendente con derivación más a la izquierda', 'sin pila', 'solo léxico'], e: 'Es el Caso 2: criterio por estado final, pila inicial # y lectura explícita del fin de cadena.' },
      { q: 'Los no terminales de la GIC obtenida de un AP por pila vacía son…', o: ['las ternas [pXq] más el axioma S', 'los estados del AP', 'los símbolos de la pila', 'los símbolos de entrada'], e: 'Cada terna representa extraer X de la pila pasando del estado p al estado q.' }
    ]
  });

  // ============================================================ UNIDAD 4: máquina de Turing
  NEW.add({
    id: 't1', sec: 'turing', n: 1,
    title: 'Máquina de Turing y autómata linealmente limitado',
    sub: 'Modelo, definición formal, configuración, lenguaje aceptado, determinismo, ALL y MT transformadora.',
    src: 'Clase 39 · MT y ALL · QUIZ-39 y QUIZ-42',
    body: html`
<h2>La máquina de Turing</h2>
<p>Concebida por Turing en 1936 como modelo abstracto de la solución de cualquier problema algorítmico; reconoce los lenguajes de <strong>tipo 0</strong>. Tiene una <strong>cinta infinita</strong> dividida en casilleros (inicialmente con blancos Δ y la palabra de entrada), un <strong>cabezal</strong> de lectura y escritura y un <strong>control</strong> con estados. En cada paso: lee un símbolo; según el estado y el símbolo <strong>escribe</strong> otro, <strong>mueve</strong> el cabezal (I, N o D) y <strong>transiciona</strong> a un nuevo estado.</p>
<p>Si llega a un estado final, la palabra es <strong>aceptada</strong>. Si llega a un estado sin transición definida, hay <strong>bloqueo</strong> y se rechaza.</p>
<p><strong>MT = ⟨Q, Σ<sub>E</sub>, Σ<sub>A</sub>, q₀, F, f⟩</strong> con f: (Q − F) × (Σ<sub>E</sub> ∪ Σ<sub>A</sub>) → Q × (Σ<sub>E</sub> ∪ Σ<sub>A</sub>) × {I, N, D}. Los estados finales son de parada: no tienen transiciones.</p>
<p>Según Turing, Σ<sub>E</sub>* queda dividido en tres: las palabras <strong>aceptadas</strong>, las <strong>rechazadas</strong> y las que hacen que la MT <strong>no se detenga</strong>. La MT es determinista por naturaleza: toda MT no determinista tiene una determinista equivalente. La <strong>configuración</strong> es: estado actual, contenido de la cinta y posición del cabezal.</p>
<h2>Autómata linealmente limitado (ALL)</h2>
<p>Es una MT con la cinta limitada a la longitud de la entrada, con marcas &lt; y &gt; en los extremos que el cabezal no puede pasar. Reconoce los lenguajes de <strong>tipo 1</strong> (dependientes del contexto) y siempre se detiene: para todo LDC existe un ALL que lo acepta y rechaza su complemento.</p>
<h2>MT transformadora</h2>
<p>La MT puede verse como procesador general de datos: la secuencia inicial es la entrada, la final es el resultado, y la aceptación equivale a validar los datos de entrada.</p>`,
    quiz: [
      { vf: true, q: 'Toda máquina de Turing se detiene en un número finito de pasos para cualquier entrada.', a: false,
        e: 'Una MT puede entrar en un ciclo infinito: Σ* queda dividido en palabras aceptadas, rechazadas y las que no detienen la máquina.',
        j: 'Existen palabras que hacen que la MT no se detenga, así que no siempre termina en un número finito de pasos.' },
      { vf: true, q: 'Toda máquina de Turing no determinista tiene una máquina de Turing determinista equivalente.', a: true, e: 'La MT es determinista por naturaleza: el indeterminismo no agrega poder.' },
      { vf: true, q: 'El autómata linealmente limitado reconoce los lenguajes de tipo 1.', a: true, e: 'Es una MT con la cinta limitada a la entrada, y siempre se detiene.' },
      { q: 'La máquina de Turing reconoce los lenguajes generados por las gramáticas de tipo…', o: ['0', '1', '2', '3'], e: 'Las gramáticas irrestrictas generan los lenguajes recursivamente enumerables.' },
      { q: 'Los movimientos posibles del cabezal de una MT son…', o: ['izquierda, nulo y derecha', 'solo derecha', 'solo izquierda y derecha', 'arriba y abajo'], e: 'Los símbolos son I, N y D.' },
      { q: 'En una MT, los estados finales…', o: ['son de parada: no tienen transiciones', 'tienen transiciones a todos los estados', 'siempre rechazan', 'se pueden abandonar'], e: 'El dominio de f es (Q − F) × …, así que desde un final la máquina se detiene.' }
    ]
  });

  NEW.add({
    id: 't2', sec: 'turing', n: 2,
    title: 'Construcción de MT, decidibilidad y complejidad',
    sub: 'Composición y variantes de la MT, problema de la parada, lenguajes recursivos y recursivamente enumerables, y complejidad algorítmica.',
    src: 'Clases 39 y 41 · MT, LRE y LR, computabilidad y complejidad · QUIZ-41 a QUIZ-44',
    body: html`
<h2>Construcción</h2>
<ul>
  <li><strong>Composición</strong>: dadas MT₁ y MT₂ con estados disjuntos, MT₃ ejecuta MT₁ y, al llegar a su estado final, continúa con el inicial de MT₂. Permite armar máquinas complejas combinando plantillas simples, al estilo de Thompson.</li>
  <li><strong>Multicinta</strong>: N cintas con N cabezales independientes y una función de transición por cinta.</li>
  <li><strong>Multipista</strong>: los cabezales deben hacer todos el mismo movimiento.</li>
</ul>
<h2>Comprobación de pertenencia</h2>
<p>El problema de comprobar si w pertenece a L(G) tiene solución para los tipos 1, 2 y 3. Para el tipo 0 no existe un algoritmo general, porque las reglas compresoras permiten que las cadenas se acorten y no se sabe cuándo terminar. Eso conduce al <strong>problema de la parada</strong>.</p>
<h2>Problema de la parada</h2>
<p>Pregunta si existe un algoritmo que decida, para toda MT M y entrada w, si M se detiene. Su lenguaje es recursivamente enumerable pero <strong>indecidible</strong>. Turing lo demostró por contradicción: si existiera una MT H que lo decide, se construye una MT D que invierte la respuesta de H sobre su propia codificación, y D(⟨D⟩) se detiene si y solo si no se detiene. Fue el primer problema sin solución algorítmica demostrable.</p>
<h2>Decidibilidad</h2>
<ul>
  <li>Una función es <strong>computable</strong> si existe una MT que calcula f(w). Un problema de decisión tiene resultado binario; es <strong>decidible</strong> si una MT lo computa.</li>
  <li><strong>LRE</strong>: lenguajes de tipo 0; la MT los acepta pero puede no detenerse. El complemento de un LRE puede no ser LRE.</li>
  <li><strong>Lenguajes recursivos</strong>: los LRE cuyo complemento también es LRE; son decidibles, porque la MT se detiene siempre. Los LDC (tipo 1) son un subconjunto de los recursivos.</li>
  <li>Los LRE son cerrados para intersección, unión, concatenación y Kleene, pero no para el complemento; los recursivos lo son para todas.</li>
</ul>
<h2>Complejidad</h2>
<p>La complejidad <strong>temporal</strong> es la cantidad de pasos de la MT en función de la entrada n; la <strong>espacial</strong>, la cantidad de casilleros que usa.</p>`,
    quiz: [
      { vf: true, q: 'El problema de la parada es indecidible.', a: true, e: 'Turing demostró que ninguna MT puede decidir, para toda máquina y entrada, si esta se detiene.' },
      { vf: true, q: 'Los lenguajes recursivamente enumerables son cerrados para el complemento.', a: false,
        e: 'No lo son: el complemento de un LRE puede no ser aceptable por una MT. Los LRE cuyo complemento también es LRE son los recursivos.',
        j: 'Hay LRE cuyo complemento no es LRE, porque las palabras que hacen que la MT no se detenga no pueden ser rechazadas.' },
      { vf: true, q: 'Un lenguaje recursivo es decidible por una máquina de Turing que siempre se detiene.', a: true, e: 'Todas las palabras del universo provocan la parada, por eso la pertenencia tiene solución algorítmica.' },
      { q: 'El problema de decidir la pertenencia de una palabra a un lenguaje no tiene solución general para las gramáticas de tipo…', o: ['0', '1', '2', '3'], e: 'Las reglas compresoras de las gramáticas irrestrictas impiden saber cuándo terminar la búsqueda.' },
      { q: 'La MT multipista se diferencia de la multicinta en que…', o: ['todos los cabezales hacen el mismo movimiento', 'tiene una sola cinta infinita', 'no tiene estados finales', 'es no determinista'], e: 'En la multipista los cabezales están restringidos a moverse juntos.' },
      { q: 'La complejidad temporal de una MT se mide como…', o: ['la cantidad de pasos en función de la entrada', 'la cantidad de casilleros usados', 'la cantidad de estados', 'el tamaño del alfabeto'], e: 'La espacial, en cambio, cuenta los casilleros de la cinta.' }
    ]
  });
})();
