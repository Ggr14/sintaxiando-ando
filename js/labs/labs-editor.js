/* Entorno de autómatas (tipo JFLAP): editor visual de AFD, AFND y AF-λ con simulación, análisis, conversiones y comparación. */
(function () {
  'use strict';
  const { LAB, LABS } = window;
  const { esc, shell } = LAB;
  const AF = window.AF, W = 760, H = 420, R = 22, KEY = 'sintaxiando-editor';

  const EXAMPLES = {
    'AFD · termina en xyx': { states: [['q0', 80, 210, 1, 0], ['q1', 240, 210, 0, 0], ['q2', 400, 210, 0, 0], ['q3', 560, 210, 0, 1]], edges: [['q0', 'q1', 'x'], ['q0', 'q0', 'y'], ['q1', 'q2', 'y'], ['q1', 'q1', 'x'], ['q2', 'q3', 'x'], ['q2', 'q0', 'y'], ['q3', 'q1', 'x'], ['q3', 'q2', 'y']] },
    'AFND · termina en ab': { states: [['q0', 120, 210, 1, 0], ['q1', 320, 210, 0, 0], ['q2', 520, 210, 0, 1]], edges: [['q0', 'q0', 'a,b'], ['q0', 'q1', 'a'], ['q1', 'q2', 'b']] },
    'AF-λ · a*b*c*': { states: [['q0', 120, 210, 1, 0], ['q1', 320, 210, 0, 0], ['q2', 520, 210, 0, 1]], edges: [['q0', 'q0', 'a'], ['q0', 'q1', 'λ'], ['q1', 'q1', 'b'], ['q1', 'q2', 'λ'], ['q2', 'q2', 'c']] },
    'Vacío': { states: [], edges: [] }
  };
  const build = ex => ({ states: ex.states.map(s => ({ id: s[0], x: s[1], y: s[2], i: !!s[3], f: !!s[4] })), edges: ex.edges.map((e, k) => ({ id: 'e' + k, from: e[0], to: e[1], label: e[2] })) });

  LABS.editor = {
    title: 'Entorno de autómatas (tipo JFLAP)', sec: 'automatas', desc: 'Dibujá un autómata finito (AFD, AFND o AF-λ), simulalo, analizalo y convertilo: subconjuntos, completar, complementar, minimizar, expresión regular y comparación.',
    mount(el) {
      let g = null; try { g = JSON.parse(localStorage.getItem(KEY)); } catch (e) { g = null; }
      if (!g || !g.states) g = build(EXAMPLES['AFD · termina en xyx']);
      let tool = 'move', sel = null, edgeFrom = null, drag = null, undo = [], copy = null, simTr = null, simPos = 0, pending = null, nextN = 0;
      el.innerHTML = shell('Entorno de autómatas', 'Elegí una herramienta, dibujá estados y transiciones, y probá cadenas. Los símbolos de una transición se separan con coma; λ es la transición lambda.',
        '<div class="row ed-bar"><div class="seg" role="group" aria-label="Herramienta"><button type="button" data-t="move">Mover</button><button type="button" data-t="state">Estado</button><button type="button" data-t="edge">Transición</button><button type="button" data-t="del">Borrar</button></div>' +
        '<select id="ed-ex" aria-label="Ejemplos">' + Object.keys(EXAMPLES).map(k => '<option>' + esc(k) + '</option>').join('') + '</select><button type="button" class="btn ghost sm" id="ed-undo">Deshacer</button></div>' +
        '<div class="ed-grid"><div><svg id="ed-svg" class="ed-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Lienzo del autómata"></svg><p class="lab-note" id="ed-hint"></p></div>' +
        '<div class="ed-side"><div id="ed-sel" class="ed-box"></div>' +
        '<details class="ed-box" open><summary>Simular</summary><div class="lab-ctl row"><label class="sl-mini">Cadena <input class="afd-in" id="ed-in" value="" spellcheck="false" autocomplete="off" style="width:150px"></label><button type="button" class="btn sm" id="ed-step">Paso</button><button type="button" class="btn sm" id="ed-run">Ejecutar</button><button type="button" class="btn ghost sm" id="ed-reset">Reiniciar</button></div><div id="ed-sim"></div></details>' +
        '<details class="ed-box"><summary>Análisis</summary><div id="ed-an"></div></details>' +
        '<details class="ed-box"><summary>Convertir y operar</summary><div class="ed-ops"><button type="button" class="btn sm" data-o="dfa">A AFD</button><button type="button" class="btn sm" data-o="complete">Completar</button><button type="button" class="btn sm" data-o="comp">Complemento</button><button type="button" class="btn sm" data-o="min">Minimizar</button><button type="button" class="btn ghost sm" data-o="save">Guardar copia</button><button type="button" class="btn ghost sm" data-o="cmp">Comparar con la copia</button></div>' +
        '<label class="sl-mini" style="margin-top:10px">Desde una expresión regular (+ unión, . concatenación, * clausura)<br><input class="afd-in" id="ed-re" placeholder="(a+b)*.a.b" spellcheck="false" style="width:100%"></label><button type="button" class="btn sm" id="ed-re-go" style="margin-top:6px">Construir AF-λ (Thompson)</button><div id="ed-out"></div></details>' +
        '<details class="ed-box"><summary>Guardar y cargar</summary><textarea id="ed-json" rows="5" spellcheck="false" style="width:100%;font:500 .8rem var(--mono);border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--surface);color:var(--ink)"></textarea><div class="row" style="margin-top:6px"><button type="button" class="btn ghost sm" id="ed-exp">Exportar</button><button type="button" class="btn ghost sm" id="ed-imp">Importar</button></div></details></div></div>');
      const $ = s => el.querySelector(s), svg = $('#ed-svg');
      const save = () => { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { /* sin almacenamiento */ } };
      const push = () => { undo.push(JSON.stringify(g)); if (undo.length > 40) undo.shift(); };
      const newId = () => { const used = new Set(g.states.map(s => s.id)); let n = 0; while (used.has('q' + n)) n++; return 'q' + n; };
      const stateOf = id => g.states.find(s => s.id === id);
      const edgeOf = (a, b) => g.edges.find(e => e.from === a && e.to === b);

      // ---------- dibujo ----------
      const draw = () => {
        const active = new Set(simTr ? simTr.trace[simPos].set : []);
        let h = '<defs><marker id="ed-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink-2)"/></marker><marker id="ed-ar-s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker></defs>';
        g.edges.forEach(e => {
          const a = stateOf(e.from), b = stateOf(e.to); if (!a || !b) return; const on = sel && sel.t === 'e' && sel.id === e.id; let d, lx, ly;
          if (a === b) { d = 'M' + (a.x - 12) + ' ' + (a.y - R + 2) + 'C' + (a.x - 34) + ' ' + (a.y - 70) + ' ' + (a.x + 34) + ' ' + (a.y - 70) + ' ' + (a.x + 12) + ' ' + (a.y - R + 2); lx = a.x; ly = a.y - 66; }
          else {
            const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, curved = !!edgeOf(e.to, e.from);
            if (curved) { const cx = (a.x + b.x) / 2 - uy * 34, cy = (a.y + b.y) / 2 + ux * 34, n1 = Math.hypot(cx - a.x, cy - a.y), n2 = Math.hypot(cx - b.x, cy - b.y); d = 'M' + (a.x + (cx - a.x) / n1 * R) + ' ' + (a.y + (cy - a.y) / n1 * R) + 'Q' + cx + ' ' + cy + ' ' + (b.x + (cx - b.x) / n2 * (R + 3)) + ' ' + (b.y + (cy - b.y) / n2 * (R + 3)); lx = (a.x + b.x) / 2 - uy * 22; ly = (a.y + b.y) / 2 + ux * 22 + 4; }
            else { d = 'M' + (a.x + ux * R) + ' ' + (a.y + uy * R) + 'L' + (b.x - ux * (R + 3)) + ' ' + (b.y - uy * (R + 3)); lx = (a.x + b.x) / 2 - uy * 12; ly = (a.y + b.y) / 2 + ux * 12 + 4; }
          }
          h += '<g class="ed-edge' + (on ? ' sel' : '') + '" data-e="' + e.id + '"><path d="' + d + '" class="hit"/><path d="' + d + '" class="line" marker-end="url(#' + (on ? 'ed-ar-s' : 'ed-ar') + ')"/><text x="' + lx + '" y="' + ly + '" text-anchor="middle">' + esc(e.label || 'λ') + '</text></g>';
        });
        g.states.forEach(s => {
          const on = sel && sel.t === 's' && sel.id === s.id;
          h += '<g class="ed-node' + (active.has(s.id) ? ' on' : '') + (on ? ' sel' : '') + (edgeFrom === s.id ? ' src' : '') + '" data-s="' + esc(s.id) + '">' + (s.i ? '<path d="M' + (s.x - R - 34) + ' ' + s.y + 'L' + (s.x - R - 2) + ' ' + s.y + '" class="init" marker-end="url(#ed-ar)"/>' : '') + '<circle cx="' + s.x + '" cy="' + s.y + '" r="' + R + '"/>' + (s.f ? '<circle class="fin" cx="' + s.x + '" cy="' + s.y + '" r="' + (R - 5) + '"/>' : '') + '<text x="' + s.x + '" y="' + (s.y + 5) + '" text-anchor="middle">' + esc(s.id) + '</text></g>';
        });
        svg.innerHTML = h;
        el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tool));
        $('#ed-hint').textContent = { move: 'Arrastrá los estados. Tocá un estado o una transición para editarlo.', state: 'Tocá el lienzo para agregar un estado.', edge: edgeFrom ? 'Ahora tocá el estado de destino (o el mismo, para un lazo).' : 'Tocá el estado de origen y después el de destino.', del: 'Tocá un estado o una transición para borrarlo.' }[tool];
        panel(); analysis(); sim(); save();
      };
      // ---------- panel del elemento seleccionado ----------
      const panel = () => {
        const box = $('#ed-sel');
        if (sel && sel.t === 's' && stateOf(sel.id)) {
          const s = stateOf(sel.id);
          box.innerHTML = '<b>Estado</b><label class="sl-mini">Nombre <input class="afd-in" id="p-name" value="' + esc(s.id) + '" style="width:90px"></label><label class="chk"><input type="checkbox" id="p-i"' + (s.i ? ' checked' : '') + '> Inicial</label> <label class="chk"><input type="checkbox" id="p-f"' + (s.f ? ' checked' : '') + '> Final</label>';
          $('#p-name').onchange = e => { const v = e.target.value.trim(); if (!v || (v !== s.id && stateOf(v))) { e.target.value = s.id; return; } push(); g.edges.forEach(x => { if (x.from === s.id) x.from = v; if (x.to === s.id) x.to = v; }); s.id = v; sel.id = v; draw(); };
          $('#p-i').onchange = e => { push(); s.i = e.target.checked; draw(); }; $('#p-f').onchange = e => { push(); s.f = e.target.checked; draw(); };
        } else if (sel && sel.t === 'e' && g.edges.find(x => x.id === sel.id)) {
          const e = g.edges.find(x => x.id === sel.id);
          box.innerHTML = '<b>Transición ' + esc(e.from) + ' → ' + esc(e.to) + '</b><label class="sl-mini">Símbolos (con coma; λ para lambda) <input class="afd-in" id="p-lab" value="' + esc(e.label) + '" style="width:100%"></label>';
          $('#p-lab').oninput = ev => { e.label = ev.target.value; save(); analysis(); sim(); svg.querySelector('[data-e="' + e.id + '"] text').textContent = e.label || 'λ'; };
          $('#p-lab').onchange = () => { push(); draw(); };
          if (pending === e.id) { pending = null; $('#p-lab').focus(); $('#p-lab').select(); }
        } else box.innerHTML = '<span class="lab-note" style="margin:0">Seleccioná un estado o una transición para editarlo.</span>';
      };
      // ---------- análisis ----------
      const analysis = () => {
        if (!g.states.length) { $('#ed-an').innerHTML = '<p class="lab-note">El lienzo está vacío.</p>'; return; }
        const a = AF.analyze(g), N = AF.norm(g), cols = a.alphabet.concat(N.T.size && [...N.T.values()].some(l => l.some(t => t.sym === '')) ? [''] : []);
        const cell = (q, c) => { const to = (N.T.get(q) || []).filter(t => t.sym === c).map(t => t.to); return to.length ? to.join(', ') : '—'; };
        $('#ed-an').innerHTML = '<p style="margin:6px 0"><b>' + a.kind + '</b>' + (a.kind === 'AFD' ? (a.complete ? ', completo' : ', incompleto') : '') + (a.connected ? '' : ' · inaccesibles: ' + esc(a.unreachable.join(', '))) + (a.initials !== 1 ? ' · <span class="bad-msg">estados iniciales: ' + a.initials + '</span>' : '') + '</p><p class="lab-note" style="margin:0 0 8px">Alfabeto: {' + a.alphabet.map(esc).join(', ') + '}</p>' +
          '<table class="pt delta"><thead><tr><th></th>' + cols.map(c => '<th>' + (c === '' ? 'λ' : esc(c)) + '</th>').join('') + '</tr></thead><tbody>' + g.states.map(s => '<tr><th>' + (s.i ? '→ ' : '') + (s.f ? '* ' : '') + esc(s.id) + '</th>' + cols.map(c => '<td>' + esc(cell(s.id, c)) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
      };
      // ---------- simulación ----------
      const reset = () => { simTr = null; simPos = 0; draw(); };
      const sim = () => {
        if (!simTr) { $('#ed-sim').innerHTML = ''; return; }
        const w = $('#ed-in').value.replace(/[λ\s]/g, ''), t = simTr.trace[simPos], last = simPos === simTr.trace.length - 1, N = AF.norm(g), acc = t.set.some(q => N.F.has(q));
        $('#ed-sim').innerHTML = '<div class="afd-tape"><span class="afd-cells">' + (w ? [...w].map((c, k) => '<b class="' + (k < simPos ? 'past' : k === simPos ? 'now' : '') + '">' + esc(c) + '</b>').join('') : '<b>λ</b>') + '</span><span class="afd-res ' + (last ? (acc ? 'ok' : 'bad') : '') + '">' + (last ? (acc ? 'Aceptada' : 'Rechazada') : 'Estados activos: {' + t.set.join(', ') + '}') + '</span></div>' + (last ? '<p class="lab-note" style="margin:4px 0 0">Estados al terminar: {' + t.set.join(', ') + '}</p>' : '');
      };
      const start = () => { simTr = AF.trace(g, $('#ed-in').value.replace(/[λ\s]/g, '')); };
      $('#ed-step').onclick = () => { if (!simTr) { start(); simPos = 0; } else if (simPos < simTr.trace.length - 1) simPos++; draw(); };
      $('#ed-run').onclick = () => { start(); simPos = simTr.trace.length - 1; draw(); };
      $('#ed-reset').onclick = reset; $('#ed-in').oninput = reset;

      // ---------- interacción con el lienzo ----------
      const pos = ev => { const r = svg.getBoundingClientRect(); return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height }; };
      svg.addEventListener('pointerdown', ev => {
        const ns = ev.target.closest('[data-s]'), ne = ev.target.closest('[data-e]'), p = pos(ev);
        if (tool === 'state' && !ns && !ne) { push(); const id = newId(); g.states.push({ id, x: Math.round(p.x), y: Math.round(p.y), i: g.states.length === 0, f: false }); sel = { t: 's', id }; draw(); return; }
        if (tool === 'del') { if (ns) { push(); const id = ns.dataset.s; g.states = g.states.filter(s => s.id !== id); g.edges = g.edges.filter(e => e.from !== id && e.to !== id); sel = null; draw(); } else if (ne) { push(); g.edges = g.edges.filter(e => e.id !== ne.dataset.e); sel = null; draw(); } return; }
        if (tool === 'edge' && ns) {
          const id = ns.dataset.s;
          if (!edgeFrom) { edgeFrom = id; draw(); return; }
          push(); let e = edgeOf(edgeFrom, id); if (!e) { e = { id: 'e' + Date.now().toString(36) + g.edges.length, from: edgeFrom, to: id, label: 'a' }; g.edges.push(e); } sel = { t: 'e', id: e.id }; pending = e.id; edgeFrom = null; draw(); return;
        }
        if (ns) { sel = { t: 's', id: ns.dataset.s }; if (tool === 'move') { const s = stateOf(ns.dataset.s); drag = { s, dx: p.x - s.x, dy: p.y - s.y, moved: false }; svg.setPointerCapture(ev.pointerId); } draw(); return; }
        if (ne) { sel = { t: 'e', id: ne.dataset.e }; draw(); return; }
        sel = null; edgeFrom = null; draw();
      });
      svg.addEventListener('pointermove', ev => { if (!drag) return; const p = pos(ev); if (!drag.moved) { push(); drag.moved = true; } drag.s.x = Math.max(R, Math.min(W - R, Math.round(p.x - drag.dx))); drag.s.y = Math.max(R, Math.min(H - R, Math.round(p.y - drag.dy))); draw(); });
      svg.addEventListener('pointerup', () => { drag = null; });
      el.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { tool = b.dataset.t; edgeFrom = null; draw(); }; });
      $('#ed-ex').onchange = e => { push(); g = build(EXAMPLES[e.target.value]); sel = null; simTr = null; draw(); };
      $('#ed-undo').onclick = () => { if (undo.length) { g = JSON.parse(undo.pop()); sel = null; simTr = null; draw(); } };

      // ---------- conversiones y operaciones ----------
      const useBtn = r => { const id = 'use' + Math.random().toString(36).slice(2, 6); return { id, html: '<button type="button" class="btn sm" id="' + id + '" style="margin-top:8px">Usar este autómata</button>', bind: () => { $('#' + id).onclick = () => { push(); g = r; sel = null; simTr = null; draw(); $('#ed-out').innerHTML = '<p class="lab-note">Cargado en el lienzo.</p>'; }; } }; };
      const out = html => { $('#ed-out').innerHTML = html; };
      const guard = () => { if (!g.states.length) { out('<p class="bad-msg">El lienzo está vacío.</p>'); return false; } if (!g.states.some(s => s.i)) { out('<p class="bad-msg">Marcá un estado inicial.</p>'); return false; } return true; };
      el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => {
        const o = b.dataset.o;
        if (o === 'save') { copy = JSON.parse(JSON.stringify(g)); out('<p class="lab-note">Copia guardada. Cambiá el autómata y usá «Comparar con la copia».</p>'); return; }
        if (!guard()) return;
        if (o === 'cmp') { if (!copy) { out('<p class="bad-msg">Primero guardá una copia.</p>'); return; } const r = AF.equivalent(g, copy); out(r.eq ? '<div class="verif"><span aria-hidden="true">✓</span><span>Los dos autómatas aceptan <b>el mismo lenguaje</b>.</span></div>' : '<div class="verif" style="background:var(--bad-soft);border-color:var(--bad)"><span aria-hidden="true">✗</span><span>No son equivalentes: la palabra <code>' + (esc(r.witness) || 'λ') + '</code> la acepta uno y el otro no.</span></div>'); return; }
        if (o === 'dfa') { const r = AF.toDFA(g), u = useBtn(r.graph); out('<p class="lab-note" style="margin:6px 0">Construcción de subconjuntos: cada estado del AFD es un conjunto de estados del original (con clausura λ).</p>' + '<table class="pt"><thead><tr><th>Estado</th><th>Conjunto</th>' + r.alphabet.map(a => '<th>' + esc(a) + '</th>').join('') + '</tr></thead><tbody>' + r.rows.map(x => '<tr><td>' + esc(x.id) + '</td><td>{' + esc(x.set.join(', ')) + '}</td>' + r.alphabet.map(a => '<td>' + esc(x.moves[a].id) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' + u.html); u.bind(); return; }
        if (o === 'complete') { const r = AF.complete(AF.analyze(g).kind === 'AFD' ? g : AF.toDFA(g).graph), u = useBtn(r); out('<p class="lab-note" style="margin:6px 0">Se agregó un sumidero para las transiciones que faltaban.</p>' + u.html); u.bind(); return; }
        if (o === 'comp') { const r = AF.complement(g), u = useBtn(r); out('<p class="lab-note" style="margin:6px 0">Se pasó a AFD completo y se intercambiaron finales con no finales.</p>' + u.html); u.bind(); return; }
        if (o === 'min') { const r = AF.minimize(g), u = useBtn(r.graph); out('<ol class="lab-note" style="margin:6px 0;padding-left:20px">' + r.steps.map(s => '<li>' + esc(s.t) + '</li>').join('') + '</ol><p style="margin:6px 0"><b>Resultado:</b> ' + r.graph.states.length + ' estados, clases ' + r.blocks.map(x => '{' + esc(x.join(', ')) + '}').join(' ') + '.</p>' + u.html); u.bind(); }
      }; });
      $('#ed-re-go').onclick = () => { try { const r = AF.fromRegex($('#ed-re').value); push(); g = r; sel = null; simTr = null; draw(); out('<p class="lab-note">AF-λ de ' + r.states.length + ' estados cargado en el lienzo. Usá «A AFD» y «Minimizar» para seguir.</p>'); } catch (e) { out('<p class="bad-msg">' + esc(e.message) + '</p>'); } };
      $('#ed-exp').onclick = () => { $('#ed-json').value = JSON.stringify(g); };
      $('#ed-imp').onclick = () => { try { const v = JSON.parse($('#ed-json').value); if (!v.states || !v.edges) throw new Error('x'); push(); g = v; sel = null; simTr = null; draw(); } catch (e) { out('<p class="bad-msg">El texto no es un autómata válido.</p>'); } };
      draw();
    }
  };
})();
