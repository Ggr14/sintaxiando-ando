/* Machete y bibliografía. */
(function () {
  const { html } = NEW;
  NEW.pages = {};

  NEW.pages.formulario = html`
<h2>Lenguajes</h2>
<table><thead><tr><th>Operación</th><th>Definición</th></tr></thead><tbody>
<tr><td>Potencia</td><td>Lⁿ = L·L·…·L, con L⁰ = {λ}</td></tr>
<tr><td>Estrella de Kleene</td><td>L* = L⁰ ∪ L¹ ∪ L² ∪ …</td></tr>
<tr><td>Estrella positiva</td><td>L⁺ = L¹ ∪ L² ∪ …, y L* = L⁺ ∪ {λ}</td></tr>
<tr><td>Neutro y absorbente</td><td>L·{λ} = L · L·∅ = ∅</td></tr>
</tbody></table>

<h2>Jerarquía de Chomsky</h2>
<table><thead><tr><th>Tipo</th><th>Gramática</th><th>Reconocedor</th></tr></thead><tbody>
<tr><td>3</td><td>Regular</td><td>Autómata finito</td></tr><tr><td>2</td><td>Libre de contexto</td><td>Autómata con pila</td></tr>
<tr><td>1</td><td>Sensible al contexto</td><td>Autómata linealmente acotado</td></tr><tr><td>0</td><td>Irrestricta</td><td>Máquina de Turing</td></tr>
</tbody></table>

<h2>Expresiones regulares</h2>
<p>Unión <code>+</code>, concatenación <code>.</code>, clausura <code>*</code>. Precedencia: clausura, concatenación, unión.</p>

<h2>Formas normales</h2>
<table><thead><tr><th>Forma</th><th>Producciones</th></tr></thead><tbody>
<tr><td>Chomsky</td><td>A → BC · A → a</td></tr><tr><td>Greibach</td><td>A → aα (α ∈ N*)</td></tr>
</tbody></table>`;

  NEW.pages.biblio = html`
<h2>Material de la cátedra</h2>
<ul><li>Clases de las Unidades 1 a 4 (lingüística matemática, autómatas, gramáticas libres de contexto, máquina de Turing).</li>
<li>Trabajos prácticos 1 a 3 y laboratorios 1 y 2.</li>
<li>Parciales y evaluaciones prácticas de años anteriores.</li></ul>
<p class="muted">Completar con la bibliografía oficial del programa.</p>`;
})();
