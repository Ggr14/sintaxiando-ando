/* TP 4 (máquina de Turing y ALL), Laboratorio 1 (MEF del ascensor, con defensa) y Laboratorio 2 (JLex y CUP, con defensa). */
(function () {
  const { html, pasos, res } = NEW, U = NEW.util, A = window.ASC;

  // ------------------------------------------------------------------------ Laboratorio 1: tablas generadas desde la MEF
  const idx = s => A.states.indexOf(s);
  const arr = f => '{ ' + A.states.map(f).join(', ') + ' }';
  const tabla = '{\n' + A.states.map(s => '  { ' + A.inputs.map(i => idx(A.next(s, i))).join(', ') + ' }, // ' + s).join('\n') + '\n}';
  const reglas = [];
  A.states.forEach(s => A.inputs.forEach(i => { const n = A.next(s, i); if (n !== s) reglas.push([s, i, n]); }));
  const nomE = s => s;
  const arduino = [
    '// Ascensor de 4 pisos: MEF de Moore con tablas de transición y de salida.',
    '// Entradas (índice): 0..3 = llamadas L1..L4 (pines 2..5) · 4..7 = sensores F1..F4 (pines 6..9) · 8 = ninguna.',
    'const byte NEST = ' + A.states.length + ';',
    '// T[estado][entrada] = estado siguiente. Orden de estados: ' + A.states.join(', '),
    'const byte T[' + A.states.length + '][9] = ' + tabla + ';',
    '// Salidas de Moore (dependen solo del estado)',
    'const byte MOTOR[' + A.states.length + '] = ' + arr(s => A.motor(s)) + ';  // 0 detenido · 1 sube · 2 baja',
    'const byte PISO[' + A.states.length + ']  = ' + arr(s => A.digit(s)) + ';  // dígito del display',
    '// Segmentos A B C D E F G de cada dígito (1..4), cátodo común',
    'const byte SEG[5][7] = { {0,0,0,0,0,0,0}, ' + [1, 2, 3, 4].map(d => '{ ' + 'ABCDEFG'.split('').map(c => (A.SEG[d].includes(c) ? 1 : 0)).join(', ') + ' }').join(', ') + ' };',
    'const byte PIN_LLAMADA[4] = { 2, 3, 4, 5 };',
    'const byte PIN_SENSOR[4]  = { 6, 7, 8, 9 };',
    'const byte IN1 = 10, IN2 = 11;',
    'const byte PIN_SEG[7] = { 12, 13, A0, A1, A2, A3, A4 };',
    'byte estado = 0;                       // P1',
    '',
    'void setup() {',
    '  for (byte i = 0; i < 4; i++) { pinMode(PIN_LLAMADA[i], INPUT); pinMode(PIN_SENSOR[i], INPUT); }',
    '  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);',
    '  for (byte i = 0; i < 7; i++) pinMode(PIN_SEG[i], OUTPUT);',
    '  salidas();',
    '}',
    '',
    'byte leerEntrada() {',
    '  // Detenido: se leen las llamadas. En movimiento: se leen los sensores de fin de carrera.',
    '  if (MOTOR[estado] == 0) { for (byte i = 0; i < 4; i++) if (digitalRead(PIN_LLAMADA[i])) return i; }',
    '  else                    { for (byte i = 0; i < 4; i++) if (digitalRead(PIN_SENSOR[i]))  return 4 + i; }',
    '  return 8;                            // ninguna señal',
    '}',
    '',
    'void salidas() {',
    '  digitalWrite(IN1, MOTOR[estado] == 1);',
    '  digitalWrite(IN2, MOTOR[estado] == 2);',
    '  for (byte i = 0; i < 7; i++) digitalWrite(PIN_SEG[i], SEG[PISO[estado]][i]);',
    '}',
    '',
    'void loop() {',
    '  estado = T[estado][leerEntrada()];   // función de transición',
    '  salidas();                           // función de salida',
    '  delay(20);',
    '}'
  ].join('\n');

  NEW.tp({
    id: 'lab1', n: 5, etq: 'Laboratorio 1', sec: 'automatas', title: 'Laboratorio 1 · MEF: ascensor de 4 pisos',
    sub: 'Control de un ascensor con una máquina de estados finitos, implementada en Arduino con tablas de transición y de salida. Defensa resuelta.',
    lecciones: ['m1'],
    problemas: [
      { titulo: 'Consigna',
        enun: html`<p>Diseñar un sistema de control basado en el modelo MEF e implementarlo con Arduino y un programa que use las tablas de transición de estados y de salidas del modelo. Ascensor de 4 pisos: motor de corriente continua con puente H L298N, 4 pulsadores de llamada (pines 2 a 5), 4 sensores de fin de carrera (pines 6 a 9), IN1 e IN2 en los pines 10 y 11 y un display de 7 segmentos (A a G en los pines 12, 13 y A0 a A4) que muestra el estado. El enunciado da como ayuda el caso base de 2 pisos, con 4 estados: 1 (detenido en el primer piso), S (subiendo), 2 (detenido en el segundo) y B (bajando).</p>`,
        resp: html`<p>MEF de Moore de 16 estados: 4 detenidos y 12 en movimiento.</p>`,
        sol: pasos([
          ['Cómo se escala de 2 a 4 pisos', html`<p>Con 2 pisos alcanzaba con «subiendo» y «bajando». Con 4 pisos hay que recordar adónde va la cabina, así que cada estado en movimiento guarda el <strong>último piso pasado</strong> y el <strong>destino</strong>: Sₖ_ₜ (sube, último piso k, destino t &gt; k) y Bₖ_ₜ (baja, último piso k, destino t &lt; k).</p>`],
          ['Estados', html`<p>${A.states.length} estados: <strong>P1, P2, P3, P4</strong> (detenido), <strong>${A.states.filter(s => s[0] === 'S').join(', ')}</strong> (sube) y <strong>${A.states.filter(s => s[0] === 'B').join(', ')}</strong> (baja). 4 + 6 + 6 = 16.</p>`],
          ['Entradas y salidas', html`<p>Entradas: L1 a L4 (llamadas), F1 a F4 (sensores) y N (ninguna). Salidas, que dependen solo del estado (Moore): motor (detenido, sube o baja) y el dígito del display, que es el último piso conocido.</p>`],
          ['Función de transición', html`<p>Solo cambian de estado estas combinaciones; todas las demás se quedan en el mismo estado:</p>${U.table(['Estado', 'Entrada', 'Estado siguiente'], reglas.map(r => [r[0], r[1], r[2]]))}<p>Una llamada al piso en el que ya está detenido no cambia nada. Mientras la cabina se mueve, las llamadas nuevas se ignoran.</p>`],
          ['Función de salida', html`${U.table(['Estado', 'Motor', 'Display'], A.states.map(s => [s, A.motorName(A.motor(s)), A.digit(s)]))}`]
        ]) },
      { titulo: 'Simulador y verificación', lab: 'ascensor',
        enun: html`<p>Comprobar el funcionamiento de la MEF: llamar al ascensor desde cada piso y verificar que se detiene en el piso pedido.</p>`,
        resp: html`<p>Las 16 combinaciones de piso actual y piso pedido terminan en el piso correcto; el motor nunca arranca sin una llamada.</p>`,
        sol: pasos([
          ['Qué se verificó', html`${U.ver('Verificado con el simulador: desde cada uno de los 4 pisos, con cada una de las 4 llamadas, aplicando los sensores en el orden físico la MEF termina detenida en el piso pedido (16 de 16). Ninguna señal de sensor o la ausencia de señales arranca el motor, y las llamadas durante el movimiento no cambian el destino.')}`],
          ['Cómo probarlo', html`<p>Abrí «Probalo en el simulador», llamá al piso 4 desde el 1 y mirá cómo el estado pasa por S1_4, S2_4 y S3_4 al activarse los sensores F2, F3 y F4, hasta llegar a P4. El display muestra el último piso conocido.</p>`]
        ]) },
      { titulo: 'Programa para Arduino (con tablas)',
        enun: html`<p>Implementar la MEF en Arduino con un programa que use las tablas de transición y de salidas, respetando la asignación de pines.</p>`,
        resp: html`<p>El código completo está en la resolución; las tablas se generaron desde la misma MEF que usa el simulador.</p>`,
        sol: pasos([
          ['Programa completo', html`${U.pre(arduino)}`],
          ['Cómo funciona', html`<p>El ciclo hace tres cosas: lee la entrada (llamadas si está detenido, sensores si se mueve), calcula <code>estado = T[estado][entrada]</code> y aplica las salidas del estado. Los pulsadores son «normal abierto» con resistencia pull-down de 10 kΩ, así que leen LOW cuando no se presionan. IN1 e IN2 se comandan al L298N: IN1 alto sube, IN2 alto baja y ambos bajos detienen el motor. El display usa los pines analógicos como salidas digitales.</p>`]
        ]) },
      { titulo: 'Preguntas de defensa',
        enun: html`<p>Preguntas que suelen hacerse en la defensa de este laboratorio, con su respuesta.</p>`,
        resp: html`<p>Ver las respuestas en la resolución.</p>`,
        sol: pasos([
          ['¿Por qué una MEF de Moore y no de Mealy?', html`<p>Porque el motor y el display dependen solo de en qué estado está el ascensor: la salida se asocia al estado y no a la transición. Así la salida es estable y no cambia con el ruido de una entrada.</p>`],
          ['¿Cuántos estados tiene y por qué?', html`<p>16: 4 detenidos y 12 en movimiento (6 subiendo y 6 bajando), porque hay que recordar el destino para saber dónde detenerse.</p>`],
          ['¿Qué pasa si se aprieta un pulsador mientras la cabina se mueve?', html`<p>En esta versión se ignora: durante el movimiento solo se leen los sensores. Para atender llamadas pendientes habría que agregar memoria de llamadas, es decir, más estados.</p>`],
          ['¿Por qué se leen entradas distintas según el estado?', html`<p>Detenido en un piso, el sensor de ese piso queda activo todo el tiempo; si siempre se leyera primero, taparía a las llamadas. Por eso detenido se leen llamadas y en movimiento, sensores.</p>`],
          ['¿Para qué sirven las tablas?', html`<p>El comportamiento queda en datos y no en <code>if</code> anidados: es más fácil de verificar contra el diagrama y de extender a más pisos sin cambiar el programa.</p>`],
          ['¿Por qué los pulsadores llevan resistencia pull-down?', html`<p>Para que la entrada lea LOW de forma estable cuando el pulsador está abierto, y no un valor flotante.</p>`]
        ]) }
    ]
  });

  // ------------------------------------------------------------------------ Laboratorio 2
  NEW.tp({
    id: 'lab2', n: 6, etq: 'Laboratorio 2', sec: 'gic', title: 'Laboratorio 2 · JLex y CUP',
    sub: 'Analizador sintáctico del subconjunto LMD de SQL con JLex y CUP. Defensa resuelta; las 50 preguntas de la cátedra están en la lección «Laboratorio 2: preguntas de defensa».',
    lecciones: ['lab2q', 'g1'],
    problemas: [
      { titulo: 'Consigna',
        enun: html`<p>Dadas las reglas léxicas y sintácticas del subconjunto de instrucciones LMD de SQL, construir un parser en Java con las herramientas de metacompilación JLex y CUP. JLex parte de las expresiones regulares de los componentes léxicos y obtiene un scanner en código Java que entrega los tokens al parser. CUP parte de una GIC en BNF y obtiene un parser en Java que detecta los errores sintácticos de un archivo de texto con líneas de instrucciones LMD.</p>`,
        resp: html`<p>Scanner con JLex (ER → tokens) y parser con CUP (GIC → LALR).</p>`,
        sol: pasos([
          ['Qué genera JLex', html`<p>Recibe una especificación con expresiones regulares y acciones, y produce una clase Java que convierte el texto en tokens. La especificación tiene tres secciones separadas por <code>%%</code>: código de usuario, declaraciones y reglas léxicas.</p>`],
          ['Qué genera CUP', html`<p>Recibe la gramática del lenguaje con acciones semánticas y produce un parser ascendente LALR(1) que consume esos tokens. Los terminales de CUP son los tokens que devuelve JLex.</p>`],
          ['Conexión', html`<p>El parser pide el siguiente token al scanner. Con JLex, entre reglas que coinciden con prefijos de igual longitud se elige la primera: por eso las palabras reservadas (SELECT) se escriben antes que la regla de identificadores.</p>${res`Scanner (ER) → tokens → parser (GIC)`}`]
        ]) }
    ]
  });

  // ------------------------------------------------------------------------ TP 4
  const estr = t => pasos([['Estrategia', html`<p>${t}</p>`]]);
  const mtm = id => window.MTC.machines.find(m => m.id === id);
  const mtBlock = id => { const m = mtm(id); return html`<p>${m.idea}</p><p>Estado inicial <code>${m.start}</code>, final <code>qf</code>.</p>${U.mtRules(m)}${U.ver('Verificado con el simulador: ' + (m.kind === 'accept' ? 'acepta exactamente las palabras del lenguaje entre todas las de longitud 8 o menos.' : 'en todas las cadenas de prueba la cinta final es la esperada.'))}`; };
  NEW.tp({
    id: 'tp4', n: 4, sec: 'turing', title: 'Máquina de Turing y autómata linealmente limitado',
    sub: 'ALL, MT, MT de dos pistas y de varias cintas, con simulador.',
    lecciones: ['t1', 't2'],
    problemas: [
      { titulo: '1.1 · ALL que aceptan aⁿ b²ⁿ y aⁿ bᵐ cᵖ (m > n, p > m)', lab: 'mt', labArg: 'tp4_11a',
        enun: html`<p>Obtener ALL que acepten: a) L = {aⁿ b²ⁿ / n ≥ 1} · b) L = {aⁿ bᵐ cᵖ / n ≥ 0, m &gt; n, p &gt; m}.</p>`,
        resp: html`<p>a) ${mtm('tp4_11a').idea} b) ${mtm('tp4_11b').idea}</p>`,
        sol: pasos([['a) ' + mtm('tp4_11a').lang, mtBlock('tp4_11a')], ['b) ' + mtm('tp4_11b').lang, mtBlock('tp4_11b')], ['Por qué son ALL', html`<p>Un autómata linealmente limitado tiene la cinta acotada a la entrada. Estas máquinas solo marcan símbolos de la entrada (a → A, b → B, …) y nunca escriben fuera de ella: en la verificación no se encontró ninguna escritura fuera de las celdas de la entrada.</p>`]]) },
      { titulo: '1.2 · MT que transforman secuencias', lab: 'mt', labArg: 'dup',
        enun: html`<p>a) Duplicar cualquier secuencia de la cinta con Σ_E = {a, b}. b) A partir de yᵐ xⁿ, agregar a continuación de la misma un «0», «1» o «2» según sea n = m, n &gt; m o m &gt; n, respectivamente.</p>`,
        resp: html`<p>a) w → ww. b) yᵐxⁿ → yᵐxⁿ0, yᵐxⁿ1 o yᵐxⁿ2.</p>`,
        sol: pasos([['a) ' + mtm('dup').lang, mtBlock('dup')], ['b) ' + mtm('cmp').lang, mtBlock('cmp')], ['Nota', html`<p>Estas dos necesitan escribir fuera de la entrada, así que son MT y no ALL.</p>`]]) },
      { titulo: '1.3 · Suma de dos números binarios con MT multipista', lab: 'mt', labArg: 'tp4_13',
        enun: html`<p>Resolver la suma de dos números en sistema binario con MT multipista y con MT multicinta, simular y comparar con la solución de una sola cinta y una sola pista.</p>`,
        resp: html`<p>Resueltas la versión multipista (dos pistas) y la de tres cintas.</p>`,
        sol: pasos([['Multipista', mtBlock('tp4_13')], ['Multicinta', mtBlock('tp4_13m')], ['Comparación con una sola cinta y una sola pista', html`<p>Con tres cintas cada bit se lee una sola vez y el acarreo vive en el estado: una pasada de derecha a izquierda. Con dos pistas pasa lo mismo pero los dos números deben tener la misma longitud (y la suma pisa la pista superior). Con una sola cinta y una sola pista habría que ir y volver entre los dos números por cada bit, tachando los ya sumados: del orden de n² pasos.</p>`]]) },
      { titulo: '1.4 y 2.6 · MT por bloques: ww y aⁿbⁿcⁿdⁿ', lab: 'mt', labArg: 'tp4_14',
        enun: html`<p>1.4: construir una MT por bloques que acepte el lenguaje con patrón ww, donde w es una secuencia cualquiera sobre Σ_E = {a, b}. 2.6: construir una MT por bloques que acepte el lenguaje con patrón aⁿbⁿcⁿdⁿ.</p>`,
        resp: html`<p>Las dos máquinas están en la resolución y en el simulador.</p>`,
        sol: pasos([['1.4 · ' + mtm('tp4_14').lang, mtBlock('tp4_14')], ['2.6 · ' + mtm('tp4_26').lang, html`${mtBlock('tp4_26')}<p>Cada pasada es un bloque «aparear dos símbolos» y las pasadas se componen una detrás de otra, como en la composición de MT.</p>`]]) },
      { titulo: '2.1 · ALL: aⁿbᵐ con m ≠ n, aⁿbᵐcᵖ con n = m + p, aⁿbᵐcᵖ con m = 2p + 1', lab: 'mt', labArg: 'tp4_21a',
        enun: html`<p>2.1 Diseñar ALL que acepten, para Σ_E = {a, b}: a) L = {aⁿ bᵐ / n ≥ 1, m ≠ n} · b) el complemento del lenguaje palíndromo · c) las cadenas de longitud impar cuyo símbolo central es igual al primero · d) L = {aⁿ bᵐ cᵖ / n, m, p &gt; 0, n = m + p} · e) L = {aⁿ bᵐ cᵖ / n &gt; 1, p ≥ 0, m = 2p + 1}.</p>`,
        resp: html`<p>Resueltos los cinco apartados.</p>`,
        sol: pasos([['a) ' + mtm('tp4_21a').lang, mtBlock('tp4_21a')], ['b) ' + mtm('tp4_21b').lang, mtBlock('tp4_21b')], ['c) ' + mtm('tp4_21c').lang, mtBlock('tp4_21c')], ['d) ' + mtm('tp4_21d').lang, mtBlock('tp4_21d')], ['e) ' + mtm('tp4_21e').lang, mtBlock('tp4_21e')]]) },
      { titulo: '2.3 · MT de dos pistas que elimina los símbolos iguales', lab: 'mt', labArg: 'tp4_23',
        enun: html`<p>Encontrar una MT de 2 pistas que reciba dos secuencias de igual longitud, una en cada pista, y elimine los símbolos que resulten iguales en ambas pistas, comprimiendo la secuencia. Σ_E = {a, b}. Ejemplo: entrada a b b a a b / b b a a b b, salida a b a / b a b.</p>`,
        resp: html`<p>El ejemplo del enunciado da la salida pedida: aba / bab.</p>`,
        sol: pasos([['Máquina', mtBlock('tp4_23')]]) },
      { titulo: '2.5 · Igual cantidad de «a» que de «b», y eliminar las «c»', lab: 'mt', labArg: 'tp4_25a',
        enun: html`<p>Resolver con MT de una sola cinta y con MT multicinta y comparar: a) aceptar las secuencias sobre Σ = {a, b, c} que contienen igual cantidad de «a» que de «b» · b) transformar las secuencias sobre {a, b, c} eliminando todas las «c», de modo que queden solo «a» y «b».</p>`,
        resp: html`<p>Resueltos con una sola cinta.</p>`,
        sol: pasos([['a) ' + mtm('tp4_25a').lang, mtBlock('tp4_25a')], ['b) ' + mtm('tp4_25b').lang, mtBlock('tp4_25b')], ['Con varias cintas', html`<p>Con dos cintas, en a) se recorre la entrada una vez copiando las a a la cinta 2 y comparando con las b, sin tachar nada; en b) se copia a la cinta 2 solo lo que no es c, sin desplazar. Ahorran el desplazamiento de la cinta única, que es de orden n² pasos.</p>`]]) },
      { titulo: '2.2 · Producto en unario e inversa de una palabra (MT multicinta)', lab: 'mt', labArg: 'tp4_22b',
        enun: html`<p>2.2: desarrollar ALL o MT que realicen las acciones del PDF (indicar en qué casos no es posible con ALL y por qué). b) Realizar el producto de dos números en sistema unario. e) Transformar las secuencias formadas por los símbolos a y b generando como salida la inversa de la palabra leída.</p>`,
        resp: html`<p>b) y e) resueltos con varias cintas; ninguno es un ALL.</p>`,
        sol: pasos([['b) ' + mtm('tp4_22b').lang, mtBlock('tp4_22b')], ['e) ' + mtm('tp4_22e').lang, mtBlock('tp4_22e')], ['¿Se puede con un ALL?', html`<p>No: en b) el resultado (m · n unos) es más largo que la entrada, y en e) la inversa se escribe en una cinta aparte. Un ALL tiene la cinta limitada a la longitud de la entrada. La inversa sí se podría hacer en el lugar con un ALL, intercambiando los símbolos de los extremos de a pares, pero la solución con dos cintas es más simple.</p>`], ['a), c) y d)', html`<p>Todavía no están en la guía (el enunciado de a) viene mezclado en el PDF; c) y d) piden duplicar o suprimir el símbolo central de un palíndromo, lo que obliga a desplazar la cinta).</p>`]]) },
      { titulo: '2.4 · MT multicinta: el mayor de dos binarios y los símbolos más repetidos', lab: 'mt', labArg: 'tp4_24a',
        enun: html`<p>Diseñar MT multicinta que: a) determine el mayor de dos números binarios (hacer las suposiciones que se crea conveniente); b) dada una secuencia cualquiera sobre Σ_E = {a, b, c}, indique según el caso: el o los símbolos que se repiten más veces, si los tres se repiten la misma cantidad de veces, si no hay repeticiones o si se trata de la palabra vacía.</p>`,
        resp: html`<p>a) tres cintas, con la suposición de igual longitud. b) cuatro cintas (una de contadores por símbolo).</p>`,
        sol: pasos([['a) ' + mtm('tp4_24a').lang, mtBlock('tp4_24a')], ['b) ' + mtm('tp4_24b').lang, mtBlock('tp4_24b')]]) }
    ]
  });
})();
