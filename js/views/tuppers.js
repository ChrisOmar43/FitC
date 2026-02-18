/**
 * tuppers.js
 * Vista de CRUD de tuppers.
 * Muestra la lista de tuppers con sus macros calculados
 * y un formulario para crear/editar con ingredientes dinámicos.
 */

import { calculateTupperMacros } from '../logic/macros.js';

/**
 * Renderiza la vista completa de tuppers.
 * @param {AppState}    state
 * @param {string|null} editingId  - ID del tupper en edición, o null
 * @returns {string} HTML
 */
export function renderTuppers(state, editingId = null) {
  const { tuppers, foods } = state;

  if (!foods.length) {
    return `
      <section class="view-tuppers">
        <h2 class="view-title">Tuppers</h2>
        <div class="card">
          <p class="empty-state">
            Primero agrega alimentos en la pestaña <strong>Alimentos</strong>.
          </p>
        </div>
      </section>
    `;
  }

  const editingTupper = editingId ? tuppers.find(t => t.id === editingId) : null;

  return `
    <section class="view-tuppers">
      <h2 class="view-title">Tuppers</h2>
      <p class="view-desc">
        Un tupper es una combinación de alimentos con sus cantidades en gramos.
        Los macros se calculan automáticamente.
      </p>

      <!-- Formulario crear / editar -->
      ${renderTupperForm(editingTupper, foods)}

      <!-- Lista de tuppers existentes -->
      ${renderTupperList(tuppers, foods)}
    </section>
  `;
}

/**
 * Formulario para crear o editar un tupper.
 * Incluye filas dinámicas de ingredientes.
 */
function renderTupperForm(tupper = null, foods) {
  const isEditing = !!tupper;

  // En modo edición cargamos los ingredientes actuales;
  // en modo creación arrancamos con una fila vacía.
  const ingredients = isEditing && tupper.ingredients.length
    ? tupper.ingredients
    : [{ foodId: '', amountGrams: '' }];

  const ingredientRows = ingredients.map((ing, idx) =>
    renderIngredientRow(ing, foods, idx)
  ).join('');

  return `
    <form class="card tupper-form"
          data-action="${isEditing ? 'update-tupper' : 'add-tupper'}"
          ${isEditing ? `data-id="${tupper.id}"` : ''}>
      <h3 class="card-title">${isEditing ? 'Editar tupper' : 'Crear tupper'}</h3>

      <div class="form-row">
        <div class="form-group form-group--wide">
          <label class="label">Nombre del tupper</label>
          <input type="text" name="name" class="input"
                 placeholder="Ej. Pollo con arroz y brócoli"
                 value="${isEditing ? tupper.name : ''}"
                 required maxlength="100" />
        </div>
      </div>

      <div class="form-row">
        <div class="form-group form-group--wide">
          <label class="label">Descripción (opcional)</label>
          <input type="text" name="description" class="input"
                 placeholder="Ej. El tupper de los lunes"
                 value="${isEditing ? (tupper.description ?? '') : ''}"
                 maxlength="200" />
        </div>
      </div>

      <!-- Tabla de ingredientes -->
      <div class="ingredients-section">
        <p class="form-section-label">Ingredientes</p>
        <div class="ingredients-list" id="ingredients-list">
          ${ingredientRows}
        </div>
        <button type="button" class="btn btn--ghost btn--sm" data-action="add-ingredient-row">
          + Agregar ingrediente
        </button>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn btn--primary">
          ${isEditing ? 'Guardar cambios' : 'Crear tupper'}
        </button>
        ${isEditing
          ? `<button type="button" class="btn btn--ghost" data-action="cancel-edit-tupper">Cancelar</button>`
          : ''}
      </div>
    </form>
  `;
}

/**
 * Renderiza una fila de ingrediente (select de alimento + input de gramos + botón quitar).
 * @param {{ foodId: string, amountGrams: number }} ing
 * @param {Array} foods
 * @param {number} idx - índice de la fila
 * @returns {string} HTML
 */
export function renderIngredientRow(ing, foods, idx) {
  const options = foods.map(f =>
    `<option value="${f.id}" ${f.id === ing.foodId ? 'selected' : ''}>${f.name}</option>`
  ).join('');

  return `
    <div class="ingredient-row" data-row="${idx}">
      <select name="ingredient_food[]" class="input input--select input--ingredient" required>
        <option value="">-- Alimento --</option>
        ${options}
      </select>
      <input type="number" name="ingredient_grams[]" class="input input--grams"
             placeholder="g" value="${ing.amountGrams ?? ''}" min="1" step="1" required />
      <button type="button" class="btn btn--danger btn--sm"
              data-action="remove-ingredient-row">✕</button>
    </div>
  `;
}

/**
 * Lista de tarjetas de todos los tuppers existentes.
 */
function renderTupperList(tuppers, foods) {
  if (!tuppers.length) {
    return `<div class="card"><p class="empty-state">No hay tuppers creados aún.</p></div>`;
  }

  return `
    <div class="tupper-list">
      ${tuppers.map(t => renderTupperCard(t, foods)).join('')}
    </div>
  `;
}

/**
 * Tarjeta individual de un tupper con macros calculados.
 */
function renderTupperCard(tupper, foods) {
  const macros = calculateTupperMacros(tupper, foods);

  const ingredientsList = tupper.ingredients.map(ing => {
    const food = foods.find(f => f.id === ing.foodId);
    return food
      ? `<li>${food.name} — <strong>${ing.amountGrams} g</strong></li>`
      : `<li class="missing-food">Alimento eliminado</li>`;
  }).join('');

  return `
    <div class="card tupper-card">
      <div class="tupper-card__header">
        <div>
          <h3 class="tupper-card__name">${tupper.name}</h3>
          ${tupper.description
            ? `<p class="tupper-card__desc">${tupper.description}</p>`
            : ''}
        </div>
        <div class="tupper-card__actions">
          <button class="btn btn--ghost btn--sm"
                  data-action="edit-tupper" data-id="${tupper.id}">Editar</button>
          <button class="btn btn--ghost btn--sm"
                  data-action="duplicate-tupper" data-id="${tupper.id}">Duplicar</button>
          <button class="btn btn--danger btn--sm"
                  data-action="delete-tupper" data-id="${tupper.id}">Eliminar</button>
        </div>
      </div>

      <!-- Macros del tupper -->
      <div class="tupper-card__macros">
        <span class="macro-chip macro-chip--cal">${macros.calories} kcal</span>
        <span class="macro-chip macro-chip--prot">P ${macros.protein} g</span>
        <span class="macro-chip macro-chip--carb">C ${macros.carbs} g</span>
        <span class="macro-chip macro-chip--fat">G ${macros.fat} g</span>
      </div>

      <!-- Lista de ingredientes -->
      <ul class="tupper-card__ingredients">${ingredientsList}</ul>
    </div>
  `;
}
