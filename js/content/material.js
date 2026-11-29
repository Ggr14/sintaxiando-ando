/* Material de estudio de la carpeta de la cátedra: apuntes en PDF cargados como páginas (imágenes fieles al original) con su texto cuando el PDF lo permite. */
(function () {
  const { html } = NEW;
  const imgs = (pref, n, alt) => Array.from({ length: n }, (_, i) => '<figure class="mat-pag"><img loading="lazy" decoding="async" src="src/material/' + pref + '-' + String(i + 1).padStart(2, '0') + '.jpg" alt="' + alt + ' · página ' + (i + 1) + ' de ' + n + '"><figcaption>Página ' + (i + 1) + ' de ' + n + '</figcaption></figure>').join('');
  NEW.pages.material = html`
<p class="muted">Apuntes en PDF de la carpeta de la cátedra, cargados tal cual. Cada uno se abre al tocar su título.</p>

<h2>Resumen de teoría · Clases 1 a 15 (2023)</h2>
<p>Apunte con las definiciones de las clases 1 a 15 (introducción al lenguaje, lingüística matemática, operaciones con palabras y lenguajes, gramáticas, jerarquía de Chomsky, expresiones regulares, autómatas finitos), pensado para hacer la primera y segunda actividad y las clases 16 y 17.</p>
<details class="mat"><summary>Ver el apunte completo (32 páginas)</summary><div class="mat-pags">${imgs('resumen-teoria', 32, 'Resumen de teoría, clases 1 a 15')}</div></details>

<h2>Guía: algorítmico, heurístico y operaciones no cerradas</h2>
<p>Clasificación metodológica de los procesos de la Unidad 3: qué transformaciones de GIC son algoritmos (simplificación, formas normales, construcción de AP), cuáles son heurísticas (diseño de gramáticas, resolución de ambigüedad) y qué operaciones no son cerradas en los lenguajes independientes del contexto (complemento e intersección).</p>
<details class="mat"><summary>Ver la guía (3 páginas)</summary><div class="mat-pags">${imgs('guia-algoritmico', 3, 'Guía algorítmico, heurístico y operaciones no cerradas')}</div></details>

<h2>Resolución comentada del QUIZ-27 (GIC)</h2>
<p>Revisión pregunta por pregunta del QUIZ-27 «Introducción y diseño de GIC» (Unidad 3): estrategias para diseñar una GIC según el tipo de especificación, propiedades de cierre de los LIC y relación con la jerarquía de Chomsky. El quiz en sí está en la sección Parciales de la cátedra.</p>
<details class="mat"><summary>Ver la resolución (4 páginas)</summary><div class="mat-pags">${imgs('quiz27', 4, 'Resolución comentada del QUIZ-27')}</div></details>
`;
})();
