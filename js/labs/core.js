/* Motor de los simuladores: registro, montaje, controles, lienzo 2D con gráficos y escena 3D (Three.js).
   Cada simulador se registra en LABS[id] = { title, sec, desc, d3?, mount(el, arg) } y se monta en un elemento con data-lab="id[:arg]". */
(function () {
  'use strict';
  const LABS = {};
  const running = new Set();   // simuladores con animación o recursos para liberar al cambiar de página
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const $ = (el, sel) => el.querySelector(sel);
  const $$ = (el, sel) => Array.from(el.querySelectorAll(sel));

  // número con coma decimal y cifras razonables
  function fmt(x, d) {
    if (x === undefined || x === null || !isFinite(x)) return '—';
    d = d === undefined ? 2 : d;
    const a = Math.abs(x);
    if (a !== 0 && (a >= 1e5 || a < 1e-3)) {
      const e = Math.floor(Math.log10(a)), m = x / Math.pow(10, e);
      return m.toFixed(2).replace('.', ',') + '·10<sup>' + e + '</sup>';
    }
    return x.toFixed(d).replace('.', ',').replace(/^-0(,0+)?$/, '0$1');
  }

  const shell = (title, hint, body, opts) =>
    '<div class="lab' + (opts && opts.wide ? ' wide' : '') + '"><div class="lab-head"><span class="lab-tag">' + (opts && opts.d3 ? 'Simulador 3D' : 'Simulador') + '</span><strong>' + title + '</strong>' +
    (hint ? '<span class="lab-hint">' + hint + '</span>' : '') + '</div><div class="lab-body">' + body + '</div></div>';

  // deslizador: slider('v0', 'Rapidez inicial v₀', 0, 50, 0.5, 20, 'm/s')
  const slider = (id, label, min, max, step, val, unit) =>
    '<label class="sl"><span class="sl-l">' + label + '</span><input type="range" data-k="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output data-o="' + id + '">' + fmt(+val, decimals(step)) + '</output><span class="sl-u">' + (unit || '') + '</span></label>';
  const decimals = step => { const s = String(step); return s.includes('.') ? s.split('.')[1].length : 0; };
  // lee todos los deslizadores y selectores de un simulador; llama a cb en cada cambio
  function controls(el, cb) {
    const read = () => {
      const v = {};
      $$(el, '[data-k]').forEach(i => {
        if (i.type === 'checkbox') v[i.dataset.k] = i.checked;
        else if (i.tagName === 'SELECT' || i.type === 'radio') { if (i.type !== 'radio' || i.checked) v[i.dataset.k] = isNaN(+i.value) ? i.value : +i.value; }
        else v[i.dataset.k] = +i.value;
        const o = $(el, '[data-o="' + i.dataset.k + '"]');
        if (o) o.innerHTML = fmt(+i.value, decimals(i.step || 1));
      });
      return v;
    };
    $$(el, '[data-k]').forEach(i => { i.addEventListener('input', () => cb(read(), i.dataset.k)); });
    return read;
  }
  const setCtl = (el, k, v) => { const i = $(el, '[data-k="' + k + '"]'); if (i) { i.value = v; i.dispatchEvent(new Event('input')); } };

  // colores del tema, leídos de las variables CSS
  function theme(el) {
    const cs = getComputedStyle(el || document.body);
    const g = n => cs.getPropertyValue(n).trim();
    const dark = (g('--bg').match(/^#([0-9a-f]{2})/i) || [0, 'ff'])[1] < '80';
    return {
      bg: g('--surface'), bg2: g('--surface-2'), ink: g('--ink'), ink2: g('--ink-2'), line: g('--line'), accent: g('--accent'),
      ok: g('--ok'), bad: g('--bad'), warn: g('--warn'), dark,
      c: { r: dark ? '#ff8f85' : '#d1342b', g: dark ? '#6fd3a0' : '#1d8a55', b: dark ? '#84aaff' : '#1d5fd6', o: dark ? '#ffb15c' : '#c2410c', v: dark ? '#c4a8ff' : '#6d3fd0', y: dark ? '#f0c35b' : '#a16207', c: dark ? '#5fd4e0' : '#0e7490', p: dark ? '#ff86bf' : '#be185d' }
    };
  }

  // ---------- Lienzo 2D ----------
  // Devuelve { cv, ctx, w, h, T (tema), clear(), world(x0,x1,y0,y1) → conversores } y se redimensiona solo.
  function canvas2d(host, height, onResize) {
    const cv = document.createElement('canvas');
    cv.className = 'lab-cv';
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    const o = { cv, ctx, w: 0, h: height, T: theme(host) };
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      o.w = host.clientWidth || 600;
      o.h = typeof height === 'function' ? height(o.w) : height;
      cv.width = Math.round(o.w * dpr); cv.height = Math.round(o.h * dpr);
      cv.style.height = o.h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.T = theme(host);
      if (onResize) onResize(o);
    };
    o.fit = fit;
    o.clear = () => { ctx.fillStyle = o.T.bg; ctx.fillRect(0, 0, o.w, o.h); };
    // marco de coordenadas físicas: X(x), Y(y) en píxeles con y hacia arriba
    o.frame = (x0, x1, y0, y1, pad, keepRatio) => {
      pad = pad || { l: 40, r: 14, t: 14, b: 30 };
      const W = o.w - pad.l - pad.r, H = o.h - pad.t - pad.b;
      let sx = W / (x1 - x0), sy = H / (y1 - y0);
      if (keepRatio) { const s = Math.min(sx, sy); sx = sy = s; }
      const f = { x0, x1, y0, y1, pad, sx, sy, X: x => pad.l + (x - x0) * sx, Y: y => o.h - pad.b - (y - y0) * sy, ix: px => x0 + (px - pad.l) / sx, iy: py => y0 + (o.h - pad.b - py) / sy };
      return f;
    };
    const ro = new ResizeObserver(() => fit());
    ro.observe(host);
    o.dispose = () => ro.disconnect();
    running.add({ stop: o.dispose });
    fit();
    return o;
  }
  // utilidades de dibujo
  const D = {
    line(ctx, x1, y1, x2, y2, col, w, dash) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 1.5; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); },
    arrow(ctx, x1, y1, x2, y2, col, w, label, lpos) {
      const L = Math.hypot(x2 - x1, y2 - y1);
      ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w || 2.2; ctx.lineCap = 'round';
      if (L > 0.5) {
        const a = Math.atan2(y2 - y1, x2 - x1), hl = Math.min(11, L * 0.45);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * hl * 0.7, y2 - Math.sin(a) * hl * 0.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hl * Math.cos(a - 0.38), y2 - hl * Math.sin(a - 0.38)); ctx.lineTo(x2 - hl * Math.cos(a + 0.38), y2 - hl * Math.sin(a + 0.38)); ctx.closePath(); ctx.fill();
      }
      if (label) { ctx.font = '600 13px "IBM Plex Sans", system-ui, sans-serif'; const lp = lpos || 1; ctx.fillText(label, x1 + (x2 - x1) * lp + 6, y1 + (y2 - y1) * lp - 6); }
      ctx.restore();
    },
    text(ctx, s, x, y, col, size, align, weight) { ctx.save(); ctx.fillStyle = col; ctx.font = (weight || 500) + ' ' + (size || 12) + 'px "IBM Plex Sans", system-ui, sans-serif'; ctx.textAlign = align || 'left'; ctx.fillText(s, x, y); ctx.restore(); },
    circle(ctx, x, y, r, fill, stroke, w) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1.5; ctx.stroke(); } ctx.restore(); },
    rect(ctx, x, y, w, h, fill, stroke) { ctx.save(); if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h); } ctx.restore(); },
    poly(ctx, pts, fill, stroke, w) { ctx.save(); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1.5; ctx.stroke(); } ctx.restore(); },
    // ejes con marcas "lindas"
    axes(o, f, xl, yl, opts) {
      const { ctx, T } = o; opts = opts || {};
      const nice = (a, b, n) => { const r = (b - a) / (n || 5), p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
      ctx.save(); ctx.font = '11px "IBM Plex Sans", system-ui, sans-serif'; ctx.fillStyle = T.ink2; ctx.strokeStyle = T.line; ctx.lineWidth = 1;
      const dx = opts.dx || nice(f.x0, f.x1, opts.nx || 6), dy = opts.dy || nice(f.y0, f.y1, opts.ny || 5);
      if (opts.grid !== false) {
        for (let x = Math.ceil(f.x0 / dx) * dx; x <= f.x1 + 1e-9; x += dx) { ctx.beginPath(); ctx.moveTo(f.X(x), f.Y(f.y0)); ctx.lineTo(f.X(x), f.Y(f.y1)); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.fillText(+x.toFixed(6) + '', f.X(x), f.Y(f.y0) + 14); }
        for (let y = Math.ceil(f.y0 / dy) * dy; y <= f.y1 + 1e-9; y += dy) { ctx.beginPath(); ctx.moveTo(f.X(f.x0), f.Y(y)); ctx.lineTo(f.X(f.x1), f.Y(y)); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; ctx.textAlign = 'right'; ctx.fillText(+y.toFixed(6) + '', f.X(f.x0) - 5, f.Y(y) + 4); }
      }
      ctx.strokeStyle = T.ink2; ctx.lineWidth = 1.3;
      const y0 = f.y0 <= 0 && f.y1 >= 0 ? 0 : f.y0, x0 = f.x0 <= 0 && f.x1 >= 0 ? 0 : f.x0;
      ctx.beginPath(); ctx.moveTo(f.X(f.x0), f.Y(y0)); ctx.lineTo(f.X(f.x1), f.Y(y0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(f.X(x0), f.Y(f.y0)); ctx.lineTo(f.X(x0), f.Y(f.y1)); ctx.stroke();
      ctx.fillStyle = T.ink; ctx.font = '600 12px "IBM Plex Sans", system-ui, sans-serif';
      if (xl) { ctx.textAlign = 'right'; ctx.fillText(xl, f.X(f.x1), f.Y(y0) - 6); }
      if (yl) { ctx.textAlign = 'left'; ctx.fillText(yl, f.X(x0) + 6, f.Y(f.y1) + 12); }
      ctx.restore();
    },
    curve(o, f, fn, a, b, col, w, n) { const { ctx } = o; n = n || 200; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 2; ctx.beginPath(); let started = false; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = fn(x); if (!isFinite(y)) { started = false; continue; } const px = f.X(x), py = f.Y(y); if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py); } ctx.stroke(); ctx.restore(); },
    pts(o, f, P, col, w) { const { ctx } = o; if (!P.length) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 2; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(f.X(p[0]), f.Y(p[1])) : ctx.moveTo(f.X(p[0]), f.Y(p[1])))); ctx.stroke(); ctx.restore(); }
  };

  // ---------- Bucle de animación ----------
  // loop(el, step(dt, t)) → { play(), pause(), reset(), playing, t }
  function loop(el, step) {
    const L = { playing: false, t: 0, raf: 0, last: 0, speed: 1 };
    const tick = now => {
      if (!L.playing) return;
      const dt = Math.min(0.05, (now - L.last) / 1000) * L.speed;
      L.last = now;
      L.t += dt;
      if (step(dt, L.t) === false) { L.pause(); if (L.onstop) L.onstop(); return; }
      L.raf = requestAnimationFrame(tick);
    };
    L.play = () => { if (L.playing) return; L.playing = true; L.last = performance.now(); L.raf = requestAnimationFrame(tick); if (L.onchange) L.onchange(); };
    L.pause = () => { L.playing = false; cancelAnimationFrame(L.raf); if (L.onchange) L.onchange(); };
    L.reset = () => { L.pause(); L.t = 0; };
    L.stop = L.pause;
    running.add(L);
    return L;
  }
  // botones ▶ ⏸ ↺ conectados a un bucle
  const playBar = extra => '<div class="row lab-ctl"><button type="button" class="btn sm" data-act="play">▶ Iniciar</button><button type="button" class="btn ghost sm" data-act="reset">↺ Reiniciar</button>' +
    '<label class="sl-mini">Velocidad <select data-act="speed"><option value="0.25">×0,25</option><option value="0.5">×0,5</option><option value="1" selected>×1</option><option value="2">×2</option></select></label>' + (extra || '') + '</div>';
  function bindPlay(el, L, onReset) {
    const pb = $(el, '[data-act="play"]'), rb = $(el, '[data-act="reset"]'), sp = $(el, '[data-act="speed"]');
    L.onchange = () => { if (pb) pb.textContent = L.playing ? '⏸ Pausa' : '▶ ' + (L.t > 0 ? 'Seguir' : 'Iniciar'); };
    if (pb) pb.onclick = () => (L.playing ? L.pause() : L.play());
    if (rb) rb.onclick = () => { L.reset(); if (onReset) onReset(); L.onchange(); };
    if (sp) sp.onchange = () => { L.speed = +sp.value; };
  }

  // ---------- Escena 3D ----------
  // scene3d(host, { height, cam:[x,y,z], target:[x,y,z], grid: tamaño, axes: bool })
  function scene3d(host, opts) {
    opts = opts || {};
    const T3 = window.THREE;
    const wrap = document.createElement('div');
    wrap.className = 'lab-3d';
    host.appendChild(wrap);
    if (!T3) { wrap.innerHTML = '<p class="muted" style="padding:20px">No se pudo cargar el motor 3D.</p>'; return null; }
    let renderer;
    try { renderer = new T3.WebGLRenderer({ antialias: true, alpha: false }); }
    catch (e) { wrap.innerHTML = '<p class="muted" style="padding:20px">Tu navegador no tiene WebGL activado: los simuladores 3D no pueden mostrarse.</p>'; return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T3.PCFSoftShadowMap;
    wrap.appendChild(renderer.domElement);
    const scene = new T3.Scene();
    const camera = new T3.PerspectiveCamera(opts.fov || 45, 1, 0.05, 2000);
    const c = opts.cam || [8, 6, 10];
    camera.position.set(c[0], c[1], c[2]);
    const controls = new T3.OrbitControls(camera, renderer.domElement);
    const tg = opts.target || [0, 0, 0];
    controls.target.set(tg[0], tg[1], tg[2]);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    if (opts.noZoomWheel) controls.enableZoom = false;
    controls.update();
    let userMoved = false;
    controls.addEventListener('start', () => { userMoved = true; });
    // luces
    scene.add(new T3.HemisphereLight(0xffffff, 0x445566, 1.1));
    const sun = new T3.DirectionalLight(0xffffff, 1.6);
    sun.position.set(10, 18, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = opts.shadow || 20;
    Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 0.5, far: 80 });
    scene.add(sun);
    const S = { T3, scene, camera, renderer, controls, sun, wrap, objs: [], moved: () => userMoved };
    // encuadra la cámara si el usuario todavía no la movió (o si force)
    S.frameTo = (pos, tgt, force) => { if (userMoved && !force) return; camera.position.set(pos[0], pos[1], pos[2]); controls.target.set(tgt[0], tgt[1], tgt[2]); controls.update(); };
    let grid = null, floor = null;
    S.applyTheme = () => {
      const T = theme(host);
      scene.background = new T3.Color(T.dark ? '#141821' : '#eef1f5');
      if (grid) scene.remove(grid);
      if (opts.grid) {
        grid = new T3.GridHelper(opts.grid, opts.grid / (opts.gridStep || 1), T.dark ? 0x4a5468 : 0xb4bcc8, T.dark ? 0x2a3140 : 0xd5dbe3);
        grid.position.y = 0.002;
        scene.add(grid);
      }
      if (floor) floor.material.color.set(T.dark ? '#1b2130' : '#f7f8fa');
    };
    if (opts.floor) {
      floor = new T3.Mesh(new T3.PlaneGeometry(opts.floor, opts.floor), new T3.MeshStandardMaterial({ color: '#f7f8fa', roughness: 1 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);
    }
    S.applyTheme();
    const fit = () => {
      const w = wrap.clientWidth || 600, h = typeof opts.height === 'function' ? opts.height(w) : opts.height || Math.max(280, Math.min(460, w * 0.6));
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    fit();
    const onTheme = () => S.applyTheme();
    window.addEventListener('themechange', onTheme);
    let raf = 0, alive = true, last = performance.now();
    S.onFrame = null;
    const frame = now => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (S.onFrame) S.onFrame(dt);
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    S.dispose = () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('themechange', onTheme);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
    };
    S.stop = S.dispose;
    running.add(S);
    // ayudas
    S.mat = (color, o) => new T3.MeshStandardMaterial(Object.assign({ color, roughness: 0.45, metalness: 0.08 }, o || {}));
    S.box = (w, h, d, color, o) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), S.mat(color, o)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
    S.ball = (r, color, o) => { const m = new T3.Mesh(new T3.SphereGeometry(r, 32, 20), S.mat(color, o)); m.castShadow = true; scene.add(m); return m; };
    S.cyl = (r1, r2, h, color, o, seg) => { const m = new T3.Mesh(new T3.CylinderGeometry(r1, r2, h, seg || 32), S.mat(color, o)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
    S.arrow = (color, len) => { const a = new T3.ArrowHelper(new T3.Vector3(1, 0, 0), new T3.Vector3(), len || 1, color, 0.35, 0.18); a.line.material.linewidth = 2; scene.add(a); return a; };
    // flecha gruesa (cilindro + cono), útil para vectores que tienen que verse bien
    S.fatArrow = (color, w) => {
      w = w || 1;
      const g = new T3.Group();
      const shaft = new T3.Mesh(new T3.CylinderGeometry(0.045 * w, 0.045 * w, 1, 12), S.mat(color, { emissive: color, emissiveIntensity: 0.25 }));
      const head = new T3.Mesh(new T3.ConeGeometry(0.13 * w, 0.32 * w, 16), S.mat(color, { emissive: color, emissiveIntensity: 0.25 }));
      g.add(shaft); g.add(head); scene.add(g);
      g.userData.set = (from, vec, scale) => {
        const v = new T3.Vector3(vec[0], vec[1], vec[2]).multiplyScalar(scale || 1), L = v.length();
        g.visible = L > 1e-3;
        if (!g.visible) return;
        g.position.set(from[0], from[1], from[2]);
        g.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), v.clone().normalize());
        const hl = Math.min(0.32 * w, L * 0.4);
        shaft.scale.set(1, Math.max(0.001, L - hl), 1); shaft.position.y = (L - hl) / 2;
        head.scale.set(1, hl / (0.32 * w), 1); head.position.y = L - hl / 2;
      };
      return g;
    };
    S.setArrow = (a, from, vec, scale) => {
      const v = new T3.Vector3(vec[0], vec[1], vec[2]).multiplyScalar(scale || 1), L = v.length();
      a.visible = L > 1e-3;
      if (!a.visible) return;
      a.position.set(from[0], from[1], from[2]);
      a.setDirection(v.clone().normalize());
      a.setLength(L, Math.min(0.4, L * 0.3), Math.min(0.22, L * 0.18));
    };
    // etiqueta de texto que siempre mira a la cámara
    S.label = (text, color, size) => {
      const cv = document.createElement('canvas'), g = cv.getContext('2d');
      const draw = t => {
        const fs = 64;
        g.font = '600 ' + fs + 'px "IBM Plex Sans", system-ui, sans-serif';
        const w = Math.ceil(g.measureText(t).width) + 24;
        cv.width = w; cv.height = fs + 24;
        g.font = '600 ' + fs + 'px "IBM Plex Sans", system-ui, sans-serif';
        g.fillStyle = color || '#222'; g.textBaseline = 'middle';
        g.fillText(t, 12, cv.height / 2);
      };
      draw(text);
      const tex = new T3.CanvasTexture(cv);
      tex.colorSpace = T3.SRGBColorSpace;
      const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
      const k = (size || 0.5) / 88;
      sp.scale.set(cv.width * k, cv.height * k, 1);
      sp.renderOrder = 10;
      sp.userData.setText = t => { draw(t); tex.needsUpdate = true; sp.scale.set(cv.width * k, cv.height * k, 1); };
      scene.add(sp);
      return sp;
    };
    // ejes físicos: x a la derecha, y hacia el fondo, z hacia arriba (opts.phys) o los de three.js (y arriba)
    S.axes = (L, phys) => {
      const T = theme(host);
      const dirs = phys ? [[1, 0, 0, T.c.r, 'x'], [0, 0, -1, T.c.g, 'y'], [0, 1, 0, T.c.b, 'z']] : [[1, 0, 0, T.c.r, 'x'], [0, 1, 0, T.c.g, 'y'], [0, 0, 1, T.c.b, 'z']];
      dirs.forEach(([x, y, z, col, n]) => {
        const a = new T3.ArrowHelper(new T3.Vector3(x, y, z), new T3.Vector3(), L, col, 0.25, 0.12);
        scene.add(a);
        const lb = S.label(n, col, 0.7);
        lb.position.set(x * (L + 0.35), y * (L + 0.35), z * (L + 0.35));
      });
    };
    // línea (trayectoria) que se va completando
    S.trail = (color, max) => {
      max = max || 2000;
      const geo = new T3.BufferGeometry(), pos = new Float32Array(max * 3);
      geo.setAttribute('position', new T3.BufferAttribute(pos, 3));
      geo.setDrawRange(0, 0);
      const line = new T3.Line(geo, new T3.LineBasicMaterial({ color }));
      line.frustumCulled = false;
      scene.add(line);
      let n = 0;
      line.userData.push = (x, y, z) => { if (n >= max) return; pos[n * 3] = x; pos[n * 3 + 1] = y; pos[n * 3 + 2] = z; n++; geo.setDrawRange(0, n); geo.attributes.position.needsUpdate = true; };
      line.userData.clear = () => { n = 0; geo.setDrawRange(0, 0); };
      line.userData.set = P => { n = 0; P.forEach(p => line.userData.push(p[0], p[1], p[2])); };
      return line;
    };
    if (opts.axes) S.axes(opts.axes, opts.phys);
    return S;
  }

  // tabla de lecturas: readout(el, [['t', 's'], ...]) y luego set({t: 1.2})
  function readout(host, items) {
    host.innerHTML = '<dl class="readout">' + items.map(([k, label, unit]) => '<div><dt>' + label + '</dt><dd><b data-r="' + k + '">—</b> <span>' + (unit || '') + '</span></dd></div>').join('') + '</dl>';
    return (vals, d) => { for (const k in vals) { const b = host.querySelector('[data-r="' + k + '"]'); if (b) b.innerHTML = typeof vals[k] === 'string' ? vals[k] : fmt(vals[k], d && d[k] !== undefined ? d[k] : 2); } };
  }

  window.LAB = { esc, $, $$, fmt, shell, slider, controls, setCtl, theme, canvas2d, D, loop, playBar, bindPlay, scene3d, readout };
  window.LABS = LABS;
  window.mountLabs = function (root) {
    $$(root, '[data-lab]').forEach(slot => {
      if (slot.dataset.mounted) return;
      if (slot.closest('[hidden]') || slot.closest('details:not([open])')) {
        // se monta cuando se hace visible (detalles o resoluciones plegadas)
        const d = slot.closest('details:not([open])');
        if (d && !d.dataset.watch) { d.dataset.watch = 1; d.addEventListener('toggle', () => { if (d.open) window.mountLabs(d); }); }
        return;
      }
      const [id, ...rest] = slot.dataset.lab.split(':');
      if (!LABS[id]) return;
      slot.dataset.mounted = 1;
      try { LABS[id].mount(slot, rest.join(':')); }
      catch (e) { slot.innerHTML = '<p class="bad-msg">El simulador no pudo iniciarse: ' + esc(e.message || e) + '</p>'; console.error(e); }
    });
  };
  window.stopLabs = function () { running.forEach(x => { try { x.stop(); } catch (e) { /* nada */ } }); running.clear(); };
})();
