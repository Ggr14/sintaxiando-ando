/* Modelo «Máquina de Turing» del entorno de autómatas: una o varias cintas, comodines, simulación paso a paso con las cintas a la vista,
   análisis de determinismo, prueba de varias entradas y carga de las máquinas del catálogo de la guía en el lienzo. */
(function () {
  'use strict';
  const { LAB } = window, { esc } = LAB, T = window.MTC, G = window.TMG, AF = window.AF, BL = 'Δ', LIMIT = 3000;
  const K = g => (g.opts && g.opts.tapes) || 1;
  const machineOf = g => {
    const m = G.fromGraph(g, K(g)), base = g.opts && g.opts.catalog ? T.machines.find(x => x.id === g.opts.catalog) : null;
    if (base) { if (base.tapes) m.init = base.init; if (base.encode) m.encode = base.encode; }
    return m;
  };
  const win = (cells, head) => { const o = []; for (let i = head - 7; i <= head + 7; i++) o.push(cells.has(i) ? cells.get(i) : BL); return o; };
  const rows = (snap, k) => snap.wins.map((w, i) => (k > 1 ? '<div class="mt-lbl">Cinta ' + (i + 1) + '</div>' : '') + '<div class="mt-tape">' + w.map((c, j) => '<b class="' + (j === 7 ? 'now' : '') + (c === BL ? ' blank' : '') + '">' + esc(c) + '</b>').join('') + '</div>').join('');
  const flat = m => m.rules.map(r => [r[0], r[1].join('|'), r[2], r[3].join('|'), r[4].join('|')]);

  window.EDITOR_EXAMPLES = Object.assign(window.EDITOR_EXAMPLES || {}, {
    tm: {
      'aⁿbⁿ, n ≥ 1 (ALL)': { model: 'tm', opts: { tapes: 1 }, states: [['q0', 90, 100, 1, 0], ['q1', 290, 100, 0, 0], ['q2', 290, 300, 0, 0], ['q3', 490, 300, 0, 0], ['qf', 660, 300, 0, 1]], edges: [['q0', 'q1', 'a,X,D'], ['q0', 'q3', 'Y,Y,D'], ['q1', 'q1', 'a,a,D; Y,Y,D'], ['q1', 'q2', 'b,Y,I'], ['q2', 'q2', 'a,a,I; Y,Y,I'], ['q2', 'q0', 'X,X,D'], ['q3', 'q3', 'Y,Y,D'], ['q3', 'qf', 'Δ,Δ,N']] },
      'Sumar 1 a un número binario': { model: 'tm', opts: { tapes: 1 }, states: [['q0', 120, 210, 1, 0], ['q1', 360, 210, 0, 0], ['qf', 600, 210, 0, 1]], edges: [['q0', 'q0', '0,0,D; 1,1,D'], ['q0', 'q1', 'Δ,Δ,I'], ['q1', 'q1', '1,0,I'], ['q1', 'qf', '0,1,N; Δ,1,N']] },
      'Vacío': { model: 'tm', opts: { tapes: 1 }, states: [], edges: [] }
    }
  });

  window.EDITOR_MODELS = Object.assign(window.EDITOR_MODELS || {}, {
    tm: {
      id: 'tm', name: 'Máquina de Turing', noTape: true, defaultOpts: () => ({ tapes: 1 }),
      defaultLabel: g => Array(K(g)).fill('a').join('|') + ',' + Array(K(g)).fill('a').join('|') + ',' + Array(K(g)).fill('D').join('|'),
      help: 'Cada transición es «lee,escribe,mueve» (I, D o N). Δ es el blanco; * lee cualquier símbolo y = deja la celda como está. Con varias cintas, cada parte lleva un elemento por cinta separados por «|». Los estados finales son de parada.',
      hint: 'Seleccioná un estado o una transición para editarlo.', edgeLabel: 'lee,escribe,mueve (varias con «;»)', edgeNote: 'I izquierda · D derecha · N nulo · Δ blanco · con varias cintas: a|b,a|a,D|I',
      optsHtml: '<div class="row" style="margin:8px 0"><label class="sl-mini">Cantidad de cintas <select id="tm-k"><option>1</option><option>2</option><option>3</option><option>4</option></select></label></div>',
      bindOpts(g, c) {
        if (!g.opts.tapes) g.opts.tapes = 1; c.$('#tm-k').value = String(g.opts.tapes);
        c.$('#tm-k').onchange = e => { c.push(); g.opts.tapes = +e.target.value; delete g.opts.catalog; c.redraw(); };
      },
      analysis(g) {
        const m = machineOf(g), d = G.determinism(m), fin = new Set(m.final), out = new Set(m.rules.map(r => r[0])), halting = m.final.filter(q => out.has(q));
        return '<p style="margin:6px 0"><b>' + (d.det ? 'MT determinista' : 'MT con reglas que se superponen') + '</b> · ' + m.tapes + ' cinta' + (m.tapes > 1 ? 's' : '') + ' · ' + m.rules.length + ' transiciones' + (m.initials !== 1 ? ' · <span class="bad-msg">estados iniciales: ' + m.initials + '</span>' : '') + '</p>' +
          (m.final.length === 0 ? '<p class="bad-msg" style="margin:0 0 6px">No hay estados finales: la máquina nunca acepta.</p>' : '') + (halting.length ? '<p class="lab-note" style="margin:0 0 6px">Los estados finales son de parada: se ignoran las transiciones que salen de ' + esc(halting.join(', ')) + '.</p>' : '') +
          (d.conflicts.length ? '<ul class="lab-note" style="margin:0 0 8px;padding-left:18px">' + d.conflicts.slice(0, 5).map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>' : '') + (m.errors.length ? '<p class="bad-msg">' + m.errors.map(esc).join('<br>') + '</p>' : '') +
          '<div style="max-height:260px;overflow:auto"><table class="pt"><thead><tr><th>De</th><th>Lee</th><th>A</th><th>Escribe</th><th>Mueve</th></tr></thead><tbody>' + flat(m).slice(0, 300).map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      },
      simulate(g, w) {
        const m = machineOf(g), k = m.tapes, fail = t => ({ steps: [{ active: [], pos: 0, detail: '<span class="bad-msg">' + t + '</span>' }], accepted: false, summary: 'No se puede ejecutar' });
        if (m.errors.length) return fail(m.errors.map(esc).join('<br>')); if (!m.start) return fail('Marcá un estado inicial.');
        const st = T.start(m, w), steps = [], snap = () => { const s = { q: st.q, n: st.steps, wins: st.tapes.map((c, i) => win(c, st.heads[i])) }; steps.push({ active: [s.q], pos: 0, detail: () => '<p class="lab-note" style="margin:6px 0 4px">Estado <b>' + esc(s.q) + '</b> · paso ' + s.n + '</p>' + rows(s, k) }); };
        let status = 'run'; snap();
        while (status === 'run' && st.steps < LIMIT) { status = T.step(m, st); snap(); }
        const tp = T.tapeStrs(st).map(x => x || 'λ'), last = steps[steps.length - 1], d0 = last.detail;
        last.detail = () => d0() + (status === 'accept' ? '<p class="lab-note" style="margin:4px 0 0">Cinta final: <code>' + tp.map(esc).join(' | ') + '</code></p>' : '');
        return { steps, accepted: status === 'accept', summary: status === 'accept' ? 'Acepta en ' + st.steps + ' pasos' : status === 'reject' ? 'Rechaza: se bloquea en ' + st.steps + ' pasos' : 'Sin terminar (límite de ' + LIMIT + ' pasos)' };
      },
      ops(ctx) {
        return {
          buttons: [],
          extra: '<label class="sl-mini" style="margin-top:6px">Probar varias entradas (una por línea)<br><textarea id="tm-batch" rows="4" spellcheck="false" style="width:100%;font:600 .85rem var(--mono);border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--surface);color:var(--ink)">aabb\naab\nab</textarea></label><button type="button" class="btn sm" id="tm-batch-go" style="margin-top:6px">Probar entradas</button>' +
            '<label class="sl-mini" style="margin-top:12px">Máquinas de la guía (parciales y TP 4)<br><select id="tm-cat" style="max-width:100%">' + T.machines.map(m => '<option value="' + m.id + '">' + esc(m.name + ' · ' + m.lang.slice(0, 60)) + '</option>').join('') + '</select></label><button type="button" class="btn ghost sm" id="tm-cat-go" style="margin-top:6px">Cargar en el lienzo</button>',
          run() {},
          bindExtra() {
            ctx.$('#tm-batch-go').onclick = () => {
              const g = ctx.get(), m = machineOf(g); if (m.errors.length || !m.start) { ctx.out('<p class="bad-msg">' + (m.errors.length ? m.errors.map(esc).join('<br>') : 'Marcá un estado inicial.') + '</p>'); return; }
              const ws = ctx.$('#tm-batch').value.split('\n').map(x => x.replace(/[\s]/g, '')).filter(x => x !== '' || false).slice(0, 40);
              ctx.out('<table class="pt"><thead><tr><th>Entrada</th><th>Resultado</th><th>Pasos</th><th>Cinta final</th></tr></thead><tbody>' + ws.map(w => { const r = T.run(m, w, LIMIT); return '<tr><td><code>' + esc(w) + '</code></td><td class="' + (r.status === 'accept' ? 'ok' : 'bad') + '">' + (r.status === 'accept' ? 'acepta' : r.status === 'reject' ? 'rechaza' : 'límite') + '</td><td>' + r.steps + '</td><td><code>' + (esc(r.tapes ? r.tapes.join(' | ') : r.tape) || 'λ') + '</code></td></tr>'; }).join('') + '</tbody></table>');
            };
            ctx.$('#tm-cat-go').onclick = () => {
              const m = T.machines.find(x => x.id === ctx.$('#tm-cat').value), r = G.toGraph(m), gg = AF.layout(r.graph, 760, 420);
              gg.model = 'tm'; gg.opts = { tapes: r.tapes, catalog: m.id }; ctx.push(); ctx.load(gg);
              ctx.out('<p class="lab-note"><b>' + esc(m.name) + '.</b> ' + esc(m.lang) + '. ' + esc(m.idea) + (m.rules.length > 40 ? ' Es una máquina grande (' + m.rules.length + ' transiciones): conviene mirar la tabla del análisis.' : '') + ' Entrada: ' + (m.id === 'dup' || m.alphabet ? 'una palabra sobre {' + [...m.alphabet].join(', ') + '}' : '') + (m.multi || m.inputs && m.tapes ? ' en el formato «x,y» o «w» según la máquina (ver las pruebas de la guía)' : '') + '.</p>');
            };
          }
        };
      }
    }
  });
})();
