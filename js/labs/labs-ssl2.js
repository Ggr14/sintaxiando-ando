/* Simuladores de Sintaxiando (2): autómatas de pila deterministas de los parciales y gramáticas (simplificación, FNC y FNG). */
(function () {
  'use strict';
  const { LAB, LABS } = window;
  const { esc, shell } = LAB;

  // ------------------------------------------------------------------ Autómata de pila determinista
  LABS.ap = {
    title: 'Autómata de pila determinista', sec: 'pila', desc: 'Los AP deterministas de los parciales prácticos, con la pila a la vista en cada paso y pruebas exhaustivas contra el lenguaje.',
    mount(el, arg) {
      const PR = window.APC.presets; let cur = PR.find(x => x.id === arg) || PR[0];
      el.innerHTML = shell('Autómata de pila determinista', 'Elegí un parcial, escribí una cadena y mirá cómo cambia la pila. Se acepta si al terminar la lectura se cumple la condición de aceptación.',
        '<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Parcial">' + PR.map(x => '<button type="button" data-p="' + x.id + '">' + esc(x.name) + '</button>').join('') + '</div></div>' +
        '<p class="lab-note" id="ap-lang" style="margin:0 0 4px"></p><p class="lab-note" id="ap-idea" style="margin:0 0 10px"></p>' +
        '<div class="lab-ctl row"><label class="sl-mini">Cadena <input class="afd-in" id="ap-in" spellcheck="false" autocomplete="off"></label><button type="button" class="btn sm" id="ap-go">Ejecutar</button></div>' +
        '<div id="ap-out"></div><div class="verif" id="ap-ver"></div><div class="lab-grid"><div id="ap-tests"></div><div id="ap-rules"></div></div>');
      const $ = s => el.querySelector(s);
      const go = () => {
        const w = $('#ap-in').value.replace(/[λ\s]/g, ''), r = window.APC.run(cur, w);
        $('#ap-out').innerHTML = '<table class="pt"><thead><tr><th>Paso</th><th>Estado</th><th>Falta leer</th><th>Pila (tope a la izquierda)</th></tr></thead><tbody>' +
          r.trace.map((t, i) => '<tr><td>' + i + '</td><td>' + t.q + '</td><td><code>' + (t.rest || 'λ') + '</code></td><td><code>' + t.st + '</code></td></tr>').join('') + '</tbody></table>' +
          '<p class="afd-res ' + (r.acc ? 'ok' : 'bad') + '" style="margin:10px 0">' + (r.acc ? 'Aceptada' : 'Rechazada' + (r.stuck ? ': no hay transición para el símbolo siguiente' : ': termina sin cumplir la condición de aceptación')) + '</p>';
      };
      const load = id => {
        cur = PR.find(x => x.id === id);
        el.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === id));
        $('#ap-lang').innerHTML = '<b>' + esc(cur.lang) + '</b>'; $('#ap-idea').textContent = cur.idea;
        $('#ap-in').value = cur.tests.find(t => cur.ok(t)) || '';
        let n = 0, bad = 0;
        const gen = (w, d) => { n++; if (window.APC.run(cur, w).acc !== cur.ok(w)) bad++; if (d < 7) for (const c of cur.alphabet) gen(w + c, d + 1); };
        gen('', 0);
        $('#ap-ver').innerHTML = '<span aria-hidden="true">' + (bad ? '✗' : '✓') + '</span><span>' + (bad ? 'Hay <b>' + bad + ' diferencias</b> entre el AP y la definición del lenguaje.' : 'Verificado con el simulador: las <b>' + n + ' palabras</b> de longitud 7 o menos tienen el mismo resultado en el AP y en la definición del lenguaje.') + '</span>';
        $('#ap-tests').innerHTML = '<table class="pt"><thead><tr><th>Cadena</th><th>El AP</th><th>Debería</th></tr></thead><tbody>' + cur.tests.map(t => { const g = window.APC.run(cur, t).acc, ok = g === cur.ok(t); return '<tr><td><code>' + t + '</code></td><td>' + (g ? 'acepta' : 'rechaza') + '</td><td class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ coincide' : '✗ no coincide') + '</td></tr>'; }).join('') + '</tbody></table>';
        $('#ap-rules').innerHTML = '<table class="pt"><thead><tr><th>Estado</th><th>Lee</th><th>Tope</th><th>Pasa a</th><th>Apila</th></tr></thead><tbody>' + cur.rules.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + (r[4] || 'λ') + '</td></tr>').join('') + '</tbody></table>';
        go();
      };
      el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => load(b.dataset.p); });
      $('#ap-go').onclick = go; $('#ap-in').oninput = go; load(cur.id);
    }
  };

  // ------------------------------------------------------------------ Gramáticas: simplificación, FNC y FNG
  const GRAMS = GRAM.PRESETS;
  LABS.gramatica = {
    title: 'Gramáticas: simplificación, FNC y FNG', sec: 'gic', desc: 'Simplifica una GIC, la lleva a la forma normal de Chomsky y de Greibach con el paso a paso de la cátedra, y comprueba que el lenguaje no cambió.',
    mount(el, arg) {
      let mode = 'simp', key = GRAMS[arg] ? arg : 't41';
      el.innerHTML = shell('Gramáticas: simplificación, FNC y FNG', 'Escribí una GIC (no terminales en mayúscula, λ para la palabra vacía) o elegí una de los parciales.',
        '<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Gramática">' + Object.keys(GRAMS).map(k => '<button type="button" data-g="' + k + '">' + esc(GRAMS[k][0]) + '</button>').join('') + '</div></div>' +
        '<label class="sl-mini">Gramática<br><textarea id="gr-in" rows="7" spellcheck="false" style="width:100%;max-width:520px;font:600 1rem var(--mono);border:1px solid var(--line);border-radius:8px;padding:8px 12px;background:var(--surface);color:var(--ink)"></textarea></label>' +
        '<div class="row" style="margin:12px 0"><div class="seg" role="group" aria-label="Transformación"><button type="button" data-m="simp">Simplificar</button><button type="button" data-m="fnc">Forma normal de Chomsky</button><button type="button" data-m="fng">Forma normal de Greibach</button></div></div>' +
        '<div class="verif" id="gr-ver" hidden></div><div id="gr-out"></div>');
      const $ = s => el.querySelector(s);
      const run = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
        const g = GRAM.parse($('#gr-in').value);
        if (!g.axiom) { $('#gr-out').innerHTML = '<p class="bad-msg">Escribí al menos una regla con el formato N → alternativas.</p>'; $('#gr-ver').hidden = true; return; }
        const S = GRAM.simplify(g); let steps = S.steps, fin = S.g;
        if (mode === 'fnc') { const c = GRAM.fnc(S.g); steps = S.steps.concat(c.steps.slice(1)); fin = c.g; }
        if (mode === 'fng') { const c = GRAM.fng(S.g); steps = S.steps.concat(c.steps.slice(1)); fin = c.g; }
        $('#gr-out').innerHTML = steps.map(s => '<div style="margin:0 0 14px"><p style="margin:0 0 4px;font-weight:600">' + esc(s.t) + '</p>' + (s.note ? '<p class="lab-note" style="margin:0 0 6px">' + esc(s.note) + '</p>' : '') + '<pre style="margin:0;padding:10px 14px;background:var(--code-bg);color:var(--code-ink);border-radius:8px;font:500 .92rem/1.55 var(--mono);overflow-x:auto">' + esc(GRAM.format(s.g)) + '</pre></div>').join('');
        const K = 6, r = GRAM.sameLang(g, fin, K);
        $('#gr-ver').hidden = false;
        $('#gr-ver').innerHTML = '<span aria-hidden="true">' + (r.same ? '✓' : '✗') + '</span><span>' + (r.same ? 'Verificado con el simulador: la gramática original y la obtenida generan las mismas <b>' + r.n + ' palabras</b> de longitud ' + K + ' o menos.' : '<b>Atención</b>: los lenguajes difieren para longitud ≤ ' + K + '.') + '</span>';
      };
      const load = k => { key = k; el.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === k)); $('#gr-in').value = GRAMS[k][1]; run(); };
      el.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => load(b.dataset.g); });
      el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { mode = b.dataset.m; run(); }; });
      $('#gr-in').oninput = () => { el.querySelectorAll('[data-g]').forEach(b => b.classList.remove('on')); run(); };
      load(key);
    }
  };
})();
