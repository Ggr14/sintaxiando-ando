/* Simuladores de Sintaxiando (3): clasificador de gramáticas de Chomsky y ascensor de 4 pisos (MEF del Laboratorio 1). */
(function () {
  'use strict';
  const { LAB, LABS } = window;
  const { esc, shell } = LAB;

  // ------------------------------------------------------------------ Clasificador de gramáticas
  const CG = {
    '1.5 b)': 'S → aXY | λ\nX → aXb | b\nY → bYc | bc',
    '1.5 c)': 'S → aS | bX | cZ | b | c | λ\nX → bX | cZ | b | c\nZ → cZ | c',
    '1.5 d)': 'S → xBSz\nS → xyz\nBx → xB\nBy → yy',
    '1.5 e)': 'S → XC\nX → aY | ab\nY → Xb\nC → CC | c',
    '2.11 a)': 'S → Sxx | By\nA → Azz | zz\nB → By | A\nY → b',
    'Tipo 0': 'S → aSb | aTb\naTb → TT\nT → b'
  };
  LABS.chomsky = {
    title: 'Clasificador de gramáticas (Chomsky)', sec: 'lenguajes', desc: 'Pegá un conjunto de producciones: calcula el mayor tipo de la jerarquía de Chomsky, lo justifica con las reglas y genera palabras de ejemplo.',
    mount(el, arg) {
      el.innerHTML = shell('Clasificador de gramáticas', 'Una regla por línea, con → o ->. Los no terminales van en mayúscula (S, A, S1); λ es la palabra vacía.',
        '<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Ejemplos">' + Object.keys(CG).map(k => '<button type="button" data-c="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div></div>' +
        '<label class="sl-mini">Producciones<br><textarea id="ch-in" rows="6" spellcheck="false" style="width:100%;max-width:520px;font:600 1rem var(--mono);border:1px solid var(--line);border-radius:8px;padding:8px 12px;background:var(--surface);color:var(--ink)"></textarea></label>' +
        '<div id="ch-out" style="margin-top:12px"></div>');
      const $ = s => el.querySelector(s);
      const run = () => {
        const g = CHOMSKY.parse($('#ch-in').value);
        if (!g.axiom) { $('#ch-out').innerHTML = '<p class="bad-msg">Escribí al menos una regla.</p>'; return; }
        const c = CHOMSKY.classify(g), ws = CHOMSKY.sample(g, 10, 30000);
        const byLen = []; ws.forEach(w => { if (!byLen.some(x => x.length === w.length)) byLen.push(w); });
        const names = ['irrestricta (tipo 0)', 'dependiente del contexto (tipo 1)', 'independiente del contexto (tipo 2)', 'regular (tipo 3)'];
        $('#ch-out').innerHTML = '<div class="verif"><span aria-hidden="true">Tipo ' + c.type + '</span><span>Mayor tipo: <b>' + names[c.type] + '</b></span></div>' +
          c.why.map(t => '<p style="margin:0 0 8px">' + esc(t) + '</p>').join('') +
          '<p style="margin:10px 0 4px"><b>Palabras generadas</b> (una de cada longitud, hasta donde alcanza la búsqueda):</p><p class="lab-note" style="margin:0"><code>' + (byLen.length ? byLen.slice(0, 8).map(w => w || 'λ').join('</code>, <code>') : 'no se encontraron palabras de longitud pequeña') + '</code></p>';
      };
      el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { el.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); $('#ch-in').value = CG[b.dataset.c]; run(); }; });
      $('#ch-in').oninput = run;
      $('#ch-in').value = CG['1.5 b)']; el.querySelector('[data-c]').classList.add('on'); run();
    }
  };

  // ------------------------------------------------------------------ Ascensor de 4 pisos
  LABS.ascensor = {
    title: 'Ascensor de 4 pisos (MEF)', sec: 'automatas', desc: 'La MEF del Laboratorio 1: pulsadores de llamada, sensores de fin de carrera, motor y display de 7 segmentos.',
    mount(el) {
      const A = window.ASC; let s = 'P1', timer = null, log = [];
      const H = 64, top = f => (4 - f) * H;
      el.innerHTML = shell('Ascensor de 4 pisos', 'Llamá al ascensor desde cualquier piso. Mientras se mueve ignora las llamadas nuevas. Los sensores de fin de carrera los genera el simulador al llegar a cada piso.',
        '<div class="asc"><div class="asc-shaft" id="asc-shaft" style="height:' + 4 * H + 'px">' + [4, 3, 2, 1].map(f => '<div class="asc-floor" style="top:' + top(f) + 'px"><span>' + f + '</span></div>').join('') + '<div class="asc-cab" id="asc-cab" style="height:' + (H - 8) + 'px;top:' + (top(1) + 4) + 'px"></div></div>' +
        '<div class="asc-panel"><div class="asc-btns" role="group" aria-label="Llamadas">' + [4, 3, 2, 1].map(f => '<button type="button" class="btn sm" data-l="' + f + '">Llamar al piso ' + f + ' <small>pin ' + (f + 1) + '</small></button>').join('') + '</div>' +
        '<div class="asc-seg" id="asc-seg" aria-label="Display de 7 segmentos"></div>' +
        '<dl class="readout"><div><dt>Estado</dt><dd id="asc-st"></dd></div><div><dt>Motor</dt><dd id="asc-mo"></dd></div><div><dt>Display</dt><dd id="asc-di"></dd></div></dl>' +
        '<ol class="asc-log" id="asc-log" aria-live="polite"></ol></div></div>');
      const $ = q => el.querySelector(q);
      const seg = d => { const on = A.SEG[d] || ''; return 'ABCDEFG'.split('').map(c => '<i class="' + (on.includes(c) ? 'on' : '') + '" data-s="' + c + '"></i>').join(''); };
      const addLog = t => { log.unshift(t); log = log.slice(0, 7); $('#asc-log').innerHTML = log.map(x => '<li>' + esc(x) + '</li>').join(''); };
      const paint = () => {
        const p = A.parse(s), m = A.motor(s);
        $('#asc-st').textContent = s; $('#asc-mo').textContent = A.motorName(m); $('#asc-di').textContent = A.digit(s);
        $('#asc-seg').innerHTML = seg(A.digit(s));
        let f = p.floor; if (m === 1) f = p.floor + 1; if (m === 2) f = p.floor - 1;
        $('#asc-cab').style.top = (top(f) + 4) + 'px';
        el.querySelectorAll('[data-l]').forEach(b => { b.disabled = m !== 0 && false; });
      };
      const send = i => {
        const n = A.next(s, i);
        if (n !== s) addLog(s + ' + ' + i + ' → ' + n);
        s = n; paint(); schedule();
      };
      const schedule = () => {
        clearTimeout(timer);
        if (A.motor(s) === 0) return;
        const p = A.parse(s), nf = p.k === 'S' ? p.floor + 1 : p.floor - 1;
        timer = setTimeout(() => { if (!document.body.contains(el)) return; send('F' + nf); }, 900);
      };
      el.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => send('L' + b.dataset.l); });
      paint();
    }
  };
})();
