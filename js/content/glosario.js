/* Glosario y tarjetas de memoria: s = sección, l = lección, t = término, d = definición. */
(function () {
  const G = (s, l, t, d) => NEW.glossary.push({ s, l, t, d });
  G('lenguajes', 'l1', 'Alfabeto', 'Conjunto finito y no vacío de símbolos.');
  G('lenguajes', 'l1', 'Palabra vacía', 'La palabra de longitud 0, λ. No es un símbolo: no pertenece a ningún alfabeto.');
  G('lenguajes', 'l1', 'Estrella de Kleene', 'L* = L⁰ ∪ L¹ ∪ L² ∪ …, siempre contiene a λ.');
  G('lenguajes', 'l1', 'Estrella positiva', 'L⁺ = L¹ ∪ L² ∪ …. Es L* sin λ, salvo que λ ya esté en L.');
  G('lenguajes', 'l2', 'Jerarquía de Chomsky', 'Los tipos de gramáticas 3 ⊂ 2 ⊂ 1 ⊂ 0: regular, libre de contexto, sensible al contexto e irrestricta.');
  G('compilacion', 'c1', 'Scanner', 'Analizador léxico: agrupa caracteres en tokens.');
  G('compilacion', 'c1', 'Parser', 'Analizador sintáctico: controla que los tokens respeten la gramática.');
  G('regulares', 'r1', 'Expresión regular', 'Descripción de un lenguaje con unión (+), concatenación (.) y clausura (*).');
  G('automatas', 'a1', 'AFD', 'Autómata finito determinista: una transición por estado y símbolo.');
  G('automatas', 'a2', 'Clausura λ', 'Estados alcanzables desde uno dado sin consumir símbolos.');
  G('gic', 'g1', 'Ambigüedad', 'Una gramática es ambigua si alguna palabra tiene más de un árbol de derivación.');
  G('gic', 'g2', 'Forma normal de Chomsky', 'Producciones A → BC o A → a.');
  G('pila', 'ap1', 'Autómata con pila', 'Autómata finito con una pila. Reconoce los lenguajes libres de contexto.');
  G('turing', 't1', 'Problema de la parada', 'Decidir si una MT se detiene con una entrada dada: es indecidible.');
})();
