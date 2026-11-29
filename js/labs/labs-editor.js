/* Entorno de autómatas (tipo JFLAP): un mismo lienzo para dibujar, simular, analizar y convertir distintos modelos.
   Modelos: autómata finito (AFD, AFND, AF-λ) y autómata de pila. Cada modelo aporta su forma de etiqueta, su simulación,
   su análisis y sus operaciones. */
(function () {
  'use strict';
  const { LAB, LABS } = window;
  const { esc, shell } = LAB;
  const AF = window.AF, PDA = window.PDA, W = 760, H = 420, R = 22, KEY = 'sintaxiando-editor-2';
  const build = ex => ({ model: ex.model || 'af', opts: ex.opts || {}, states: ex.states.map(s => ({ id: s[0], x: s[1], y: s[2], i: !!s[3], f: !!s[4] })), edges: ex.edges.map((e, k) => ({ id: 'e' + k, from: e[0], to: e[1], label: e[2] })) });
  const row3 = (y, names, fin) => names.map((n, k) => [n, 120 + k * 200, y, k === 0, fin.includes(n)]);

  const EXAMPLES = {
    af: {
      'AFD · termina en xyx': { states: [['q0', 80, 210, 1, 0], ['q1', 240, 210, 0, 0], ['q2', 400, 210, 0, 0], ['q3', 560, 210, 0, 1]], edges: [['q0', 'q1', 'x'], ['q0', 'q0', 'y'], ['q1', 'q2', 'y'], ['q1', 'q1', 'x'], ['q2', 'q3', 'x'], ['q2', 'q0', 'y'], ['q3', 'q1', 'x'], ['q3', 'q2', 'y']] },
      'AFND · termina en ab': { states: row3(210, ['q0', 'q1', 'q2'], ['q2']), edges: [['q0', 'q0', 'a,b'], ['q0', 'q1', 'a'], ['q1', 'q2', 'b']] },
      'AF-λ · a*b*c*': { states: row3(210, ['q0', 'q1', 'q2'], ['q2']), edges: [['q0', 'q0', 'a'], ['q0', 'q1', 'λ'], ['q1', 'q1', 'b'], ['q1', 'q2', 'λ'], ['q2', 'q2', 'c']] },
      'Vacío': { states: [], edges: [] }
    },
    ap: {
      'aⁿbⁿ, n ≥ 1 (estado final)': { model: 'ap', opts: { stack0: 'Z', mode: 'final' }, states: row3(210, ['q0', 'q1', 'q2'], ['q2']), edges: [['q0', 'q0', 'a,Z,AZ; a,A,AA'], ['q0', 'q1', 'b,A,λ'], ['q1', 'q1', 'b,A,λ'], ['q1', 'q2', 'λ,Z,Z']] },
      'Palíndromos pares (pila vacía, no determinista)': { model: 'ap', opts: { stack0: '', mode: 'vacia' }, states: [['q0', 200, 210, 1, 0], ['q1', 500, 210, 0, 0]], edges: [['q0', 'q0', 'a,λ,A; b,λ,B'], ['q0', 'q1', 'λ,λ,λ'], ['q1', 'q1', 'a,A,λ; b,B,λ']] },
      'Paréntesis balanceados (estado final)': { model: 'ap', opts: { stack0: 'Z', mode: 'final' }, states: [['q0', 200, 210, 1, 0], ['q1', 500, 210, 0, 1]], edges: [['q0', 'q0', '(,Z,AZ; (,A,AA; ),A,λ'], ['q0', 'q1', 'λ,Z,Z']] },
      'Vacío': { model: 'ap', opts: { stack0: 'Z', mode: 'final' }, states: [], edges: [] }
    }
  };

  // =============================================================== modelo: autómata finito
  const modelAF = {
    id: 'af', name: 'Autómata finito', defaultLabel: 'a', help: 'Los símbolos de una transición se separan con coma; λ es la transición lambda.', hint: 'Seleccioná un estado o una transición para editarlo.',
    analysis(g) {
      const a = AF.analyze(g), N = AF.norm(g), cols = a.alphabet.concat([...N.T.values()].some(l => l.some(t => t.sym === '')) ? [''] : []);
      const cell = (q, c) => { const to = (N.T.get(q) || []).filter(t => t.sym === c).map(t => t.to); return to.length ? to.join(', ') : '—'; };
      return '<p style="margin:6px 0"><b>' + a.kind + '</b>' + (a.kind === 'AFD' ? (a.complete ? ', completo' : ', incompleto') : '') + (a.connected ? '' : ' · inaccesibles: ' + esc(a.unreachable.join(', '))) + (a.initials !== 1 ? ' · <span class="bad-msg">estados iniciales: ' + a.initials + '</span>' : '') + '</p><p class="lab-note" style="margin:0 0 8px">Alfabeto: {' + a.alphabet.map(esc).join(', ') + '}</p>' +
        '<table class="pt delta"><thead><tr><th></th>' + cols.map(c => '<th>' + (c === '' ? 'λ' : esc(c)) + '</th>').join('') + '</tr></thead><tbody>' + g.states.map(s => '<tr><th>' + (s.i ? '→ ' : '') + (s.f ? '* ' : '') + esc(s.id) + '</th>' + cols.map(c => '<td>' + esc(cell(s.id, c)) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
    },
    simulate(g, w) {
      const t = AF.trace(g, w), N = AF.norm(g);
      return { steps: t.trace.map((x, k) => ({ active: x.set, pos: k, detail: 'Estados activos: {' + x.set.join(', ') + '}' })), accepted: t.accepted, summary: t.accepted ? 'Aceptada' : 'Rechazada' };
    },
    ops(ctx) {
      const { g, out, push, load, guard, copyRef } = ctx;
      return {
        buttons: [['dfa', 'A AFD'], ['complete', 'Completar'], ['comp', 'Complemento'], ['min', 'Minimizar'], ['save', 'Guardar copia', 1], ['cmp', 'Comparar con la copia', 1]],
        extra: '<label class="sl-mini" style="margin-top:10px">Desde una expresión regular (+ unión, . concatenación, * clausura)<br><input class="afd-in" id="ed-re" placeholder="(a+b)*.a.b" spellcheck="false" style="width:100%"></label><button type="button" class="btn sm" id="ed-re-go" style="margin-top:6px">Construir AF-λ (Thompson)</button>',
        run(o) {
          const G = ctx.get(), useBtn = r => { const id = 'use' + Math.random().toString(36).slice(2, 6); return { html: '<button type="button" class="btn sm" id="' + id + '" style="margin-top:8px">Usar este autómata</button>', bind: () => { ctx.$('#' + id).onclick = () => { ctx.push(); ctx.load(r); out('<p class="lab-note">Cargado en el lienzo.</p>'); }; } }; };
          if (o === 'save') { ctx.copy.v = JSON.parse(JSON.stringify(G)); out('<p class="lab-note">Copia guardada. Cambiá el autómata y usá «Comparar con la copia».</p>'); return; }
          if (!guard()) return;
          if (o === 'cmp') { if (!ctx.copy.v) { out('<p class="bad-msg">Primero guardá una copia.</p>'); return; } const r = AF.equivalent(G, ctx.copy.v); out(r.eq ? '<div class="verif"><span aria-hidden="true">✓</span><span>Los dos autómatas aceptan <b>el mismo lenguaje</b>.</span></div>' : '<div class="verif" style="background:var(--bad-soft);border-color:var(--bad)"><span aria-hidden="true">✗</span><span>No son equivalentes: la palabra <code>' + (esc(r.witness) || 'λ') + '</code> la acepta uno y el otro no.</span></div>'); return; }
          if (o === 'dfa') { const r = AF.toDFA(G), u = useBtn(r.graph); out('<p class="lab-note" style="margin:6px 0">Construcción de subconjuntos: cada estado del AFD es un conjunto de estados del original (con clausura λ).</p><table class="pt"><thead><tr><th>Estado</th><th>Conjunto</th>' + r.alphabet.map(a => '<th>' + esc(a) + '</th>').join('') + '</tr></thead><tbody>' + r.rows.map(x => '<tr><td>' + esc(x.id) + '</td><td>{' + esc(x.set.join(', ')) + '}</td>' + r.alphabet.map(a => '<td>' + esc(x.moves[a].id) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' + u.html); u.bind(); return; }
          if (o === 'complete') { const r = AF.complete(AF.analyze(G).kind === 'AFD' ? G : AF.toDFA(G).graph), u = useBtn(r); out('<p class="lab-note" style="margin:6px 0">Se agregó un sumidero para las transiciones que faltaban.</p>' + u.html); u.bind(); return; }
          if (o === 'comp') { const r = AF.complement(G), u = useBtn(r); out('<p class="lab-note" style="margin:6px 0">Se pasó a AFD completo y se intercambiaron finales con no finales.</p>' + u.html); u.bind(); return; }
          if (o === 'min') { const r = AF.minimize(G), u = useBtn(r.graph); out('<ol class="lab-note" style="margin:6px 0;padding-left:20px">' + r.steps.map(s => '<li>' + esc(s.t) + '</li>').join('') + '</ol><p style="margin:6px 0"><b>Resultado:</b> ' + r.graph.states.length + ' estados, clases ' + r.blocks.map(x => '{' + esc(x.join(', ')) + '}').join(' ') + '.</p>' + u.html); u.bind(); }
        },
        bindExtra() { ctx.$('#ed-re-go').onclick = () => { try { const r = AF.fromRegex(ctx.$('#ed-re').value); ctx.push(); ctx.load(r); out('<p class="lab-note">AF-λ de ' + r.states.length + ' estados cargado en el lienzo. Usá «A AFD» y «Minimizar» para seguir.</p>'); } catch (e) { out('<p class="bad-msg">' + esc(e.message) + '</p>'); } }; }
      };
    }
  };

  // =============================================================== modelo: autómata de pila
  const modelAP = {
    id: 'ap', name: 'Autómata de pila', defaultLabel: 'a,λ,A', help: 'Cada transición es «lee,saca,pone» (λ = nada, Δ = fin de cadena). Se pueden poner varias separadas por «;». La pila se escribe con el tope a la izquierda.', hint: 'Seleccioná un estado o una transición para editarlo.',
    optsHtml: '<div class="row" style="margin:8px 0"><label class="sl-mini">Símbolo inicial de la pila <input class="afd-in" id="ap-z" style="width:70px" maxlength="1"></label><label class="sl-mini">Aceptación <select id="ap-mode"><option value="final">Por estado final</option><option value="vacia">Por pila vacía</option></select></label></div>',
    analysis(g) {
      const d = PDA.determinism(g), N = PDA.norm(g), rows = [];
      N.T.forEach((l, q) => l.forEach(t => rows.push([q, t.read || 'λ', t.pop || 'λ', t.push || 'λ', t.to])));
      return '<p style="margin:6px 0"><b>' + (d.det ? 'AP determinista' : 'AP no determinista') + '</b> · aceptación ' + (g.opts.mode === 'vacia' ? 'por pila vacía' : 'por estado final') + ' · pila inicial ' + (g.opts.stack0 ? '<code>' + esc(g.opts.stack0) + '</code>' : 'vacía') + '</p>' +
        (d.conflicts.length ? '<ul class="lab-note" style="margin:0 0 8px;padding-left:18px">' + d.conflicts.slice(0, 6).map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>' : '') + (N.errors.length ? '<p class="bad-msg">' + N.errors.map(esc).join('<br>') + '</p>' : '') +
        '<table class="pt"><thead><tr><th>De</th><th>Lee</th><th>Saca</th><th>Pone</th><th>A</th></tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
    },
    simulate(g, w) {
      const r = PDA.run(g, w, g.opts);
      if (r.status === 'accepted') return { steps: r.path.map((c, k) => ({ active: [c.q], pos: c.i, detail: 'Estado <b>' + esc(c.q) + '</b> · pila (tope a la izquierda): <code>' + (esc(c.st) || 'vacía') + '</code>' + (c.via ? ' · por (' + esc(PDA.fmt(c.via)) + ')' : ' · configuración inicial') })), accepted: true, summary: 'Aceptada (' + r.explored + ' configuraciones exploradas)' };
      return { steps: [{ active: [], pos: 0, detail: r.status === 'limit' ? 'Se alcanzó el límite de búsqueda sin llegar a aceptar.' : 'Se exploraron ' + r.explored + ' configuraciones sin encontrar un camino que acepte.' }], accepted: false, summary: r.status === 'limit' ? 'Sin decidir (límite de búsqueda)' : 'Rechazada' };
    },
    ops(ctx) {
      const { out, guard } = ctx;
      return {
        buttons: [['toempty', 'Pasar a pila vacía'], ['tofinal', 'Pasar a estado final'], ['save', 'Guardar copia', 1], ['cmp', 'Comparar con la copia', 1]],
        extra: '<label class="sl-mini" style="margin-top:10px">Desde una gramática (N → alternativas, λ para vacía)<br><textarea id="ed-gr" rows="4" spellcheck="false" style="width:100%;font:600 .85rem var(--mono);border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--surface);color:var(--ink)" placeholder="S → aSb | ab"></textarea></label><div class="ed-ops"><button type="button" class="btn sm" id="ed-c1">Caso 1: FNG, descendente, pila vacía</button><button type="button" class="btn sm" id="ed-c2">Caso 2: FNC, ascendente, estado final</button></div>',
        run(o) {
          const G = ctx.get();
          if (o === 'save') { ctx.copy.v = JSON.parse(JSON.stringify(G)); out('<p class="lab-note">Copia guardada. Cambiá el autómata y usá «Comparar con la copia».</p>'); return; }
          if (!guard()) return;
          if (o === 'cmp') {
            if (!ctx.copy.v) { out('<p class="bad-msg">Primero guardá una copia.</p>'); return; }
            const A = ctx.copy.v, alpha = [...new Set([G, A].flatMap(x => [...PDA.norm(x).T.values()].flat().map(t => t.read)).filter(c => c && c !== 'Δ'))];
            const words = ['']; let cur = ['']; for (let l = 1; l <= 6; l++) { const nx = []; cur.forEach(w => alpha.forEach(c => nx.push(w + c))); nx.forEach(w => words.push(w)); cur = nx; if (words.length > 5000) break; }
            const opts = x => ({ stack0: x.opts.stack0, mode: x.opts.mode, prune: x.opts.prune });
            const diff = words.find(w => PDA.accepts(G, w, opts(G)) !== PDA.accepts(A, w, opts(A)));
            out(diff === undefined ? '<div class="verif"><span aria-hidden="true">✓</span><span>Aceptan lo mismo en las <b>' + words.length + ' palabras</b> de hasta longitud 6 (no se puede probar equivalencia completa de AP).</span></div>' : '<div class="verif" style="background:var(--bad-soft);border-color:var(--bad)"><span aria-hidden="true">✗</span><span>Difieren con la palabra <code>' + (esc(diff) || 'λ') + '</code>.</span></div>'); return;
          }
          const conv = o === 'toempty' ? PDA.toEmptyStack(G, G.opts.stack0 === undefined ? 'Z' : G.opts.stack0) : PDA.toFinalState(G, G.opts.stack0 === undefined ? 'Z' : G.opts.stack0);
          if ((o === 'toempty') === (G.opts.mode === 'vacia')) { out('<p class="lab-note">Ya acepta por ' + (G.opts.mode === 'vacia' ? 'pila vacía' : 'estado final') + '.</p>'); return; }
          const id = 'use' + Math.random().toString(36).slice(2, 6);
          out('<p class="lab-note" style="margin:6px 0">' + (o === 'toempty' ? 'Se agrega un símbolo de base ' + esc(conv.stack0) + ' y, desde cada estado final, un estado que vacía la pila.' : 'Se agrega un símbolo de base ' + esc(conv.stack0) + ': cuando solo queda la base, se pasa a un estado final.') + '</p><button type="button" class="btn sm" id="' + id + '">Usar este autómata</button>');
          ctx.$('#' + id).onclick = () => { ctx.push(); const r = PDA.mergeEdges(conv.graph); r.model = 'ap'; r.opts = { stack0: conv.stack0, mode: conv.mode }; ctx.load(AF.layout(r)); out('<p class="lab-note">Cargado en el lienzo.</p>'); };
        },
        bindExtra() {
          const go = caso => { try { const r = PDA.fromGrammar(ctx.$('#ed-gr').value, caso); ctx.push(); const gg = AF.layout(r.graph); gg.model = 'ap'; gg.opts = { stack0: r.stack0, mode: r.mode, prune: r.prune }; ctx.load(gg); const map = [...r.names.entries()].filter(([a, b]) => a !== b).map(([a, b]) => esc(a) + ' = ' + esc(b)).join(', ');
            out('<p class="lab-note" style="margin:6px 0">AP del ' + (caso === 1 ? 'Caso 1 (desde la FNG)' : 'Caso 2 (desde la FNC)') + ' cargado en el lienzo, ' + (caso === 1 ? 'con el axioma en la pila y aceptación por pila vacía' : 'con pila inicial # y aceptación por estado final') + '.' + (map ? ' Símbolos de la pila: ' + map + '.' : '') + '</p><details><summary>Gramática usada (' + (caso === 1 ? 'FNG' : 'FNC') + ')</summary><pre style="margin:6px 0;padding:8px 10px;background:var(--code-bg);color:var(--code-ink);border-radius:8px;font:500 .85rem/1.5 var(--mono);overflow-x:auto">' + esc(window.GRAM.format(r.grammar)) + '</pre></details>'); } catch (e) { out('<p class="bad-msg">' + esc(e.message) + '</p>'); } };
          ctx.$('#ed-c1').onclick = () => go(1); ctx.$('#ed-c2').onclick = () => go(2);
        }
      };
    }
  };
  const MODELS = Object.assign({ af: modelAF, ap: modelAP }, window.EDITOR_MODELS || {});
  Object.keys(window.EDITOR_EXAMPLES || {}).forEach(k => { EXAMPLES[k] = window.EDITOR_EXAMPLES[k]; });

  LABS.editor = {
    title: 'Entorno de autómatas (tipo JFLAP)', sec: 'automatas', desc: 'Dibujá autómatas finitos y autómatas de pila, simulalos, analizalos y convertilos: subconjuntos, minimización, expresión regular, criterios de aceptación y AP desde una gramática.',
    mount(el) {
      let g = null; try { g = JSON.parse(localStorage.getItem(KEY)); } catch (e) { g = null; }
      if (!g || !g.states || !MODELS[g.model]) g = build(Object.assign({ model: 'af' }, EXAMPLES.af['AFD · termina en xyx']));
      g.opts = g.opts || {};
      let tool = 'move', sel = null, edgeFrom = null, drag = null, undo = [], sim = null, simPos = 0, pending = null; const copy = { v: null };
      const M = () => MODELS[g.model];
      el.innerHTML = shell('Entorno de autómatas', 'Elegí el modelo y una herramienta, dibujá estados y transiciones y probá cadenas.',
        '<div class="row ed-bar"><select id="ed-model" aria-label="Modelo">' + Object.values(MODELS).map(m => '<option value="' + m.id + '">' + m.name + '</option>').join('') + '</select><div class="seg" role="group" aria-label="Herramienta"><button type="button" data-t="move">Mover</button><button type="button" data-t="state">Estado</button><button type="button" data-t="edge">Transición</button><button type="button" data-t="del">Borrar</button></div>' +
        '<select id="ed-ex" aria-label="Ejemplos"></select><button type="button" class="btn ghost sm" id="ed-undo">Deshacer</button></div><p class="lab-note" id="ed-help" style="margin:0 0 8px"></p>' +
        '<div class="ed-grid"><div><svg id="ed-svg" class="ed-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Lienzo del autómata"></svg><p class="lab-note" id="ed-hint"></p></div>' +
        '<div class="ed-side"><div id="ed-sel" class="ed-box"></div><div id="ed-opts"></div>' +
        '<details class="ed-box" open><summary>Simular</summary><div class="lab-ctl row"><label class="sl-mini">Cadena <input class="afd-in" id="ed-in" value="" spellcheck="false" autocomplete="off" style="width:150px"></label><button type="button" class="btn sm" id="ed-step">Paso</button><button type="button" class="btn sm" id="ed-run">Ejecutar</button><button type="button" class="btn ghost sm" id="ed-reset">Reiniciar</button></div><div id="ed-sim"></div></details>' +
        '<details class="ed-box"><summary>Análisis</summary><div id="ed-an"></div></details>' +
        '<details class="ed-box"><summary>Convertir y operar</summary><div class="ed-ops" id="ed-opsbtn"></div><div id="ed-extra"></div><div id="ed-out"></div></details>' +
        '<details class="ed-box"><summary>Guardar y cargar</summary><textarea id="ed-json" rows="5" spellcheck="false" style="width:100%;font:500 .8rem var(--mono);border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--surface);color:var(--ink)"></textarea><div class="row" style="margin-top:6px"><button type="button" class="btn ghost sm" id="ed-exp">Exportar</button><button type="button" class="btn ghost sm" id="ed-imp">Importar</button></div></details></div></div>');
      const $ = s => el.querySelector(s), svg = $('#ed-svg');
      // Distribución nueva: herramientas junto al lienzo (flotantes en el móvil) y panel lateral con pestañas.
      {
        const IC = { move: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>', state: '<circle cx="12" cy="12" r="8"/><path d="M12 8.5v7M8.5 12h7"/>', edge: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M8 12h8M14 9l3 3-3 3"/>', del: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6"/>', undo: '<path d="M9 8L4 13l5 5M4 13h10a6 6 0 016 6"/>' };
        const icon = k => '<svg class="ed-ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
        el.querySelectorAll('.seg [data-t]').forEach(b => { b.setAttribute('aria-label', b.textContent); b.innerHTML = icon(b.dataset.t) + '<span>' + b.textContent + '</span>'; });
        const und = $('#ed-undo'); und.setAttribute('aria-label', 'Deshacer'); und.innerHTML = icon('undo') + '<span>Deshacer</span>';
        const svgEl = $('#ed-svg'), wrap = document.createElement('div'), tools = document.createElement('div');
        wrap.className = 'ed-cvwrap'; tools.className = 'ed-tools'; tools.setAttribute('role', 'toolbar'); tools.setAttribute('aria-label', 'Herramientas');
        svgEl.parentNode.insertBefore(wrap, svgEl); tools.appendChild(el.querySelector('.seg')); tools.appendChild(und); wrap.appendChild(tools); wrap.appendChild(svgEl);
        const side = $('.ed-side'), boxes = [...side.querySelectorAll(':scope > details.ed-box')], tabs = document.createElement('div');
        tabs.className = 'ed-tabs'; tabs.setAttribute('role', 'tablist');
        boxes.forEach((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.i = i; b.textContent = d.querySelector('summary').textContent.replace('Convertir y operar', 'Convertir').replace('Guardar y cargar', 'Guardar'); tabs.appendChild(b); });
        side.insertBefore(tabs, boxes[0]);
        const showTab = i => { boxes.forEach((d, k) => { d.classList.toggle('tab-on', k === i); d.open = k === i; }); [...tabs.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); }); };
        tabs.onclick = e => { const b = e.target.closest('button'); if (b) showTab(+b.dataset.i); };
        showTab(0);
      }
      const save = () => { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { /* sin almacenamiento */ } };
      const push = () => { undo.push(JSON.stringify(g)); if (undo.length > 40) undo.shift(); };
      const newId = () => { const used = new Set(g.states.map(s => s.id)); let n = 0; while (used.has('q' + n)) n++; return 'q' + n; };
      const stateOf = id => g.states.find(s => s.id === id), edgeOf = (a, b) => g.edges.find(e => e.from === a && e.to === b);
      const out = html => { $('#ed-out').innerHTML = html; };
      const guard = () => { if (!g.states.length) { out('<p class="bad-msg">El lienzo está vacío.</p>'); return false; } if (!g.states.some(s => s.i)) { out('<p class="bad-msg">Marcá un estado inicial.</p>'); return false; } return true; };
      const load = ng => { const m = ng.model || g.model; g = ng; g.model = m; g.opts = ng.opts || (m === 'ap' ? { stack0: 'Z', mode: 'final' } : MODELS[m].defaultOpts ? MODELS[m].defaultOpts() : {}); sel = null; sim = null; simPos = 0; edgeFrom = null; setup(); };
      const ctx = { $, get: () => g, out, push, load, guard, copy };

      // ---------- dibujo ----------
      const draw = () => {
        const active = new Set(sim ? sim.steps[simPos].active : []);
        let h = '<defs><marker id="ed-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink-2)"/></marker><marker id="ed-ar-s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker></defs>';
        g.edges.forEach(e => {
          const a = stateOf(e.from), b = stateOf(e.to); if (!a || !b) return; const on = sel && sel.t === 'e' && sel.id === e.id; let d, lx, ly;
          if (a === b) { d = 'M' + (a.x - 12) + ' ' + (a.y - R + 2) + 'C' + (a.x - 34) + ' ' + (a.y - 70) + ' ' + (a.x + 34) + ' ' + (a.y - 70) + ' ' + (a.x + 12) + ' ' + (a.y - R + 2); lx = a.x; ly = a.y - 66; }
          else {
            const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, curved = !!edgeOf(e.to, e.from);
            if (curved) { const cx = (a.x + b.x) / 2 - uy * 34, cy = (a.y + b.y) / 2 + ux * 34, n1 = Math.hypot(cx - a.x, cy - a.y), n2 = Math.hypot(cx - b.x, cy - b.y); d = 'M' + (a.x + (cx - a.x) / n1 * R) + ' ' + (a.y + (cy - a.y) / n1 * R) + 'Q' + cx + ' ' + cy + ' ' + (b.x + (cx - b.x) / n2 * (R + 3)) + ' ' + (b.y + (cy - b.y) / n2 * (R + 3)); lx = (a.x + b.x) / 2 - uy * 22; ly = (a.y + b.y) / 2 + ux * 22 + 4; }
            else { d = 'M' + (a.x + ux * R) + ' ' + (a.y + uy * R) + 'L' + (b.x - ux * (R + 3)) + ' ' + (b.y - uy * (R + 3)); lx = (a.x + b.x) / 2 - uy * 12; ly = (a.y + b.y) / 2 + ux * 12 + 4; }
          }
          const parts = (e.label || 'λ').split(';').map(x => x.trim()).filter(Boolean);
          h += '<g class="ed-edge' + (on ? ' sel' : '') + '" data-e="' + e.id + '"><path d="' + d + '" class="hit"/><path d="' + d + '" class="line" marker-end="url(#' + (on ? 'ed-ar-s' : 'ed-ar') + ')"/><text x="' + lx + '" y="' + ly + '" text-anchor="middle">' + (parts.length > 1 ? parts.map((p, k) => '<tspan x="' + lx + '" dy="' + (k === 0 ? -(parts.length - 1) * 7 : 14) + '">' + esc(p) + '</tspan>').join('') : esc(parts[0] || 'λ')) + '</text></g>';
        });
        g.states.forEach(s => {
          const on = sel && sel.t === 's' && sel.id === s.id;
          h += '<g class="ed-node' + (active.has(s.id) ? ' on' : '') + (on ? ' sel' : '') + (edgeFrom === s.id ? ' src' : '') + '" data-s="' + esc(s.id) + '">' + (s.i ? '<path d="M' + (s.x - R - 34) + ' ' + s.y + 'L' + (s.x - R - 2) + ' ' + s.y + '" class="init" marker-end="url(#ed-ar)"/>' : '') + '<circle cx="' + s.x + '" cy="' + s.y + '" r="' + R + '"/>' + (s.f ? '<circle class="fin" cx="' + s.x + '" cy="' + s.y + '" r="' + (R - 5) + '"/>' : '') + '<text x="' + s.x + '" y="' + (s.y + 5) + '" text-anchor="middle">' + esc(s.id) + '</text></g>';
        });
        svg.innerHTML = h;
        el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tool));
        $('#ed-hint').textContent = { move: 'Arrastrá los estados. Tocá un estado o una transición para editarlo.', state: 'Tocá el lienzo para agregar un estado.', edge: edgeFrom ? 'Ahora tocá el estado de destino (o el mismo, para un lazo).' : 'Tocá el estado de origen y después el de destino.', del: 'Tocá un estado o una transición para borrarlo.' }[tool];
        panel(); analysis(); simView(); save();
      };
      // ---------- panel del elemento seleccionado ----------
      const panel = () => {
        const box = $('#ed-sel');
        if (sel && sel.t === 's' && stateOf(sel.id)) {
          const s = stateOf(sel.id);
          box.innerHTML = '<b>Estado</b> <label class="sl-mini">Nombre <input class="afd-in" id="p-name" value="' + esc(s.id) + '" style="width:90px"></label> <label class="chk"><input type="checkbox" id="p-i"' + (s.i ? ' checked' : '') + '> Inicial</label> <label class="chk"><input type="checkbox" id="p-f"' + (s.f ? ' checked' : '') + '> Final</label>';
          $('#p-name').onchange = e => { const v = e.target.value.trim(); if (!v || (v !== s.id && stateOf(v))) { e.target.value = s.id; return; } push(); g.edges.forEach(x => { if (x.from === s.id) x.from = v; if (x.to === s.id) x.to = v; }); s.id = v; sel.id = v; draw(); };
          $('#p-i').onchange = e => { push(); s.i = e.target.checked; draw(); }; $('#p-f').onchange = e => { push(); s.f = e.target.checked; draw(); };
        } else if (sel && sel.t === 'e' && g.edges.find(x => x.id === sel.id)) {
          const e = g.edges.find(x => x.id === sel.id), ap = g.model === 'ap';
          box.innerHTML = '<b>Transición ' + esc(e.from) + ' → ' + esc(e.to) + '</b><label class="sl-mini">' + (M().edgeLabel || (ap ? 'lee,saca,pone (varias con «;»)' : 'Símbolos (con coma; λ para lambda)')) + ' <input class="afd-in" id="p-lab" value="' + esc(e.label) + '" style="width:100%"></label>' + (ap ? '<p class="lab-note" style="margin:4px 0 0">λ = nada · Δ = fin de cadena · pila con el tope a la izquierda</p>' : (M().edgeNote ? '<p class="lab-note" style="margin:4px 0 0">' + M().edgeNote + '</p>' : ''));
          $('#p-lab').oninput = ev => { e.label = ev.target.value; save(); analysis(); const t = svg.querySelector('[data-e="' + e.id + '"] text'); if (t) t.textContent = e.label || 'λ'; };
          $('#p-lab').onchange = () => { push(); draw(); };
          if (pending === e.id) { pending = null; $('#p-lab').focus(); $('#p-lab').select(); }
        } else box.innerHTML = '<span class="lab-note" style="margin:0">' + esc(M().hint) + '</span>';
      };
      const analysis = () => { $('#ed-an').innerHTML = g.states.length ? M().analysis(g) : '<p class="lab-note">El lienzo está vacío.</p>'; };
      // ---------- simulación ----------
      const reset = () => { sim = null; simPos = 0; draw(); };
      const word = () => $('#ed-in').value.replace(/[λ\s]/g, '');
      const simView = () => {
        if (!sim) { $('#ed-sim').innerHTML = ''; return; }
        const w = word(), s = sim.steps[simPos], last = simPos === sim.steps.length - 1, det = typeof s.detail === 'function' ? s.detail() : s.detail;
        const status = '<span class="afd-res ' + (last ? (sim.accepted ? 'ok' : 'bad') : '') + '">' + (last ? esc(sim.summary) : 'Paso ' + simPos + ' de ' + (sim.steps.length - 1)) + '</span>';
        $('#ed-sim').innerHTML = M().noTape ? '<div class="afd-tape">' + status + '</div><div>' + det + '</div>' : '<div class="afd-tape"><span class="afd-cells">' + (w ? [...w].map((c, k) => '<b class="' + (k < s.pos ? 'past' : k === s.pos ? 'now' : '') + '">' + esc(c) + '</b>').join('') : '<b>λ</b>') + '</span>' + status + '</div><p class="lab-note" style="margin:4px 0 0">' + det + '</p>';
      };
      const start = () => { sim = M().simulate(g, word()); };
      $('#ed-step').onclick = () => { if (!sim) { start(); simPos = 0; } else if (simPos < sim.steps.length - 1) simPos++; draw(); };
      $('#ed-run').onclick = () => { start(); simPos = sim.steps.length - 1; draw(); };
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
          push(); let e = edgeOf(edgeFrom, id); if (!e) { e = { id: 'e' + Date.now().toString(36) + g.edges.length, from: edgeFrom, to: id, label: typeof M().defaultLabel === 'function' ? M().defaultLabel(g) : M().defaultLabel }; g.edges.push(e); } sel = { t: 'e', id: e.id }; pending = e.id; edgeFrom = null; draw(); return;
        }
        if (ns) { sel = { t: 's', id: ns.dataset.s }; if (tool === 'move') { const s = stateOf(ns.dataset.s); drag = { s, dx: p.x - s.x, dy: p.y - s.y, moved: false }; svg.setPointerCapture(ev.pointerId); } draw(); return; }
        if (ne) { sel = { t: 'e', id: ne.dataset.e }; draw(); return; }
        sel = null; edgeFrom = null; draw();
      });
      svg.addEventListener('pointermove', ev => { if (!drag) return; const p = pos(ev); if (!drag.moved) { push(); drag.moved = true; } drag.s.x = Math.max(R, Math.min(W - R, Math.round(p.x - drag.dx))); drag.s.y = Math.max(R, Math.min(H - R, Math.round(p.y - drag.dy))); draw(); });
      svg.addEventListener('pointerup', () => { drag = null; });
      el.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { tool = b.dataset.t; edgeFrom = null; draw(); }; });
      $('#ed-undo').onclick = () => { if (undo.length) { g = JSON.parse(undo.pop()); sel = null; sim = null; setup(true); } };
      $('#ed-ex').onchange = e => { push(); const ex = EXAMPLES[g.model][e.target.value]; load(build(Object.assign({ model: g.model }, ex))); };
      $('#ed-model').onchange = e => { push(); const m = e.target.value, first = Object.keys(EXAMPLES[m])[0]; load(build(Object.assign({ model: m }, EXAMPLES[m][first]))); };
      $('#ed-exp').onclick = () => { $('#ed-json').value = JSON.stringify(g); };
      $('#ed-imp').onclick = () => { try { const v = JSON.parse($('#ed-json').value); if (!v.states || !v.edges) throw new Error('x'); push(); load(Object.assign({ model: 'af' }, v)); } catch (e) { out('<p class="bad-msg">El texto no es un autómata válido.</p>'); } };

      // ---------- configuración por modelo ----------
      function setup(keepOut) {
        $('#ed-model').value = g.model; $('#ed-help').textContent = M().help;
        $('#ed-ex').innerHTML = Object.keys(EXAMPLES[g.model]).map(k => '<option>' + esc(k) + '</option>').join('');
        const o = M().ops(ctx);
        $('#ed-opsbtn').innerHTML = o.buttons.map(b => '<button type="button" class="btn ' + (b[2] ? 'ghost ' : '') + 'sm" data-o="' + b[0] + '">' + b[1] + '</button>').join('');
        $('#ed-extra').innerHTML = o.extra || ''; if (!keepOut) out('');
        el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => o.run(b.dataset.o); });
        if (o.bindExtra) o.bindExtra();
        $('#ed-opts').innerHTML = M().optsHtml ? '<div class="ed-box" style="padding-top:2px">' + M().optsHtml + '</div>' : '';
        if (M().bindOpts) M().bindOpts(g, { $, redraw: () => { sim = null; draw(); }, load, push });
        if (g.model === 'ap') {
          if (g.opts.stack0 === undefined) g.opts.stack0 = 'Z'; if (!g.opts.mode) g.opts.mode = 'final';
          $('#ap-z').value = g.opts.stack0; $('#ap-mode').value = g.opts.mode;
          $('#ap-z').oninput = e => { g.opts.stack0 = e.target.value.slice(0, 1); sim = null; draw(); }; $('#ap-mode').onchange = e => { g.opts.mode = e.target.value; sim = null; draw(); };
        }
        draw();
      }
      setup();
    }
  };
})();
