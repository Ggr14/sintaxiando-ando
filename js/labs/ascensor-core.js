/* MEF (modelo de Moore) del ascensor de 4 pisos del Laboratorio 1.
   Estados: P1..P4 (detenido en el piso k) · Sk_t (subiendo, último piso pasado k, destino t > k) · Bk_t (bajando, último piso pasado k, destino t < k).
   Entradas: L1..L4 (pulsadores de llamada, pines 2 a 5) · F1..F4 (sensores de fin de carrera, pines 6 a 9) · N (ninguna señal).
   Salidas por estado: motor (0 detenido, 1 sube, 2 baja) y el dígito del display (último piso conocido). Sin dependencias del navegador. */
(function (root) {
  'use strict';
  const N = 4;
  const states = [];
  for (let k = 1; k <= N; k++) states.push('P' + k);
  for (let k = 1; k <= N; k++) for (let t = k + 1; t <= N; t++) states.push('S' + k + '_' + t);
  for (let k = N; k >= 1; k--) for (let t = k - 1; t >= 1; t--) states.push('B' + k + '_' + t);
  const inputs = ['L1', 'L2', 'L3', 'L4', 'F1', 'F2', 'F3', 'F4', 'N'];
  const parse = s => { const m = /^([PSB])(\d)(?:_(\d))?$/.exec(s); return { k: m[1], floor: +m[2], target: m[3] ? +m[3] : null }; };
  function next(s, i) {
    const a = parse(s), kind = i[0], j = i === 'N' ? 0 : +i[1];
    if (a.k === 'P') {
      if (kind === 'L' && j > a.floor) return 'S' + a.floor + '_' + j;
      if (kind === 'L' && j < a.floor) return 'B' + a.floor + '_' + j;
      return s;
    }
    if (kind === 'F') {
      if (a.k === 'S' && j === a.floor + 1) return j === a.target ? 'P' + j : 'S' + j + '_' + a.target;
      if (a.k === 'B' && j === a.floor - 1) return j === a.target ? 'P' + j : 'B' + j + '_' + a.target;
    }
    return s;
  }
  const motor = s => ({ P: 0, S: 1, B: 2 }[parse(s).k]);
  const digit = s => parse(s).floor;
  const motorName = m => (m === 0 ? 'detenido' : m === 1 ? 'sube' : 'baja');
  // segmentos A..G encendidos para cada dígito (display de 7 segmentos de cátodo común)
  const SEG = { 1: 'BC', 2: 'ABDEG', 3: 'ABCDG', 4: 'BCFG' };
  root.ASC = { states, inputs, next, motor, digit, motorName, parse, SEG, N };
})(typeof window !== 'undefined' ? window : globalThis);
