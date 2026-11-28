/* Simuladores de Sintaxiando: AFD (con diagrama animado y pruebas automáticas), expresiones regulares y autómata con pila. */
(function () {
  'use strict';
  const { LAB, LABS } = window;
  const { esc, shell } = LAB;
  const NS = 'http://www.w3.org/2000/svg';

  // ------------------------------------------------------------------ AFD
  const PRESETS = {
    xyx: { name: 'Termina en xyx', alphabet: ['x', 'y'], start: 'q0', accept: ['q3'], states: ['q0', 'q1', 'q2', 'q3'],
      delta: { q0: { x: 'q1', y: 'q0' }, q1: { x: 'q1', y: 'q2' }, q2: { x: 'q3', y: 'q0' }, q3: { x: 'q1', y: 'q2' } },
      ok: w => /xyx$/.test(w), tests: ['xyx', 'xyxyx', 'xxyx', 'xy', 'yxy', 'xyxx', '', 'yyxyx'], demo: ['xxyx', 'xyxy', 'yyxyx'] },
    par: { name: 'Cantidad par de x', alphabet: ['x', 'y'], start: 'p', accept: ['p'], states: ['p', 'i'],
      delta: { p: { x: 'i', y: 'p' }, i: { x: 'p', y: 'i' } },
      ok: w => (w.match(/x/g) || []).length % 2 === 0, tests: ['', 'x', 'xx', 'yxy', 'xyx', 'yyy', 'xxx'], demo: ['xyx', 'yxxy', 'xxx'] },
    sinyy: { name: 'No contiene yy', alphabet: ['x', 'y'], start: 'a', accept: ['a', 'b'], states: ['a', 'b', 'c'],
      delta: { a: { x: 'a', y: 'b' }, b: { x: 'a', y: 'c' }, c: { x: 'c', y: 'c' } },
      ok: w => !/yy/.test(w), tests: ['', 'y', 'yy', 'xyxy', 'xyyx', 'yxyxy', 'xxyyy'], demo: ['xyxy', 'xyyx', 'yxyx'] }
  };

  function drawDfa(d) {
    const W = 640, H = 250, y0 = 100, gap = d.states.length > 3 ? 150 : 190, x0 = d.states.length > 3 ? 70 : 150, R = 24;
    const pos = {}; d.states.forEach((s, i) => { pos[s] = x0 + i * gap; });
    const groups = {};
    d.states.forEach(a => d.alphabet.forEach(c => { const b = d.delta[a][c], k = a + '>' + b; (groups[k] = groups[k] || { a, b, cs: [] }).cs.push(c); }));
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagrama del autómata"><defs><marker id="afd-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink-2)"/></marker></defs>';
    Object.values(groups).forEach(g => {
      const xa = pos[g.a], xb = pos[g.b]; let p, lx, ly;
      if (g.a === g.b) { p = 'M' + (xa - 14) + ' ' + (y0 - R + 3) + 'C' + (xa - 34) + ' ' + (y0 - 68) + ' ' + (xa + 34) + ' ' + (y0 - 68) + ' ' + (xa + 14) + ' ' + (y0 - R + 3); lx = xa; ly = y0 - 66; }
      else if (xb > xa && xb - xa === gap) { p = 'M' + (xa + R) + ' ' + (y0 - 5) + 'L' + (xb - R - 3) + ' ' + (y0 - 5); lx = (xa + xb) / 2; ly = y0 - 14; }
      else if (xb > xa) { const h = 62 + (xb - xa) / gap * 12; p = 'M' + xa + ' ' + (y0 - R) + 'Q' + (xa + xb) / 2 + ' ' + (y0 - h * 1.7) + ' ' + xb + ' ' + (y0 - R - 3); lx = (xa + xb) / 2; ly = y0 - h * 0.85 - 6; }
      else { const k = (xa - xb) / gap, h = 36 + k * 28; p = 'M' + xa + ' ' + (y0 + R) + 'Q' + (xa + xb) / 2 + ' ' + (y0 + R + h * 1.9) + ' ' + xb + ' ' + (y0 + R + 3); lx = (xa + xb) / 2; ly = y0 + R + h * 0.95 + 14; }
      svg += '<path class="afd-edge" d="' + p + '" marker-end="url(#afd-ar)"/><text class="afd-lbl" x="' + lx + '" y="' + ly + '" text-anchor="middle">' + g.cs.join(', ') + '</text>';
    });
    svg += '<path class="afd-edge" d="M' + (pos[d.start] - 56) + ' ' + y0 + 'L' + (pos[d.start] - R - 3) + ' ' + y0 + '" marker-end="url(#afd-ar)"/>';
    d.states.forEach(s => {
      svg += '<g class="afd-node" data-s="' + s + '"><circle cx="' + pos[s] + '" cy="' + y0 + '" r="' + R + '"/>' + (d.accept.includes(s) ? '<circle class="afd-acc" cx="' + pos[s] + '" cy="' + y0 + '" r="' + (R - 5) + '"/>' : '') + '<text x="' + pos[s] + '" y="' + (y0 + 5) + '" text-anchor="middle">' + s + '</text></g>';
    });
    return svg + '</svg>';
  }
  const run = (d, w) => { let s = d.start; for (const c of w) s = d.delta[s][c] || s; return s; };
  const deltaTable = d => '<table class="pt delta"><thead><tr><th></th>' + d.alphabet.map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' +
    d.states.map(s => '<tr><th>' + (s === d.start ? '→ ' : '') + (d.accept.includes(s) ? '* ' : '') + s + '</th>' + d.alphabet.map(c => '<td>' + d.delta[s][c] + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const testsTable = d => '<table class="pt"><thead><tr><th>Cadena</th><th>El autómata</th><th>Debería</th></tr></thead><tbody>' +
    d.tests.map(t => { const got = d.accept.includes(run(d, t)), want = d.ok(t); return '<tr><td><code>' + (t || 'λ') + '</code></td><td>' + (got ? 'acepta' : 'rechaza') + '</td><td class="' + (got === want ? 'ok' : 'bad') + '">' + (got === want ? '✓ coincide' : '✗ no coincide') + '</td></tr>'; }).join('') + '</tbody></table>';
  const verified = d => d.tests.filter(t => d.accept.includes(run(d, t)) === d.ok(t)).length;

  LABS.afd = {
    title: 'Autómata finito determinista', sec: 'automatas', desc: 'Diagrama animado, ejecución paso a paso, tabla de transición y pruebas automáticas contra el lenguaje esperado.',
    mount(el, arg) {
      let key = PRESETS[arg] ? arg : 'xyx', i = 0, cur, input;
      const seg = '<div class="seg" role="group" aria-label="Autómata">' + Object.keys(PRESETS).map(k => '<button type="button" data-p="' + k + '">' + PRESETS[k].name + '</button>').join('') + '</div>';
      el.innerHTML = shell('Autómata finito determinista', 'Elegí un lenguaje, escribí una cadena y mirá el recorrido.',
        '<div class="row" style="margin-bottom:10px">' + seg + '</div><div class="afd-wrap" id="afd-svg"></div>' +
        '<div class="lab-ctl row"><label class="sl-mini">Cadena <input class="afd-in" id="afd-in" spellcheck="false" autocomplete="off"></label><button type="button" class="btn sm" id="afd-step">Paso</button><button type="button" class="btn sm" id="afd-run">Ejecutar</button><button type="button" class="btn ghost sm" id="afd-reset">Reiniciar</button></div>' +
        '<div class="afd-tape" id="afd-tape" aria-live="polite"></div><div class="verif" id="afd-ver"></div><div class="lab-grid"><div id="afd-tests"></div><div id="afd-delta"></div></div>');
      const $ = s => el.querySelector(s);
      const d = () => PRESETS[key];
      const draw = done => {
        el.querySelectorAll('.afd-node').forEach(n => n.classList.toggle('on', n.dataset.s === cur));
        $('#afd-tape').innerHTML = '<span class="afd-cells">' + (input.length ? input.split('').map((ch, k) => '<b class="' + (k < i ? 'past' : k === i ? 'now' : '') + '">' + ch + '</b>').join('') : '<b>λ</b>') + '</span>' +
          (done ? '<span class="afd-res ' + (d().accept.includes(cur) ? 'ok' : 'bad') + '">' + (d().accept.includes(cur) ? 'Aceptada' : 'Rechazada') + ' · termina en ' + cur + '</span>' : '<span class="afd-res">Estado actual: ' + cur + '</span>');
      };
      const reset = () => { input = $('#afd-in').value.replace(/[λ\s]/g, ''); i = 0; cur = d().start; draw(false); };
      const load = k => {
        key = k; const P = d();
        el.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === k));
        $('#afd-svg').innerHTML = drawDfa(P); $('#afd-in').value = P.demo[0];
        $('#afd-tests').innerHTML = '<h3 class="sub3" style="margin-top:6px">Pruebas</h3>' + testsTable(P); $('#afd-delta').innerHTML = '<h3 class="sub3" style="margin-top:6px">Tabla de transición</h3>' + deltaTable(P);
        $('#afd-ver').innerHTML = '<span aria-hidden="true">✓</span><span>Verificado con el simulador: <b>' + verified(P) + ' de ' + P.tests.length + '</b> cadenas de prueba coinciden con el lenguaje.</span>';
        reset();
      };
      el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => load(b.dataset.p); });
      $('#afd-in').oninput = reset;
      $('#afd-step').onclick = () => { if (i === 0 && cur === d().start) input = $('#afd-in').value.replace(/[λ\s]/g, ''); if (i < input.length) { cur = d().delta[cur][input[i]] || cur; i++; } draw(i >= input.length); };
      $('#afd-run').onclick = () => { input = $('#afd-in').value.replace(/[λ\s]/g, ''); i = input.length; cur = run(d(), input); draw(true); };
      $('#afd-reset').onclick = reset;
      load(key);
    }
  };

  // ------------------------------------------------------------------ Mini AFD del inicio
  LABS.hero = {
    title: 'AFD', sec: 'automatas', hidden: true,
    mount(el) {
      const P = PRESETS.xyx, words = ['xxyx', 'xyxy', 'yxyxyx', 'xyxx'];
      el.innerHTML = '<div class="lab"><div class="lab-body"><div class="afd-wrap" id="h-svg"></div><div class="afd-tape" id="h-tape"></div></div></div>';
      el.querySelector('#h-svg').innerHTML = drawDfa(P);
      let wi = 0, k = 0, cur = P.start, timer;
      const paint = done => {
        el.querySelectorAll('.afd-node').forEach(n => n.classList.toggle('on', n.dataset.s === cur));
        const w = words[wi];
        el.querySelector('#h-tape').innerHTML = '<span class="afd-cells">' + w.split('').map((ch, j) => '<b class="' + (j < k ? 'past' : j === k ? 'now' : '') + '">' + ch + '</b>').join('') + '</span><span class="afd-res ' + (done ? (P.accept.includes(cur) ? 'ok' : 'bad') : '') + '">' + (done ? (P.accept.includes(cur) ? 'Acepta: termina en xyx' : 'Rechaza') : 'Lee la cadena…') + '</span>';
      };
      const tick = () => {
        if (!document.body.contains(el)) { clearInterval(timer); return; }
        const w = words[wi];
        if (k < w.length) { cur = P.delta[cur][w[k]]; k++; paint(k >= w.length); }
        else if (k++ > w.length + 2) { wi = (wi + 1) % words.length; k = 0; cur = P.start; paint(false); }
      };
      paint(false); timer = setInterval(tick, 750);
    }
  };

  // ------------------------------------------------------------------ Expresiones regulares
  const ER_EJ = [
    ['x.y*', 'xyyy\nx\nyx\nxyx\nλ'],
    ['(x+y)*.x.y.x', 'xyx\nxxyx\nxy\nyxyxyx\nxyxy'],
    ['(x.x)*', 'λ\nxx\nx\nxxxx\nxxxxx'],
    ['x*.y+x', 'xxxy\nx\nλ\ny\nxxx']
  ];
  const aJs = er => new RegExp('^(?:' + er.replace(/\s+/g, '').replace(/λ/g, '(?:)').replace(/\./g, '').replace(/\+/g, '|') + ')$');
  LABS.er = {
    title: 'Expresiones regulares', sec: 'regulares', desc: 'Escribí una ER con la notación de la cátedra (+ unión, . concatenación, * clausura) y probá cadenas.',
    mount(el) {
      el.innerHTML = shell('Expresiones regulares', 'Notación de la cátedra: + es unión, . es concatenación, * es clausura y λ la palabra vacía.',
        '<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Ejemplos">' + ER_EJ.map((e, i) => '<button type="button" data-e="' + i + '">' + esc(e[0]) + '</button>').join('') + '</div></div>' +
        '<label class="sl-mini">Expresión regular <input class="afd-in" id="er-in" style="width:100%;max-width:420px" spellcheck="false" autocomplete="off"></label>' +
        '<div class="lab-grid" style="margin-top:12px"><div><label class="sl-mini">Cadenas a probar (una por línea)<br><textarea id="er-ts" rows="6" style="width:100%;font:600 1rem var(--mono);border:1px solid var(--line);border-radius:8px;padding:8px 12px;background:var(--surface);color:var(--ink)"></textarea></label></div><div id="er-out"></div></div>');
      const $ = s => el.querySelector(s);
      const upd = () => {
        let re; try { re = aJs($('#er-in').value); } catch (e) { $('#er-out').innerHTML = '<p class="bad-msg">La expresión no es válida: revisá los paréntesis.</p>'; return; }
        $('#er-out').innerHTML = '<table class="pt"><thead><tr><th>Cadena</th><th>Resultado</th></tr></thead><tbody>' + $('#er-ts').value.split('\n').map(t => t.trim()).filter(t => t !== '').map(t => { const w = t === 'λ' ? '' : t, ok = re.test(w); return '<tr><td><code>' + esc(t) + '</code></td><td class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ pertenece' : '✗ no pertenece') + '</td></tr>'; }).join('') + '</tbody></table>';
      };
      const load = i => { $('#er-in').value = ER_EJ[i][0]; $('#er-ts').value = ER_EJ[i][1]; el.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('on', +b.dataset.e === i)); upd(); };
      el.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => load(+b.dataset.e); });
      $('#er-in').oninput = upd; $('#er-ts').oninput = upd;
      load(0);
    }
  };

})();
