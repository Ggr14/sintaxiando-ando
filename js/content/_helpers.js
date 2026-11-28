/* Registro de contenido y ayudas para escribirlo.
   html`…`  texto HTML crudo (las barras invertidas quedan tal cual)
   m`…`     fórmula en línea (notación tipo TeX → MathML)
   M`…`     fórmula destacada, centrada
   lab('id') inserta un simulador
   Las lecciones se registran con NEW.add, los TP con NEW.tp y los exámenes con NEW.examen. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const raw = (s, v) => String.raw({ raw: s.raw }, ...v);
  const NEW = {
    lessons: [], tps: [], examenes: [], glossary: [], pages: {},
    add(l) { NEW.lessons.push(l); },
    tp(t) { NEW.tps.push(t); },
    examen(e) { NEW.examenes.push(e); },
    esc,
    html: (s, ...v) => raw(s, v),
    m: (s, ...v) => '<code class="ic">' + raw(s, v) + '</code>',
    M: (s, ...v) => '<div class="eq"><code>' + raw(s, v) + '</code></div>',
    // fórmula destacada con nombre a la derecha: MN('Segunda ley de Newton')`\vec F = m\vec a`
    MN: name => (s, ...v) => '<div class="eq named"><span class="eq-f"><code>' + raw(s, v) + '</code></span><span class="eq-n">' + name + '</span></div>',
    lab: (id, arg) => '<div class="lab-slot" data-lab="' + id + (arg ? ':' + arg : '') + '"></div>',
    // resolución paso a paso: pasos([[título, html], ...])
    pasos: list => '<ol class="pasos">' + list.map(([t, b]) => '<li><p class="paso-t">' + t + '</p>' + b + '</li>').join('') + '</ol>',
    // resultado final enmarcado
    res: (s, ...v) => '<div class="resultado"><span>Resultado</span>' + raw(s, v) + '</div>'
  };
  window.NEW = NEW;
})();
