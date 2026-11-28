/* Simulador de máquinas de Turing (una cinta, dos pistas y varias cintas): cinta animada, ejecución paso a paso,
   tabla de transición y verificación contra el lenguaje o contra la transformación esperada. */
(function () {
  'use strict';
  const { LAB, LABS } = window;
  const { esc, shell } = LAB;
  const MT = window.MTC, BL = MT.BL;

  const fmt = (m, t) => (m.multi ? (t.match(/../g) || []).join(' ') : t);
  const clean = s => s.replace(/[Δλ\s]/g, '');
  const tests = m => {
    const ws = m.inputs || MT.allWords(m.alphabet, 7).filter(w => !m.domain || m.domain(w));
    if (m.kind === 'transform') { const k = Math.max(1, Math.floor(ws.length / 8)); return ws.filter((w, i) => i % k === 0).slice(0, 8); }
    const ac = [], rj = []; ws.forEach(w => { if (m.ok(w) && w && ac.length < 5 && !ac.some(x => x.length === w.length)) ac.push(w); });
    const seen = new Set(ac); ac.forEach(a => [a + m.alphabet[0], a.slice(0, -1), a.slice(1), m.alphabet[1] + a].forEach(c => { if (c && !seen.has(c) && !m.ok(c) && rj.length < 4) { rj.push(c); seen.add(c); } }));
    return ac.concat(rj);
  };
  const win = (cells, head) => { const out = []; for (let i = head - 7; i <= head + 7; i++) out.push(cells.has(i) ? cells.get(i) : BL); return out; };
  const rowHtml = (cells, label) => (label ? '<div class="mt-lbl">' + esc(label) + '</div>' : '') + '<div class="mt-tape">' + cells.map((c, k) => '<b class="' + (k === 7 ? 'now' : '') + (c === BL ? ' blank' : '') + '">' + esc(c) + '</b>').join('') + '</div>';

  LABS.mt = {
    title: 'Máquina de Turing', sec: 'turing', desc: 'Las máquinas de Turing, los autómatas linealmente limitados y las MT de dos pistas y de varias cintas de los parciales y del TP 4: cinta animada, paso a paso y verificación.',
    mount(el, arg) {
      const ML = MT.machines; let cur = ML.find(x => x.id === arg) || ML[0], st, timer = null, status = 'run';
      const group = x => (x.tapes ? 'Varias cintas' : x.multi ? 'Dos pistas' : x.all ? 'ALL' : 'Una cinta');
      const groups = [...new Set(ML.map(group))];
      el.innerHTML = shell('Máquina de Turing', 'Elegí una máquina, escribí la entrada y mirá cómo el cabezal lee, escribe y se mueve. El blanco se muestra como Δ.',
        groups.map(g => '<div class="row" style="margin-bottom:8px"><span class="lab-note" style="margin:0 8px 0 0;min-width:96px">' + g + '</span><div class="seg" role="group" aria-label="' + g + '">' + ML.filter(x => group(x) === g).map(x => '<button type="button" data-m="' + x.id + '">' + esc(x.name) + '</button>').join('') + '</div></div>').join('') +
        '<p class="lab-note" id="mt-lang" style="margin:6px 0 4px"></p><p class="lab-note" id="mt-idea" style="margin:0 0 10px"></p>' +
        '<div class="lab-ctl row"><label class="sl-mini">Entrada <input class="afd-in" id="mt-in" spellcheck="false" autocomplete="off"></label><button type="button" class="btn sm" id="mt-step">Paso</button><button type="button" class="btn sm" id="mt-play">Reproducir</button><button type="button" class="btn sm" id="mt-run">Ejecutar</button><button type="button" class="btn ghost sm" id="mt-reset">Reiniciar</button></div>' +
        '<div id="mt-tapes" aria-live="polite"></div><dl class="readout" id="mt-ro"></dl><div class="verif" id="mt-ver"></div>' +
        '<div class="lab-grid"><div id="mt-tests"></div><div><details><summary style="cursor:pointer;font-weight:600">Tabla de transición</summary><div id="mt-rules" style="max-height:320px;overflow:auto;margin-top:8px"></div></details></div></div>');
      const $ = s => el.querySelector(s);
      const outText = () => (cur.tapes ? cur.show(clean($('#mt-in').value), MT.tapeStrs(st)) : fmt(cur, MT.tapeStr(st).replace(/Δ/g, '')));
      const paint = () => {
        $('#mt-tapes').innerHTML = cur.tapes ? st.tapes.map((c, i) => rowHtml(win(c, st.heads[i]), cur.labels[i])).join('') : rowHtml(win(st.cells, st.head));
        const label = status === 'accept' ? '<span class="ok-msg">Acepta</span>' : status === 'reject' ? '<span class="bad-msg">Rechaza</span>' : status === 'timeout' ? 'Sin terminar' : 'En ejecución';
        $('#mt-ro').innerHTML = '<div><dt>Estado</dt><dd>' + esc(st.q) + '</dd></div><div><dt>Pasos</dt><dd>' + st.steps + '</dd></div><div><dt>Resultado</dt><dd style="font-family:var(--sans)">' + label + '</dd></div>' + (status === 'accept' && cur.kind === 'transform' ? '<div><dt>Salida</dt><dd>' + esc(outText()) + '</dd></div>' : '');
      };
      const reset = () => { clearInterval(timer); timer = null; $('#mt-play').textContent = 'Reproducir'; st = MT.start(cur, clean($('#mt-in').value)); status = 'run'; paint(); };
      const doStep = () => { if (status !== 'run') return false; status = MT.step(cur, st); if (status === 'run' && st.steps > 20000) status = 'timeout'; paint(); return status === 'run'; };
      const load = id => {
        cur = ML.find(x => x.id === id);
        el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === id));
        $('#mt-lang').innerHTML = '<b>' + esc(cur.lang) + '</b>' + (cur.all ? ' · <span class="tag-p">ALL: no usa más cinta que la entrada</span>' : '') + (cur.tapes ? ' · <span class="tag-p">' + cur.tapes + ' cintas</span>' : ''); $('#mt-idea').textContent = cur.idea;
        const ts = tests(cur); $('#mt-in').value = cur.kind === 'accept' ? (ts.find(t => cur.ok(t)) || '') : (ts[ts.length > 2 ? 2 : 0] || '');
        const kk = MT.kFor ? MT.kFor(cur) : 7, v = MT.verify(cur, kk);
        const msg = v.bad ? 'Hay <b>' + v.bad + ' diferencias</b> (la primera con «' + esc(v.first) + '»).'
          : 'Verificado con el simulador: ' + (cur.kind === 'accept' ? 'la máquina acepta exactamente las palabras del lenguaje entre ' + (cur.inputs ? 'las <b>' + v.n + ' entradas</b> de prueba (todas las palabras cortas y las de la forma aⁿbᵐcᵖdᵠ con exponentes hasta 3).' : 'las <b>' + v.n + ' palabras</b> de longitud ' + kk + ' o menos.') : 'en las <b>' + v.n + ' entradas</b> de prueba el resultado es el esperado.');
        $('#mt-ver').innerHTML = '<span aria-hidden="true">' + (v.bad ? '✗' : '✓') + '</span><span>' + msg + '</span>';
        $('#mt-tests').innerHTML = '<table class="pt"><thead><tr><th>Entrada</th><th>La MT</th><th>Debería</th></tr></thead><tbody>' + ts.map(t => {
          const r = MT.run(cur, t); let ok, shown;
          if (cur.kind === 'accept') { shown = r.status === 'accept' ? 'acepta' : 'rechaza'; ok = (r.status === 'accept') === !!cur.ok(t); }
          else if (cur.tapes) { shown = r.status === 'accept' ? '<code>' + esc(cur.show(t, r.tapes)) + '</code>' : 'se bloquea'; ok = r.status === 'accept' && cur.check(t, r.tapes); }
          else { shown = r.status === 'accept' ? '<code>' + (esc(fmt(cur, r.tape)) || 'λ') + '</code>' : 'se bloquea'; ok = cur.check ? cur.check(t, r.tape) : r.tape === cur.f(t); }
          return '<tr><td><code>' + (esc(t) || 'λ') + '</code></td><td>' + shown + ' <small>(' + r.steps + ' pasos)</small></td><td class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ coincide' : '✗ no coincide') + '</td></tr>';
        }).join('') + '</tbody></table>';
        $('#mt-rules').innerHTML = '<table class="pt"><thead><tr><th>Estado</th><th>Lee</th><th>Pasa a</th><th>Escribe</th><th>Mueve</th></tr></thead><tbody>' + cur.rules.map(r => cur.tapes
          ? '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1].join(', ')) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3].join(', ')) + '</td><td>' + r[4].join(', ') + '</td></tr>'
          : '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + r[4] + '</td></tr>').join('') + '</tbody></table><p class="lab-note">Estados finales: ' + cur.final.join(', ') + '. Estado inicial: ' + esc(cur.start) + '. Movimientos: I izquierda, N nulo, D derecha.' + (cur.tapes ? ' En «Lee», * acepta cualquier símbolo; en «Escribe», = deja la celda como está. Hay un elemento por cinta.' : '') + '</p>';
        reset();
      };
      el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => load(b.dataset.m); });
      $('#mt-step').onclick = doStep;
      $('#mt-run').onclick = () => { reset(); while (doStep()); };
      $('#mt-play').onclick = () => { if (timer) { clearInterval(timer); timer = null; $('#mt-play').textContent = 'Reproducir'; return; } if (status !== 'run') reset(); $('#mt-play').textContent = 'Pausar'; timer = setInterval(() => { if (!document.body.contains(el)) { clearInterval(timer); return; } if (!doStep()) { clearInterval(timer); timer = null; $('#mt-play').textContent = 'Reproducir'; } }, 110); };
      $('#mt-reset').onclick = reset; $('#mt-in').oninput = reset;
      load(cur.id);
    }
  };
})();
