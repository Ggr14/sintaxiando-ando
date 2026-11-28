/* Ayudas compartidas por los trabajos prácticos y los parciales: escape, bloques de código y pasos de transformación de gramáticas. */
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pre = t => '<pre style="margin:6px 0 10px;padding:10px 14px;background:var(--code-bg);color:var(--code-ink);border-radius:8px;font:500 .92rem/1.55 var(--mono);overflow-x:auto">' + esc(t) + '</pre>';
  const stepsHtml = st => st.map(s => '<p><strong>' + esc(s.t) + '</strong>' + (s.note ? ' · <span class="muted">' + esc(s.note) + '</span>' : '') + '</p>' + pre(window.GRAM.format(s.g))).join('');
  const table = (head, rows) => '<table class="pt"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const ver = t => '<div class="verif"><span aria-hidden="true">✓</span><span>' + t + '</span></div>';
  const mtRules = m => '<div style="max-height:360px;overflow:auto">' + table(['Estado', 'Lee', 'Pasa a', 'Escribe', 'Mueve'], m.rules.map(r => [r[0], r[1], r[2], r[3], r[4]])) + '</div>';
  NEW.util = { esc, pre, stepsHtml, table, ver, mtRules };
})();
